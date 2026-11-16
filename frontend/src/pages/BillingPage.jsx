import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { useBilling } from '../context/BillingContext';
import { posSound } from '../utils/sound';
import { generateQRCodeSVG } from '../utils/qr';

// Modals
import TaxBifurcationModal from '../components/TaxBifurcationModal';
import ProductInfoModal from '../components/ProductInfoModal';
import RegularMedicinesModal from '../components/RegularMedicinesModal';
import BatchPickerModal from '../components/BatchPickerModal';
import DaySummaryDrawer from '../components/DaySummaryDrawer';
import CustomerSummaryModal from '../components/CustomerSummaryModal';
import BonusProductsModal from '../components/BonusProductsModal';
import CustomerModal from '../components/CustomerModal';

import {
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  PauseCircle,
  Play,
  RotateCcw,
  Sparkles,
  CreditCard,
  QrCode,
  DollarSign,
  User,
  Stethoscope,
  X,
  AlertTriangle,
  Receipt,
  Printer,
  ChevronDown,
  Layers,
  ArrowRight,
  Info,
  History,
  Bookmark,
  FileText,
  Gift,
  HelpCircle,
  Tag,
  Coins,
  Wallet,
  Phone,
  MapPin,
  Mail,
  Edit2
} from 'lucide-react';

export default function BillingPage({ onOpenMenu, onOpenHeldBills, onSelectSaleForPrint, onOpenAI }) {
  const {
    cartItems,
    customer,
    doctor,
    paymentMode,
    billDiscountPercent,
    paidAmount,
    notes,
    addItem,
    updateQuantity,
    updateItemDiscount,
    updateBatch,
    removeItem,
    clearCart,
    holdBill,
    setCustomer,
    setDoctor,
    setPaymentMode,
    setBillDiscountPercent,
    setPaidAmount,
    setNotes,
    subtotal,
    itemDiscountTotal,
    billDiscountAmount,
    totalDiscount,
    taxableAmount,
    cgstAmount,
    sgstAmount,
    totalTax,
    roundOff,
    grandTotal
  } = useBilling();

  // Search & Master Data State
  const [medicines, setMedicines] = useState([]);
  const [batches, setBatches] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchIndex, setSearchIndex] = useState(0);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [customers, setCustomers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [storeSettings, setStoreSettings] = useState(null);
  const [lastAddedMedicine, setLastAddedMedicine] = useState(null);

  // Keyboard Navigation: Selected Cart Item Index
  const [selectedCartIndex, setSelectedCartIndex] = useState(0);

  // Customer smart-search state
  const [custSearch, setCustSearch] = useState('');
  const [custDropOpen, setCustDropOpen] = useState(false);
  const custSearchRef = useRef(null);

  // Doctor smart-search state
  const [docSearch, setDocSearch] = useState('');
  const [docDropOpen, setDocDropOpen] = useState(false);
  const docSearchRef = useRef(null);

  // Modals State
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  // Retail Platinum Specific Modals
  const [isTaxBifurcationOpen, setIsTaxBifurcationOpen] = useState(false);
  const [isProductInfoOpen, setIsProductInfoOpen] = useState(false);
  const [selectedInfoMed, setSelectedInfoMed] = useState(null);
  const [isRegularKitsOpen, setIsRegularKitsOpen] = useState(false);
  const [regularKitsMode, setRegularKitsMode] = useState('load'); // 'load' | 'save'
  const [isBatchPickerOpen, setIsBatchPickerOpen] = useState(false);
  const [isDaySummaryOpen, setIsDaySummaryOpen] = useState(false);
  const [isCustomerSummaryOpen, setIsCustomerSummaryOpen] = useState(false);
  const [isBonusProductsOpen, setIsBonusProductsOpen] = useState(false);
  const [isPerforma, setIsPerforma] = useState(false); // Ctrl + F12
  const [activeUserToast, setActiveUserToast] = useState('');

  // Cash Denomination & Checkout State
  const [cashTendered, setCashTendered] = useState('');
  const [autoPrint, setAutoPrint] = useState(true);

  // DOM Refs for Keyboard Control
  const searchInputRef = useRef(null);
  const barcodeInputRef = useRef(null);
  const discountInputRef = useRef(null);
  const qtyInputRefs = useRef([]);

  // Filtered customer/doctor lists for smart search
  const filteredCustomers = custSearch.trim()
    ? customers.filter(
        (c) =>
          c.name?.toLowerCase().includes(custSearch.toLowerCase()) ||
          c.mobile?.includes(custSearch) ||
          c.address?.toLowerCase().includes(custSearch.toLowerCase())
      )
    : customers.slice(0, 8);

  const filteredDoctors = docSearch.trim()
    ? doctors.filter(
        (d) =>
          d.name?.toLowerCase().includes(docSearch.toLowerCase()) ||
          d.specialization?.toLowerCase().includes(docSearch.toLowerCase())
      )
    : doctors.slice(0, 6);

  // Auto-focus search on mount
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  // Sync selected cart index when cart changes
  useEffect(() => {
    if (cartItems.length > 0) {
      if (selectedCartIndex >= cartItems.length) {
        setSelectedCartIndex(cartItems.length - 1);
      }
    } else {
      setSelectedCartIndex(0);
    }
  }, [cartItems.length]);

  // Load master catalog on mount
  useEffect(() => {
    async function loadMasterData() {
      try {
        const [medsRes, batchesRes, custsRes, docsRes, settRes] = await Promise.all([
          api.getMedicines(),
          api.getBatches(),
          api.getCustomers(),
          api.getDoctors(),
          api.getSettings()
        ]);
        if (medsRes.success) setMedicines(medsRes.medicines || []);
        if (batchesRes.success) setBatches(batchesRes.batches || []);
        if (custsRes.success) setCustomers(custsRes.customers || []);
        if (docsRes.success) setDoctors(docsRes.doctors || []);
        if (settRes.success && settRes.settings) setStoreSettings(settRes.settings);
      } catch (err) {
        console.error('Failed to load billing catalog:', err);
      }
    }
    loadMasterData();
  }, []);

  // Live Medicine Search Filtering
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setSearchResults([]);
      setSearchIndex(0);
      return;
    }
    const filtered = medicines.filter(
      (m) =>
        m.name?.toLowerCase().includes(q) ||
        m.genericName?.toLowerCase().includes(q) ||
        m.barcode?.includes(q) ||
        m.manufacturer?.toLowerCase().includes(q)
    );
    setSearchResults(filtered.slice(0, 10));
    setSearchIndex(0);
  }, [searchQuery, medicines]);

  // Add medicine to cart with automatic keyboard workflow
  const handleSelectMedicine = (med) => {
    posSound.playScan();
    // Find earliest expiring non-expired batch for this medicine (FEFO)
    const medBatches = batches.filter(
      (b) => (b.medicineId === med.id || b.medicineId === med.medicineId) && b.quantity > 0
    );
    medBatches.sort((a, b) => (a.expiryDate || '9999').localeCompare(b.expiryDate || '9999'));
    const fefoBatch = medBatches[0] || null;

    addItem(med, fefoBatch, 1);
    setLastAddedMedicine(med);
    setSearchQuery('');
    setSearchResults([]);

    // Immediately select the new row and focus its Qty input for zero-latency keyboard editing
    const newIdx = cartItems.length;
    setSelectedCartIndex(newIdx);
    setTimeout(() => {
      if (qtyInputRefs.current[newIdx]) {
        qtyInputRefs.current[newIdx].focus();
        qtyInputRefs.current[newIdx].select();
      }
    }, 50);
  };

  // Quick 1-Click Cash Checkout (Alt + P / Alt + F3)
  const handleQuickCashCheckout = async () => {
    if (cartItems.length === 0) return;
    setLoadingCheckout(true);
    try {
      const payload = {
        customerId: customer?.id || customer?.customerId || null,
        customerName: customer?.name || 'Walk-in Customer',
        customerPhone: customer?.mobile || customer?.phone || '',
        doctorName: doctor?.name || 'Dr. Self / Counter Sale',
        paymentMode: 'Cash',
        subtotal: subtotal,
        discountAmount: totalDiscount,
        discountPercent: billDiscountPercent,
        taxAmount: totalTax,
        roundOff: roundOff,
        grandTotal: grandTotal,
        paidAmount: grandTotal,
        notes: isPerforma ? 'PERFORMA / ESTIMATE INVOICE' : notes || '',
        items: cartItems.map((item) => ({
          medicineId: item.medicineId || item.id,
          medicineName: item.medicineName || item.name,
          batchId: item.batchId || null,
          batchNumber: item.batchNumber || 'BAT-001',
          expiryDate: item.expiryDate || '2027-12-31',
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountPercent: item.discountPercent || 0,
          gstRate: item.gstRate || 0,
          lineTotal: item.lineTotal || (item.quantity * item.unitPrice)
        }))
      };
      const res = await api.createSale(payload);
      if (res.success && res.sale) {
        posSound.playSuccess();
        clearCart();
        setIsCheckoutModalOpen(false);
        onSelectSaleForPrint && onSelectSaleForPrint(res.sale);
      }
    } catch (err) {
      posSound.playWarning();
      alert(`Quick Cash Checkout Failed: ${err.message || 'Server error'}`);
    } finally {
      setLoadingCheckout(false);
    }
  };

  // Complete Standard Checkout
  const handleCompleteSale = async () => {
    if (cartItems.length === 0) return;
    setLoadingCheckout(true);
    try {
      const salePayload = {
        customerId: customer?.id || customer?.customerId || null,
        customerName: customer?.name || 'Walk-in Customer',
        customerPhone: customer?.mobile || customer?.phone || '',
        doctorName: doctor?.name || 'Dr. Self / Counter Sale',
        paymentMode: paymentMode || 'Cash',
        subtotal: subtotal,
        discountAmount: totalDiscount,
        discountPercent: billDiscountPercent,
        taxAmount: totalTax,
        roundOff: roundOff,
        grandTotal: grandTotal,
        paidAmount: Number(paidAmount) || grandTotal,
        notes: isPerforma ? 'PERFORMA / ESTIMATE INVOICE' : notes || '',
        items: cartItems.map((item) => ({
          medicineId: item.medicineId || item.id,
          medicineName: item.medicineName || item.name,
          batchId: item.batchId || null,
          batchNumber: item.batchNumber || 'BAT-001',
          expiryDate: item.expiryDate || '2027-12-31',
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountPercent: item.discountPercent || 0,
          gstRate: item.gstRate || 0,
          lineTotal: item.lineTotal || (item.quantity * item.unitPrice)
        }))
      };

      const res = await api.createSale(salePayload);
      if (res.success && res.sale) {
        posSound.playSuccess();
        clearCart();
        setIsCheckoutModalOpen(false);
        if (autoPrint && onSelectSaleForPrint) {
          onSelectSaleForPrint(res.sale);
        }
      }
    } catch (err) {
      posSound.playWarning();
      alert(`Sale Checkout Failed: ${err.message || 'Server error'}`);
    } finally {
      setLoadingCheckout(false);
    }
  };

  // Barcode Fast Scanner Submit (F3)
  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;
    const matched = medicines.find(
      (m) => m.barcode === code || m.sku === code || m.id === code || m.medicineId === code
    );
    if (matched) {
      handleSelectMedicine(matched);
      setBarcodeInput('');
    } else {
      posSound.playWarning();
      alert(`No medicine found with barcode: ${code}`);
    }
  };

  // Active highlighted medicine details
  const activeCartItem = cartItems[selectedCartIndex] || null;
  const activeSelectedMedicine = activeCartItem
    ? medicines.find((m) => m.id === activeCartItem.medicineId || m.medicineId === activeCartItem.medicineId) || {
        name: activeCartItem.medicineName,
        genericName: activeCartItem.genericName,
        storageLocation: activeCartItem.storageLocation || 'A1'
      }
    : null;

  const activeMedicineBatches = activeSelectedMedicine
    ? batches.filter(
        (b) =>
          b.medicineId === activeSelectedMedicine.id ||
          b.medicineId === activeSelectedMedicine.medicineId
      )
    : [];

  // =========================================================================
  // 100% KEYBOARD DISPATCHER (RETAIL PLATINUM SHORT KEYS FULL COVERAGE)
  // =========================================================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. New Bill / Reset Voucher: F11 or Ctrl+F11
      if (e.key === 'F11' || (e.ctrlKey && e.key === 'F11')) {
        e.preventDefault();
        posSound.playClick();
        clearCart();
        searchInputRef.current?.focus();
        return;
      }

      // 2. Product Search: Ctrl+L or F8
      if ((e.ctrlKey && (e.key === 'l' || e.key === 'L')) || (e.key === 'F8' && !e.altKey && !e.ctrlKey)) {
        e.preventDefault();
        posSound.playClick();
        searchInputRef.current?.focus();
        return;
      }

      // 3. Continue Search: Ctrl+K
      if (e.ctrlKey && (e.key === 'k' || e.key === 'K') && !e.altKey) {
        e.preventDefault();
        setSearchQuery('');
        searchInputRef.current?.focus();
        return;
      }

      // 4. Barcode Scan: F3
      if (e.key === 'F3' && !e.altKey) {
        e.preventDefault();
        barcodeInputRef.current?.focus();
        return;
      }

      // 5. Checkout & Pay: F5
      if (e.key === 'F5') {
        e.preventDefault();
        if (cartItems.length > 0) {
          posSound.playClick();
          setIsCheckoutModalOpen(true);
        }
        return;
      }

      // 6. Direct Save Bill & Print: Alt + F3
      if (e.altKey && e.key === 'F3') {
        e.preventDefault();
        handleQuickCashCheckout();
        return;
      }

      // 7. Save Bill as Cash Bill: Alt + P
      if (e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        handleQuickCashCheckout();
        return;
      }

      // 8. Auto Adjust Sale Qty: Alt + A
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        if (cartItems.length > 0 && selectedCartIndex >= 0) {
          posSound.playClick();
          qtyInputRefs.current[selectedCartIndex]?.focus();
          qtyInputRefs.current[selectedCartIndex]?.select();
        }
        return;
      }

      // 9. Counter Sale Discount: Alt + B
      if (e.altKey && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        posSound.playClick();
        discountInputRef.current?.focus();
        discountInputRef.current?.select();
        return;
      }

      // 10. Clear Current Customer: Alt + C
      if (e.altKey && (e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        posSound.playClick();
        if (customer) {
          setCustomer(null);
        } else {
          setEditingCustomer(null);
          setIsNewCustomerModalOpen(true);
        }
        return;
      }

      // 11. Delete Product: Alt + D or Delete key (when not in search input)
      if ((e.altKey && (e.key === 'd' || e.key === 'D')) || (e.key === 'Delete' && document.activeElement !== searchInputRef.current)) {
        e.preventDefault();
        if (cartItems.length > 0 && selectedCartIndex >= 0 && selectedCartIndex < cartItems.length) {
          posSound.playWarning();
          removeItem(selectedCartIndex);
        }
        return;
      }

      // 12. Repeat Last Sale Product: Alt + R
      if (e.altKey && (e.key === 'r' || e.key === 'R') && !e.ctrlKey) {
        e.preventDefault();
        if (lastAddedMedicine) {
          handleSelectMedicine(lastAddedMedicine);
        }
        return;
      }

      // 13. Tax Bifurcation: Alt + T
      if (e.altKey && (e.key === 't' || e.key === 'T')) {
        e.preventDefault();
        posSound.playClick();
        setIsTaxBifurcationOpen(true);
        return;
      }

      // 14. Clear All Tables: Ctrl + C
      if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && !e.altKey) {
        if (cartItems.length > 0 && document.activeElement !== searchInputRef.current) {
          e.preventDefault();
          if (window.confirm('Clear all items from current bill table?')) {
            posSound.playWarning();
            clearCart();
            searchInputRef.current?.focus();
          }
        }
        return;
      }

      // 15. Product Information: Ctrl + I
      if (e.ctrlKey && (e.key === 'i' || e.key === 'I')) {
        e.preventDefault();
        posSound.playClick();
        const target = activeSelectedMedicine || lastAddedMedicine || medicines[0];
        setSelectedInfoMed(target);
        setIsProductInfoOpen(true);
        return;
      }

      // 16. Cash & Sale Summary: Ctrl + T
      if (e.ctrlKey && (e.key === 't' || e.key === 'T')) {
        e.preventDefault();
        posSound.playClick();
        setIsDaySummaryOpen(true);
        return;
      }

      // 17. Check User Name: Ctrl + U
      if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
        const stored = localStorage.getItem('aarogyam_user');
        const u = stored ? JSON.parse(stored) : { username: 'admin', role: 'pharmacist' };
        setActiveUserToast(`Active Terminal Cashier: ${u.fullName || u.username} [${u.role?.toUpperCase() || 'PHARMACIST'}]`);
        setTimeout(() => setActiveUserToast(''), 4000);
        return;
      }

      // 18. Current Customer Item Summary: Ctrl + F10
      if (e.ctrlKey && e.key === 'F10') {
        e.preventDefault();
        posSound.playClick();
        setIsCustomerSummaryOpen(true);
        return;
      }

      // 19. Performa Invoice Toggle: Ctrl + F12
      if (e.ctrlKey && e.key === 'F12') {
        e.preventDefault();
        posSound.playClick();
        setIsPerforma((prev) => !prev);
        setActiveUserToast(!isPerforma ? 'Mode: PERFORMA / ESTIMATE INVOICE' : 'Mode: OFFICIAL GST TAX INVOICE');
        setTimeout(() => setActiveUserToast(''), 3000);
        return;
      }

      // 20. Batch / Expiry / MRP Picker: F2
      if (e.key === 'F2') {
        e.preventDefault();
        if (cartItems.length > 0 && activeSelectedMedicine) {
          posSound.playClick();
          setIsBatchPickerOpen(true);
        } else {
          searchInputRef.current?.focus();
        }
        return;
      }

      // 21. Save Regular Medicine Kit: Alt + F + G or Alt + G
      if (e.altKey && (e.key === 'g' || e.key === 'G') && !e.ctrlKey) {
        e.preventDefault();
        posSound.playClick();
        setRegularKitsMode('save');
        setIsRegularKitsOpen(true);
        return;
      }

      // 22. View Bonus Products: Alt + F + U or Alt + U
      if (e.altKey && (e.key === 'u' || e.key === 'U') && !e.ctrlKey) {
        e.preventDefault();
        posSound.playClick();
        setIsBonusProductsOpen(true);
        return;
      }

      // 23. Hold Bill: F6
      if (e.key === 'F6') {
        e.preventDefault();
        if (cartItems.length > 0) {
          posSound.playClick();
          holdBill();
          searchInputRef.current?.focus();
        }
        return;
      }

      // 24. Recall Held Bills: F7
      if (e.key === 'F7' && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        onOpenHeldBills && onOpenHeldBills();
        return;
      }

      // Open Navigation Menu Bar: Ctrl + M
      if (e.ctrlKey && (e.key === 'm' || e.key === 'M' || e.code === 'KeyM')) {
        e.preventDefault();
        posSound.playClick();
        onOpenMenu && onOpenMenu();
        return;
      }

      // 25. Search Dropdown Arrow Navigation
      if (searchResults.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSearchIndex((prev) => (prev + 1) % searchResults.length);
          return;
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSearchIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
          return;
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (searchResults[searchIndex]) {
            handleSelectMedicine(searchResults[searchIndex]);
          }
          return;
        }
      }

      // 26. Cart Table Arrow Navigation (when not in search results and outside input typing)
      const isInputFocused = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName);
      if (cartItems.length > 0 && (!isInputFocused || document.activeElement === searchInputRef.current && !searchQuery.trim())) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedCartIndex((prev) => (prev + 1) % cartItems.length);
          return;
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedCartIndex((prev) => (prev - 1 + cartItems.length) % cartItems.length);
          return;
        } else if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          updateQuantity(selectedCartIndex, (cartItems[selectedCartIndex]?.quantity || 1) + 1);
          return;
        } else if (e.key === '-' || e.key === '_') {
          e.preventDefault();
          updateQuantity(selectedCartIndex, Math.max(1, (cartItems[selectedCartIndex]?.quantity || 1) - 1));
          return;
        }
      }

      // 27. Escape: Close any open modal or clear search
      if (e.key === 'Escape') {
        setIsCheckoutModalOpen(false);
        setIsNewCustomerModalOpen(false);
        setEditingCustomer(null);
        setIsTaxBifurcationOpen(false);
        setIsProductInfoOpen(false);
        setIsRegularKitsOpen(false);
        setIsBatchPickerOpen(false);
        setIsDaySummaryOpen(false);
        setIsCustomerSummaryOpen(false);
        setIsBonusProductsOpen(false);
        setSearchResults([]);
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    cartItems,
    selectedCartIndex,
    searchResults,
    searchIndex,
    searchQuery,
    lastAddedMedicine,
    activeSelectedMedicine,
    subtotal,
    totalDiscount,
    billDiscountPercent,
    totalTax,
    roundOff,
    grandTotal,
    customer,
    doctor,
    notes,
    isPerforma,
    paymentMode,
    medicines,
    batches,
    holdBill,
    clearCart,
    onOpenHeldBills,
    onOpenMenu
  ]);

  const handleLoadKitItems = (kitItems) => {
    kitItems.forEach((it) => {
      const matched = medicines.find(
        (m) => m.name.toLowerCase() === it.name.toLowerCase() || m.id === it.id
      );
      if (matched) {
        handleSelectMedicine(matched);
      } else {
        addItem({
          id: it.id || `custom-${Date.now()}`,
          name: it.name,
          genericName: it.genericName || '',
          sellingPrice: it.unitPrice || 0,
          mrp: it.unitPrice || 0,
          quantity: it.quantity || 1
        });
      }
    });
  };

  // UPI Dynamic QR
  const upiVpa = storeSettings?.upiVpa || 'aarogyam@upi';
  const upiQrString = `upi://pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(storeSettings?.storeName || 'Aarogyam Pharmacy')}&am=${grandTotal.toFixed(2)}&cu=INR`;
  const upiQrSvg = generateQRCodeSVG(upiQrString, 160);

  // Cash change
  const tenderedNum = Number(cashTendered || 0);
  const changeReturn = tenderedNum > grandTotal ? tenderedNum - grandTotal : 0;

  return (
    <div className="h-full flex flex-col bg-slate-100/90 select-none overflow-hidden font-sans">
      {/* Active User Alert Toast (Ctrl + U / Ctrl + F12) */}
      {activeUserToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 backdrop-blur-md text-white px-5 py-2.5 rounded-xl shadow-2xl border border-slate-700 text-xs font-mono font-bold flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{activeUserToast}</span>
        </div>
      )}

      {/* Top Station Header / Customer & Voucher Metadata Strip */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 py-3 shrink-0 shadow-2xs">

        {/* ── Row 1: Customer Smart Search + Doctor + Barcode + Bill Type ── */}
        <div className="flex flex-wrap items-start gap-3">

          {/* ── Customer Smart Search Block ── */}
          <div className="flex-1 min-w-[260px] max-w-[480px]">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 ml-0.5">
              Patient / Customer
            </label>
            <div className="relative">
              {/* Search Input */}
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                customer
                  ? 'bg-emerald-50 border-emerald-300 ring-1 ring-emerald-200'
                  : custDropOpen
                  ? 'bg-white border-emerald-400 ring-2 ring-emerald-500/20'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}>
                <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <input
                  ref={custSearchRef}
                  type="text"
                  value={customer ? customer.name : custSearch}
                  onChange={(e) => {
                    if (customer) {
                      setCustomer(null);
                      setCustSearch(e.target.value);
                    } else {
                      setCustSearch(e.target.value);
                    }
                    setCustDropOpen(true);
                  }}
                  onFocus={() => setCustDropOpen(true)}
                  onBlur={() => setTimeout(() => setCustDropOpen(false), 180)}
                  placeholder="Type name, phone or address..."
                  className="flex-1 bg-transparent text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none min-w-0"
                />
                {customer && (
                  <button
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { setCustomer(null); setCustSearch(''); custSearchRef.current?.focus(); }}
                    className="text-slate-400 hover:text-rose-500 transition shrink-0"
                    title="Clear customer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Dropdown Results */}
              {custDropOpen && !customer && (
                <div className="absolute left-0 right-0 mt-1 bg-white rounded-xl shadow-2xl border border-slate-200 max-h-56 overflow-y-auto z-40 animate-scale-in">
                  {filteredCustomers.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-400 flex flex-col items-center gap-2">
                      <span>No customer found</span>
                      <button
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setEditingCustomer(null);
                          setCustDropOpen(false);
                          setIsNewCustomerModalOpen(true);
                        }}
                        className="text-emerald-600 font-bold hover:underline"
                      >+ Add New Customer</button>
                    </div>
                  ) : (
                    <>
                      {filteredCustomers.map((c) => (
                        <div
                          key={c.id}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setCustomer(c);
                            setCustSearch('');
                            setCustDropOpen(false);
                            if (c.doctorName) {
                              const matchedDoc = doctors.find((d) =>
                                c.doctorName.toLowerCase().includes(d.name.toLowerCase())
                              );
                              if (matchedDoc) setDoctor(matchedDoc);
                            }
                          }}
                          className="px-3 py-2.5 cursor-pointer hover:bg-emerald-50 transition flex items-center gap-3 border-b border-slate-50 last:border-0"
                        >
                          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center uppercase shrink-0">
                            {c.name?.charAt(0) || 'C'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-slate-900 text-xs truncate">{c.name}</div>
                            <div className="text-[10px] text-slate-500 flex gap-2 flex-wrap">
                              {c.mobile && <span>📞 {c.mobile}</span>}
                              {c.address && <span className="truncate">📍 {c.address}</span>}
                              {c.doctorName && <span className="text-blue-600 font-medium">🩺 {c.doctorName}</span>}
                            </div>
                          </div>
                          {Number(c.outstandingBalance || 0) > 0 && (
                            <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-300 shrink-0">
                              ₹{Number(c.outstandingBalance).toFixed(0)}
                            </span>
                          )}
                        </div>
                      ))}
                      <div
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setEditingCustomer(null);
                          setCustDropOpen(false);
                          setIsNewCustomerModalOpen(true);
                        }}
                        className="px-3 py-2 text-center text-xs font-bold text-emerald-600 hover:bg-emerald-50 cursor-pointer border-t border-slate-100"
                      >
                        + Register New Customer
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* ── Customer Info Pills (shown after selection) ── */}
            {customer && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {customer.mobile && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 rounded-full">
                    <Phone className="w-3 h-3" /> {customer.mobile}
                  </span>
                )}
                {(customer.address || customer.city) && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-200 px-2 py-0.5 rounded-full">
                    <MapPin className="w-3 h-3" /> {customer.address || customer.city}
                  </span>
                )}
                {customer.doctorName && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
                    <Stethoscope className="w-3 h-3" /> {customer.doctorName}
                  </span>
                )}
                {customer.email && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full">
                    <Mail className="w-3 h-3" /> {customer.email}
                  </span>
                )}
                {Number(customer.outstandingBalance || 0) > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-300 px-2 py-0.5 rounded-full">
                    Bal: ₹{Number(customer.outstandingBalance).toFixed(0)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setIsCustomerSummaryOpen(true)}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full hover:bg-emerald-100 transition"
                  title="View customer history"
                >
                  <Info className="w-3 h-3" /> History
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCustomer(customer);
                    setIsNewCustomerModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full hover:bg-slate-200 transition"
                  title="Edit customer details"
                >
                  <Edit2 className="w-3 h-3 text-slate-600" /> Edit
                </button>
              </div>
            )}
          </div>

          {/* ── Doctor Smart Search Block ── */}
          <div className="min-w-[200px] max-w-[260px]">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 ml-0.5">
              Referred By (Doctor)
            </label>
            <div className="relative">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                doctor
                  ? 'bg-sky-50 border-sky-300 ring-1 ring-sky-200'
                  : docDropOpen
                  ? 'bg-white border-sky-400 ring-2 ring-sky-500/20'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}>
                <Stethoscope className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <input
                  ref={docSearchRef}
                  type="text"
                  value={doctor ? `Dr. ${doctor.name}` : docSearch}
                  onChange={(e) => {
                    if (doctor) {
                      setDoctor(null);
                      setDocSearch(e.target.value);
                    } else {
                      setDocSearch(e.target.value);
                    }
                    setDocDropOpen(true);
                  }}
                  onFocus={() => setDocDropOpen(true)}
                  onBlur={() => setTimeout(() => setDocDropOpen(false), 180)}
                  placeholder="OTC / Self..."
                  className="flex-1 bg-transparent text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none min-w-0"
                />
                {doctor && (
                  <button
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { setDoctor(null); setDocSearch(''); docSearchRef.current?.focus(); }}
                    className="text-slate-400 hover:text-rose-500 transition shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {docDropOpen && !doctor && (
                <div className="absolute left-0 right-0 mt-1 bg-white rounded-xl shadow-2xl border border-slate-200 max-h-48 overflow-y-auto z-40 animate-scale-in">
                  <div
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { setDoctor(null); setDocSearch(''); setDocDropOpen(false); }}
                    className="px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 cursor-pointer border-b border-slate-100"
                  >
                    OTC / Self / Counter Sale
                  </div>
                  {filteredDoctors.length === 0 ? (
                    <div className="px-4 py-2 text-xs text-slate-400 text-center">No doctor found</div>
                  ) : (
                    filteredDoctors.map((d) => (
                      <div
                        key={d.id}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => { setDoctor(d); setDocSearch(''); setDocDropOpen(false); }}
                        className="px-3 py-2 cursor-pointer hover:bg-sky-50 transition border-b border-slate-50 last:border-0"
                      >
                        <div className="font-bold text-slate-900 text-xs">Dr. {d.name}</div>
                        {d.specialization && (
                          <div className="text-[10px] text-slate-400">{d.specialization}</div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            {doctor && (
              <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                {doctor.specialization && (
                  <span className="text-[10px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full font-bold border border-sky-200">
                    {doctor.specialization}
                  </span>
                )}
                {doctor.generalFee && (
                  <button
                    type="button"
                    onClick={() => {
                      addItem({
                        id: `consultation-${doctor.id || doctor.doctorId || Date.now()}`,
                        name: `Doctor Consultation - Dr. ${doctor.name}`,
                        genericName: `${doctor.specialization || 'OPD'} Consultation Fee`,
                        sellingPrice: Number(doctor.generalFee),
                        unitPrice: Number(doctor.generalFee),
                        mrp: Number(doctor.generalFee),
                        quantity: 1,
                        gstRate: 0
                      });
                      posSound.playSuccess();
                    }}
                    className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-extrabold transition active:scale-95 flex items-center gap-1 shadow-2xs"
                    title="Add doctor's consultation charge directly into invoice"
                  >
                    <span>+ OPD Fee ₹{Number(doctor.generalFee).toFixed(0)}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ── Barcode Scanner Input ── */}
          <div className="min-w-[130px]">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 ml-0.5">
              Barcode Scan
            </label>
            <form onSubmit={handleBarcodeSubmit}>
              <div className="relative">
                <Barcode className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  ref={barcodeInputRef}
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="Scan barcode..."
                  className="pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-mono font-medium focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 transition-all w-full shadow-2xs"
                />
              </div>
            </form>
          </div>

          {/* ── Bill Type Toggle ── */}
          <div className="flex flex-col justify-end">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 ml-0.5">
              Bill Type
            </label>
            <button
              type="button"
              onClick={() => setIsPerforma(!isPerforma)}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all flex items-center gap-1 shadow-2xs active:scale-95 ${
                isPerforma
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100/60'
              }`}
              title="Toggle Tax Bill / Performa"
            >
              <span>{isPerforma ? 'PERFORMA' : 'TAX INVOICE'}</span>
            </button>
          </div>

          {/* ── Right: Cart & Total Metrics ── */}
          <div className="ml-auto flex items-end gap-3 text-xs font-mono pb-0.5">
            <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-slate-500 font-sans font-medium">Cart:</span>
              <span className="font-extrabold text-slate-900 text-xs">{cartItems.length}</span>
            </div>
            <div className="flex items-center gap-2 bg-emerald-50/80 px-3 py-1.5 rounded-xl border border-emerald-200/80 shadow-2xs">
              <span className="text-emerald-700 font-sans font-medium">Net:</span>
              <span className="font-extrabold text-emerald-800 text-sm">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Workstation */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Section (Search & Items Table Grid) */}
        <div className="flex-1 flex flex-col p-3 lg:p-4 overflow-hidden space-y-2.5">
          {/* Medicine Search Bar */}
          <div className="relative z-20">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicines by brand, generic salt or formulation..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 shadow-2xs focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15 transition-all"
              />
            </div>

            {/* Live Auto-Complete Search Results Dropdown with Arrow Navigation */}
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl shadow-2xl border border-slate-200 max-h-80 overflow-y-auto divide-y divide-slate-100 z-30 animate-scale-in">
                {searchResults.map((med, idx) => {
                  const isStockAvailable = (med.totalStock || med.stock || 0) > 0;
                  const isSelected = idx === searchIndex;
                  return (
                    <div
                      key={med.id || idx}
                      onClick={() => handleSelectMedicine(med)}
                      onMouseEnter={() => setSearchIndex(idx)}
                      className={`p-3 flex items-center justify-between cursor-pointer transition-colors duration-100 ${
                        isSelected
                          ? 'bg-emerald-50/90 border-l-4 border-emerald-600'
                          : 'hover:bg-slate-50'
                      } ${!isStockAvailable ? 'opacity-60 bg-slate-50' : ''}`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs sm:text-sm">
                            {med.name}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.2 rounded-full border uppercase ${
                              med.scheduleCategory === 'H1'
                                ? 'bg-amber-50 text-amber-700 border-amber-300'
                                : med.scheduleCategory === 'Rx'
                                ? 'bg-blue-50 text-blue-700 border-blue-300'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {med.scheduleCategory || 'OTC'}
                          </span>
                          <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                            <span>Rack:</span>
                            <strong className="text-slate-800">{med.storageLocation || 'A1'}</strong>
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-normal">
                          {med.genericName} • <span className="text-slate-600 font-medium">{med.manufacturer || 'Standard'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-right font-mono">
                        <div>
                          <div className="font-extrabold text-slate-900 text-xs sm:text-sm">
                            ₹{Number(med.sellingPrice || med.mrp || 0).toFixed(2)}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            MRP: ₹{Number(med.mrp || 0).toFixed(2)}
                          </div>
                        </div>

                        <div>
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                              isStockAvailable
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-rose-50 text-rose-800 border-rose-200'
                            }`}
                          >
                            {med.totalStock || med.stock || 0} in stock
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cart Prescription Table with Full Keyboard Navigation */}
          <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col">
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px] sticky top-0 z-10 font-mono">
                    <th className="py-2 px-3 w-10 text-center">#</th>
                    <th className="py-2 px-3 min-w-[170px]">Item & Generic Salt</th>
                    <th className="py-2 px-2 w-16 text-center">Rack</th>
                    <th className="py-2 px-3 w-24">Batch</th>
                    <th className="py-2 px-3 w-22">Expiry</th>
                    <th className="py-2 px-3 text-center w-28">Quantity</th>
                    <th className="py-2 px-3 text-right w-22">Rate (₹)</th>
                    <th className="py-2 px-2 text-right w-14">Disc %</th>
                    <th className="py-2 px-2 text-center w-12">GST</th>
                    <th className="py-2 px-3 text-right w-24">Total (₹)</th>
                    <th className="py-2 px-2 text-center w-10">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                  {cartItems.length === 0 ? (
                    <tr>
                      <td colSpan="11" className="py-16 text-center text-slate-400">
                        <div className="max-w-md mx-auto space-y-2">
                          <Receipt className="w-10 h-10 text-slate-300 mx-auto stroke-1 animate-float" />
                          <p className="font-extrabold text-slate-800 text-sm">
                            Register Ready for Prescription Entry
                          </p>
                          <p className="text-xs text-slate-500 leading-relaxed font-sans">
                            Search for medicines above or scan barcode to add to bill.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    cartItems.map((item, idx) => {
                      const isRowSelected = idx === selectedCartIndex;
                      return (
                        <tr
                          key={idx}
                          onClick={() => setSelectedCartIndex(idx)}
                          className={`transition-colors duration-100 cursor-pointer ${
                            isRowSelected
                              ? 'bg-emerald-50/70 border-l-3 border-l-emerald-600 font-semibold'
                              : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <td className="py-2 px-3 font-mono font-bold text-center text-slate-500">
                            {isRowSelected ? (
                              <span className="text-emerald-700 font-extrabold">►{idx + 1}</span>
                            ) : (
                              idx + 1
                            )}
                          </td>
                          <td className="py-2 px-3">
                            <div className="font-bold text-slate-900 text-xs leading-snug">
                              {item.medicineName || item.name}
                            </div>
                            <div className="text-[11px] text-slate-500 font-normal truncate max-w-[240px]">
                              {item.genericName || 'Standard Formulation'}
                            </div>
                          </td>
                          <td className="py-2 px-2 text-center font-mono text-[11px] text-slate-600">
                            <span className="bg-slate-100/90 px-1.5 py-0.5 rounded">
                              📍{item.storageLocation || 'A1'}
                            </span>
                          </td>
                          <td className="py-2 px-3">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCartIndex(idx);
                                setIsBatchPickerOpen(true);
                              }}
                              className="font-mono text-xs font-bold text-emerald-800 hover:text-emerald-950 underline decoration-dotted flex items-center gap-1 transition"
                              title="Change Batch"
                            >
                              <span>{item.batchNumber || 'BAT-001'}</span>
                            </button>
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px] text-slate-600">
                            {item.expiryDate ? item.expiryDate.slice(0, 10) : '2027-12-31'}
                          </td>
                          <td className="py-2 px-3 text-center">
                            <div className="inline-flex items-center bg-slate-100 border border-slate-300/80 rounded-lg p-0.5 shadow-2xs">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  posSound.playClick();
                                  updateQuantity(idx, Math.max(1, item.quantity - 1));
                                }}
                                className="w-5 h-5 rounded bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center transition active:scale-95"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <input
                                ref={(el) => (qtyInputRefs.current[idx] = el)}
                                type="number"
                                min="1"
                                value={item.quantity}
                                onFocus={(e) => {
                                  setSelectedCartIndex(idx);
                                  e.target.select();
                                }}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || 1;
                                  updateQuantity(idx, val);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    searchInputRef.current?.focus();
                                  } else if (e.key === 'ArrowDown') {
                                    e.preventDefault();
                                    setSelectedCartIndex((prev) => (prev + 1) % cartItems.length);
                                  } else if (e.key === 'ArrowUp') {
                                    e.preventDefault();
                                    setSelectedCartIndex((prev) => (prev - 1 + cartItems.length) % cartItems.length);
                                  }
                                }}
                                className="w-9 text-center font-mono font-bold text-xs bg-transparent focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  posSound.playClick();
                                  updateQuantity(idx, item.quantity + 1);
                                }}
                                className="w-5 h-5 rounded bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center transition active:scale-95"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 text-xs">
                            ₹{Number(item.unitPrice || 0).toFixed(2)}
                          </td>
                          <td className="py-2 px-2 text-right">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={item.discountPercent || 0}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => updateItemDiscount(idx, parseFloat(e.target.value) || 0)}
                              className="w-12 px-1 py-0.5 text-right font-mono text-xs bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:border-emerald-600"
                            />
                          </td>
                          <td className="py-2 px-2 text-center font-mono text-[11px] text-slate-600">
                            {item.gstRate || 12}%
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-extrabold text-slate-900 text-xs">
                            ₹{Number(item.lineTotal || (item.quantity * item.unitPrice * (1 - (item.discountPercent || 0) / 100))).toFixed(2)}
                          </td>
                          <td className="py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                posSound.playWarning();
                                removeItem(idx);
                              }}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition active:scale-95"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom Live Item Specifications & FEFO Intelligence Strip */}
            {activeSelectedMedicine && (
              <div className="px-3.5 py-1.5 bg-emerald-50/50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <div className="flex items-center gap-3 overflow-hidden text-xs">
                  <span className="font-bold text-slate-900 font-sans truncate">{activeSelectedMedicine.name}</span>
                  <span className="text-slate-500 font-sans text-[11px] hidden sm:inline truncate">
                    Formula: <strong className="text-slate-800">{activeSelectedMedicine.genericName || 'Standard'}</strong>
                  </span>
                  <span className="text-slate-600 font-sans text-[11px] flex items-center gap-1">
                    <span>Rack:</span>
                    <strong className="text-slate-900 font-mono">📍{activeSelectedMedicine.storageLocation || 'A1'}</strong>
                  </span>
                  <span className="text-emerald-800 font-bold text-[10px] bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-300">
                    Schedule {activeSelectedMedicine.scheduleCategory || 'OTC'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsBatchPickerOpen(true)}
                    className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-1 shadow-2xs transition active:scale-95"
                  >
                    <Layers className="w-3 h-3 text-emerald-600" />
                    <span>Batch</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedInfoMed(activeSelectedMedicine);
                      setIsProductInfoOpen(true);
                    }}
                    className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-1 shadow-2xs transition active:scale-95"
                  >
                    <Info className="w-3 h-3 text-blue-600" />
                    <span>Drug Info</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Section (Order Summary & Settlement Dock) */}
        <div className="w-76 xl:w-84 bg-white border-l border-slate-200/90 flex flex-col justify-between p-3.5 space-y-3 shadow-2xs shrink-0 overflow-y-auto">
          <div className="space-y-3 pr-0.5">
            <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-sm tracking-tight flex items-center gap-1.5">
                <span>Voucher Summary</span>
                {isPerforma && (
                  <span className="text-[10px] font-mono bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                    PERFORMA
                  </span>
                )}
              </h3>
              <button
                type="button"
                onClick={() => setIsTaxBifurcationOpen(true)}
                className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1 transition active:scale-95"
                title="Tax Breakdown"
              >
                <span>Tax Breakdown</span>
              </button>
            </div>

            {/* Bill Discount Controller */}
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1.5 font-mono text-xs shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5 font-sans text-xs">
                  <span>Bill Discount</span>
                </span>
                <div className="flex items-center gap-1">
                  <input
                    ref={discountInputRef}
                    type="number"
                    min="0"
                    max="100"
                    value={billDiscountPercent}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setBillDiscountPercent(parseFloat(e.target.value) || 0)}
                    className="w-14 px-2 py-0.5 text-right font-mono font-bold text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                  <span className="text-slate-500 font-bold text-xs">%</span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs">
                {[0, 5, 10, 15].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setBillDiscountPercent(pct)}
                    className={`flex-1 py-0.5 rounded-lg border transition-all text-xs font-bold active:scale-95 ${
                      billDiscountPercent === pct
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {/* Financial Breakdown Table */}
            <div className="space-y-1.5 text-xs font-mono pt-0.5 text-slate-600">
              <div className="flex items-center justify-between">
                <span className="font-sans text-slate-500">Gross Subtotal:</span>
                <span className="font-bold text-slate-800">₹{subtotal.toFixed(2)}</span>
              </div>
              {totalDiscount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <span className="font-sans">Total Discount:</span>
                  <span className="font-bold">-₹{totalDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="font-sans text-slate-500">Taxable Turnover:</span>
                <span>₹{taxableAmount.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <span className="font-sans">CGST + SGST (50/50):</span>
                <span>₹{totalTax.toFixed(2)}</span>
              </div>
              {roundOff !== 0 && (
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span className="font-sans">Round-Off:</span>
                  <span>{roundOff > 0 ? `+₹${roundOff.toFixed(2)}` : `-₹${Math.abs(roundOff).toFixed(2)}`}</span>
                </div>
              )}
            </div>

            {/* High-Contrast Large Grand Total Display */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-3.5 rounded-2xl border border-slate-700/80 space-y-1 shadow-md">
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-emerald-400 block">
                NET PAYABLE AMOUNT
              </span>
              <div className="text-2xl font-black font-mono tracking-tight text-white flex items-baseline justify-between">
                <span>₹{grandTotal.toFixed(2)}</span>
                <span className="text-[11px] font-normal text-slate-300 font-sans">
                  {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
                </span>
              </div>
            </div>

            {/* Payment Method Selector Tabs */}
            <div className="space-y-1.5 font-mono">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-sans">
                Payment Tender
              </span>
              <div className="grid grid-cols-4 gap-1 text-xs">
                {['CASH', 'UPI', 'CARD', 'CREDIT'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      posSound.playClick();
                      setPaymentMode(mode);
                    }}
                    className={`py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center active:scale-95 ${
                      paymentMode === mode
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic UPI QR Box */}
            {paymentMode === 'UPI' && grandTotal > 0 && (
              <div className="p-2.5 bg-indigo-50/80 border border-indigo-200 rounded-xl flex items-center gap-3 animate-fade-in font-mono shadow-2xs">
                <div
                  className="w-16 h-16 bg-white p-1 rounded-xl border border-indigo-200 shrink-0 shadow-2xs flex items-center justify-center"
                  dangerouslySetInnerHTML={{ __html: upiQrSvg }}
                />
                <div className="text-xs space-y-0.5 min-w-0">
                  <span className="font-bold text-indigo-950 text-xs block font-sans truncate">Scan & Pay ₹{grandTotal.toFixed(2)}</span>
                  <span className="text-[11px] text-indigo-700 block truncate">{upiVpa}</span>
                  <span className="text-[10px] text-slate-500 font-sans block">Instant UPI QR</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Action Buttons */}
          <div className="space-y-2 pt-2 border-t border-slate-100 font-mono">
            {/* 1-Touch Cash Bill */}
            <button
              type="button"
              onClick={handleQuickCashCheckout}
              disabled={cartItems.length === 0 || loadingCheckout}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all duration-150 active:scale-98 flex items-center justify-center gap-2"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>CASH BILL & PRINT</span>
            </button>

            {/* Standard Checkout Modal Trigger */}
            <button
              type="button"
              onClick={() => {
                posSound.playClick();
                setIsCheckoutModalOpen(true);
              }}
              disabled={cartItems.length === 0 || loadingCheckout}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-xs transition-all duration-150 active:scale-98 flex items-center justify-center gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
              <span>Full Settlement Dialog</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODALS */}
      {/* ========================================================================= */}

      {/* 1. Batch / Expiry / MRP Picker Modal (F2) */}
      <BatchPickerModal
        isOpen={isBatchPickerOpen}
        onClose={() => setIsBatchPickerOpen(false)}
        medicine={activeSelectedMedicine}
        batches={activeMedicineBatches}
        currentBatchNumber={activeCartItem?.batchNumber}
        onSelectBatch={(newBatch) => updateBatch(selectedCartIndex, newBatch)}
      />

      {/* 2. Tax Bifurcation Modal (Alt + T) */}
      <TaxBifurcationModal
        isOpen={isTaxBifurcationOpen}
        onClose={() => setIsTaxBifurcationOpen(false)}
        cartItems={cartItems}
        subtotal={subtotal}
        taxableAmount={taxableAmount}
        cgstAmount={cgstAmount}
        sgstAmount={sgstAmount}
        totalTax={totalTax}
        grandTotal={grandTotal}
      />

      {/* 3. Product Information Modal (Ctrl + I) */}
      <ProductInfoModal
        isOpen={isProductInfoOpen}
        onClose={() => setIsProductInfoOpen(false)}
        medicine={selectedInfoMed || activeSelectedMedicine}
      />

      {/* 4. Regular Medicines Kit Modal (Alt + G / Alt + R) */}
      <RegularMedicinesModal
        isOpen={isRegularKitsOpen}
        onClose={() => setIsRegularKitsOpen(false)}
        mode={regularKitsMode}
        currentCartItems={cartItems}
        onLoadKit={handleLoadKitItems}
      />

      {/* 5. Daily Cash & Sale Summary Drawer (Ctrl + T) */}
      <DaySummaryDrawer
        isOpen={isDaySummaryOpen}
        onClose={() => setIsDaySummaryOpen(false)}
      />

      {/* 6. Current Customer Purchase Summary Modal (Ctrl + F10) */}
      <CustomerSummaryModal
        isOpen={isCustomerSummaryOpen}
        onClose={() => setIsCustomerSummaryOpen(false)}
        customer={customer}
        onAddPastItem={handleSelectMedicine}
      />

      {/* 7. Bonus Products Modal (Alt + F + U) */}
      <BonusProductsModal
        isOpen={isBonusProductsOpen}
        onClose={() => setIsBonusProductsOpen(false)}
      />

      {/* 8. Full Checkout & Settlement Modal (F5) */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in select-none">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-scale-in">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-2xs">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white tracking-tight">Checkout & Settlement</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">Total Payable: ₹{grandTotal.toFixed(2)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 bg-slate-50 font-mono">
              <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center shadow-2xs">
                <span className="text-xs text-slate-400 block uppercase font-bold font-sans">Total Bill Amount</span>
                <span className="text-3xl font-extrabold text-slate-900 mt-1 block font-mono">₹{grandTotal.toFixed(2)}</span>
              </div>

              {paymentMode === 'CASH' && (
                <div className="space-y-2.5 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                  <label className="text-xs font-bold text-slate-700 block font-sans">Cash Tendered by Customer</label>
                  <input
                    type="number"
                    autoFocus
                    placeholder="Enter amount received..."
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-base font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                  />
                  {changeReturn > 0 && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800 font-bold">
                      <span>Change to Return:</span>
                      <span className="text-base font-mono font-extrabold">₹{changeReturn.toFixed(2)}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between text-xs font-sans text-slate-600 pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPrint}
                    onChange={(e) => setAutoPrint(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span className="font-semibold text-slate-700">Auto-print thermal receipt upon save</span>
                </label>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsCheckoutModalOpen(false)}
                  className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCompleteSale}
                  disabled={loadingCheckout}
                  className="flex-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 active:scale-98"
                >
                  <Printer className="w-4 h-4" />
                  <span>COMPLETE SALE & PRINT</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 9. Register / Edit Customer Modal */}
      <CustomerModal
        isOpen={isNewCustomerModalOpen}
        onClose={() => {
          setIsNewCustomerModalOpen(false);
          setEditingCustomer(null);
        }}
        customer={editingCustomer}
        doctors={doctors}
        initialName={!editingCustomer && isNaN(Number(custSearch.trim())) ? custSearch.trim() : ''}
        initialMobile={!editingCustomer && !isNaN(Number(custSearch.trim())) ? custSearch.trim() : ''}
        onSaved={(savedCust) => {
          setCustomers((prev) => {
            const idx = prev.findIndex((c) => c.id === savedCust.id);
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = savedCust;
              return updated;
            }
            return [...prev, savedCust];
          });
          setCustomer(savedCust);
          setCustSearch('');
          if (savedCust.doctorName) {
            const matched = doctors.find((d) =>
              savedCust.doctorName.toLowerCase().includes(d.name.toLowerCase())
            );
            if (matched) setDoctor(matched);
          }
          setActiveUserToast(`Selected patient: ${savedCust.name}`);
          setTimeout(() => setActiveUserToast(''), 3000);
        }}
      />
    </div>
  );
}
