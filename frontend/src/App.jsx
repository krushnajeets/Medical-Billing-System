import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { BillingProvider, useBilling } from './context/BillingContext';
import { posSound } from './utils/sound';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ThermalReceiptModal from './components/ThermalReceiptModal';
import HoldBillsDrawer from './components/HoldBillsDrawer';
import AICopilotModal from './components/AICopilotModal';
import ShortcutsModal from './components/ShortcutsModal';
import QuickMenuModal from './components/QuickMenuModal';
import DayBookModal from './components/DayBookModal';
import ContactBookModal from './components/ContactBookModal';
import AccountLedgerModal from './components/AccountLedgerModal';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BillingPage from './pages/BillingPage';
import MedicinesPage from './pages/MedicinesPage';
import InventoryPage from './pages/InventoryPage';
import PurchasesPage from './pages/PurchasesPage';
import CustomersPage from './pages/CustomersPage';
import DoctorsPage from './pages/DoctorsPage';
import SuppliersPage from './pages/SuppliersPage';
import ReturnsPage from './pages/ReturnsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import UsersPage from './pages/UsersPage';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const { addItem, clearCart } = useBilling();

  // Navigation Tab State - defaults to 'billing' so Billing is displayed at first
  const [currentTab, setCurrentTab] = useState('billing');
  const [saleForPrint, setSaleForPrint] = useState(null);

  // Menu Bar Drawer State (opens on Ctrl + M, otherwise screen displays full single window)
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Global Modals State
  const [isHeldBillsOpen, setIsHeldBillsOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);
  const [isDayBookOpen, setIsDayBookOpen] = useState(false);
  const [isContactBookOpen, setIsContactBookOpen] = useState(false);
  const [isAccountLedgerOpen, setIsAccountLedgerOpen] = useState(false);

  // =========================================================================
  // GLOBAL RETAIL PLATINUM SHORTCUTS LISTENER
  // =========================================================================
  useEffect(() => {
    const handleGlobalShortcuts = (e) => {
      // Don't intercept typing inside standard form inputs for standard typing,
      // but always capture Function Keys (F1..F12) and Control/Alt Combos!

      // 1. Quick Menu Command Palette: Ctrl + F1 or Ctrl + K (when no input focused)
      if (e.ctrlKey && e.key === 'F1') {
        e.preventDefault();
        posSound.playClick();
        setIsQuickMenuOpen((prev) => !prev);
        return;
      }

      // 2. ChatGPT Medical AI: Ctrl + Space or F4
      if ((e.ctrlKey && e.code === 'Space') || e.key === 'F4') {
        e.preventDefault();
        posSound.playClick();
        setIsAIOpen((prev) => !prev);
        return;
      }

      // 3. Open Navigation Menu: F1 (without Alt/Ctrl)
      if (e.key === 'F1' && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        posSound.playClick();
        setIsMenuOpen((prev) => !prev);
        return;
      }

      // 4. Counter Sale: F8 or F11
      if ((e.key === 'F8' || e.key === 'F11') && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        posSound.playClick();
        setCurrentTab('billing');
        return;
      }

      // 5. Open New Voucher (Reset): Ctrl + F11
      if (e.ctrlKey && e.key === 'F11') {
        e.preventDefault();
        posSound.playClick();
        clearCart();
        setCurrentTab('billing');
        return;
      }

      // 6. Voucher Entry - Purchase: F9 (without Ctrl/Alt)
      if (e.key === 'F9' && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        posSound.playClick();
        setCurrentTab('purchases');
        return;
      }

      // 7. Voucher Entry - Sales Return: F10 (without Shift)
      if (e.key === 'F10' && !e.shiftKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        posSound.playClick();
        setCurrentTab('returns');
        return;
      }

      // 8. Opening Stock / Stock Adjustment: Shift + F10
      if (e.shiftKey && e.key === 'F10') {
        e.preventDefault();
        posSound.playClick();
        setCurrentTab('inventory');
        return;
      }

      // 9. Day Book: Ctrl + Alt + B
      if (e.ctrlKey && e.altKey && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        posSound.playClick();
        setIsDayBookOpen((prev) => !prev);
        return;
      }

      // 10. Prepare Order (Purchases): Ctrl + Alt + O
      if (e.ctrlKey && e.altKey && (e.key === 'o' || e.key === 'O')) {
        e.preventDefault();
        posSound.playClick();
        setCurrentTab('purchases');
        return;
      }

      // 11. General Contact Directory: Ctrl + Alt + G
      if (e.ctrlKey && e.altKey && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault();
        posSound.playClick();
        setIsContactBookOpen((prev) => !prev);
        return;
      }

      // 12. Product Stock: Ctrl + Alt + K
      if (e.ctrlKey && e.altKey && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        posSound.playClick();
        setCurrentTab('inventory');
        return;
      }

      // 13. Account Ledger (Outstanding): Ctrl + Alt + L
      if (e.ctrlKey && e.altKey && (e.key === 'l' || e.key === 'L')) {
        e.preventDefault();
        posSound.playClick();
        setIsAccountLedgerOpen((prev) => !prev);
        return;
      }

      // 14. Criterion Sale Report: Ctrl + Alt + I
      if (e.ctrlKey && e.altKey && (e.key === 'i' || e.key === 'I')) {
        e.preventDefault();
        posSound.playClick();
        setCurrentTab('reports');
        return;
      }

      // 15. Shortcuts Cheatsheet: F9 or '?' (when outside inputs)
      if (e.key === '?' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
        return;
      }

      // 16. Credit Note Item Wise: F7 (when not in billing)
      if (e.key === 'F7' && currentTab !== 'billing') {
        e.preventDefault();
        posSound.playClick();
        setCurrentTab('returns');
        return;
      }

      // 17. Toggle Navigation Menu Bar: F1 (primary) or Ctrl + M (alias)
      if (e.ctrlKey && (e.key === 'm' || e.key === 'M' || e.code === 'KeyM')) {
        // Ctrl+M no longer opens menu — F1 is the trigger
        return;
      }

      // 18. Close Menu Bar on Escape
      if (e.key === 'Escape' && isMenuOpen) {
        e.preventDefault();
        setIsMenuOpen(false);
        return;
      }
    };

    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, [currentTab, clearCart, isMenuOpen]);

  // AI generated bill load handler
  const handleApplyAIBillItems = (items) => {
    setCurrentTab('billing');
    items.forEach((it) => {
      addItem({
        id: it.id || it.medicineId,
        medicineId: it.medicineId || it.id,
        name: it.name || it.medicineName,
        genericName: it.genericName || '',
        sellingPrice: it.sellingPrice || it.unitPrice || 0,
        mrp: it.mrp || it.unitPrice || 0,
        gstRate: it.gstRate || 12,
        quantity: it.quantity || 1
      });
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="font-bold text-xs tracking-wider uppercase text-emerald-400 font-mono">
            Initializing Aarogyam Enterprise Terminal...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-800 font-sans selection:bg-emerald-600 selection:text-white">
      {/* Top Professional Navbar with Menu Button */}
      <Navbar
        onOpenAI={() => setIsAIOpen(true)}
      />

      {/* Main Workspace: Full width single window (Billing at first!) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Navigation Menu Bar Drawer (Opens via F1 or Menu button) */}
        <Sidebar
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          currentTab={currentTab}
          setTab={setCurrentTab}
        />

        {/* Full-width Single Window */}
        <main className={`flex-1 w-full ${currentTab === 'billing' ? 'overflow-hidden' : 'overflow-y-auto'}`}>
          {currentTab === 'billing' && (
            <BillingPage
              onOpenMenu={() => setIsMenuOpen(true)}
              onOpenHeldBills={() => setIsHeldBillsOpen(true)}
              onSelectSaleForPrint={(s) => setSaleForPrint(s)}
              onOpenAI={() => setIsAIOpen(true)}
            />
          )}
          {currentTab === 'dashboard' && (
            <DashboardPage
              setTab={setCurrentTab}
              onSelectSaleForPrint={(s) => setSaleForPrint(s)}
            />
          )}
          {currentTab === 'medicines' && <MedicinesPage />}
          {currentTab === 'inventory' && <InventoryPage />}
          {currentTab === 'purchases' && <PurchasesPage />}
          {currentTab === 'customers' && <CustomersPage />}
          {currentTab === 'doctors' && <DoctorsPage />}
          {currentTab === 'suppliers' && <SuppliersPage />}
          {currentTab === 'returns' && <ReturnsPage />}
          {currentTab === 'reports' && (
            <ReportsPage onSelectSaleForPrint={(s) => setSaleForPrint(s)} />
          )}
          {currentTab === 'settings' && <SettingsPage />}
          {currentTab === 'users' && <UsersPage />}
        </main>
      </div>

      {/* Global Thermal Receipt Modal */}
      {saleForPrint && (
        <ThermalReceiptModal
          sale={saleForPrint}
          onClose={() => setSaleForPrint(null)}
        />
      )}

      {/* Suspended Bills Slide Drawer */}
      <HoldBillsDrawer
        isOpen={isHeldBillsOpen}
        onClose={() => setIsHeldBillsOpen(false)}
      />

      {/* ChatGPT-Style Medical AI Assistant */}
      <AICopilotModal
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        onApplyBillItems={handleApplyAIBillItems}
        onSelectSaleForPrint={(s) => setSaleForPrint(s)}
        setTab={setCurrentTab}
      />

      {/* Quick Menu Command Palette (Ctrl + F1) */}
      <QuickMenuModal
        isOpen={isQuickMenuOpen}
        onClose={() => setIsQuickMenuOpen(false)}
        setTab={setCurrentTab}
        onOpenDayBook={() => setIsDayBookOpen(true)}
        onOpenContactBook={() => setIsContactBookOpen(true)}
        onOpenAccountLedger={() => setIsAccountLedgerOpen(true)}
        onOpenAI={() => setIsAIOpen(true)}
      />

      {/* Day Book Status Modal (Ctrl + Alt + B) */}
      <DayBookModal
        isOpen={isDayBookOpen}
        onClose={() => setIsDayBookOpen(false)}
      />

      {/* General Contact Directory (Ctrl + Alt + G) */}
      <ContactBookModal
        isOpen={isContactBookOpen}
        onClose={() => setIsContactBookOpen(false)}
      />

      {/* Account Ledger Outstanding Modal (Ctrl + Alt + L) */}
      <AccountLedgerModal
        isOpen={isAccountLedgerOpen}
        onClose={() => setIsAccountLedgerOpen(false)}
      />

      {/* Retail Platinum Keyboard Shortcuts Cheatsheet */}
      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <BillingProvider>
      <AppContent />
    </BillingProvider>
  );
}
