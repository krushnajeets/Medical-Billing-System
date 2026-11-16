# -*- coding: utf-8 -*-
from fastapi import APIRouter, HTTPException, Query, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from backend.database_adapter import get_db, sale_to_dict, sale_item_to_dict
from backend.auth import get_current_user_optional
from python_app.core.models import Sale, SaleItem, parse_money
from python_app.core.services import BillingService

router = APIRouter(prefix="/api/sales", tags=["Sales & POS Billing"])

class LineItemInput(BaseModel):
    medicineId: str
    medicineName: str
    genericName: Optional[str] = ""
    batchNumber: str
    batchId: Optional[str] = ""
    expiryDate: Optional[str] = ""
    quantity: int = 1
    unitPrice: float
    mrp: Optional[float] = None
    discountPercent: Optional[float] = 0.0
    gstRate: Optional[float] = 12.0
    packSize: Optional[str] = "10s"
    unit: Optional[str] = "Strip"
    volumeMl: Optional[float] = 0.0
    scheduleCategory: Optional[str] = "OTC"

class CreateSaleRequest(BaseModel):
    customerId: Optional[str] = ""
    customerName: Optional[str] = "Walk-in Customer"
    customerPhone: Optional[str] = ""
    doctorName: Optional[str] = ""
    doctorRegNo: Optional[str] = ""
    patientAddress: Optional[str] = ""
    patientPhone: Optional[str] = ""
    paymentMode: Optional[str] = "CASH"  # CASH, CARD, UPI, CREDIT, SPLIT
    billDiscountPercent: Optional[float] = 0.0
    paidAmount: Optional[float] = 0.0
    notes: Optional[str] = ""
    items: List[LineItemInput]

class RevertSaleRequest(BaseModel):
    reason: str

@router.get("")
def list_sales(
    search: str = "",
    limit: int = 50
):
    db = get_db()
    s_val = (search.default if hasattr(search, "default") else search) or ""
    lim_val = int(limit.default if hasattr(limit, "default") else limit) if limit else 50
    all_sales = db.get_sales()
    if s_val:
        s_lower = str(s_val).strip().lower()
        all_sales = [
            s for s in all_sales
            if s_lower in s.invoiceNumber.lower() or s_lower in s.customerName.lower() or s_lower in s.customerPhone.lower()
        ]
    sorted_sales = sorted(all_sales, key=lambda s: s.saleDate or s.createdAt, reverse=True)[:lim_val]
    return {
        "success": True,
        "count": len(sorted_sales),
        "sales": [sale_to_dict(s) for s in sorted_sales]
    }

@router.get("/{id}")
def get_sale_detail(id: str):
    db = get_db()
    sale = db.get_sale_by_invoice(id)
    if not sale:
        for s in db.get_sales():
            if s.id == id:
                sale = s
                break
    if not sale:
        raise HTTPException(status_code=404, detail="Sale invoice not found")
    return {
        "success": True,
        "sale": sale_to_dict(sale)
    }

@router.post("")
def create_sale(req: CreateSaleRequest, current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)):
    if not req.items:
        raise HTTPException(status_code=400, detail="Sale must contain at least one medicine item")

    db = get_db()
    user_dict = current_user if isinstance(current_user, dict) else {}
    cashier_id = user_dict.get("userId", "admin")
    cashier_name = user_dict.get("fullName", "Administrator")

    sale_items: List[SaleItem] = []
    subtotal = 0.0
    item_discount_total = 0.0
    taxable_amount_total = 0.0
    cgst_total = 0.0
    sgst_total = 0.0
    igst_total = 0.0
    has_h1 = False
    has_nrx = False

    for item in req.items:
        mrp_val = item.mrp if item.mrp is not None else item.unitPrice
        calc = BillingService.calculate_item_tax(
            unit_price=item.unitPrice,
            quantity=item.quantity,
            discount_pct=item.discountPercent or 0.0,
            gst_rate=item.gstRate or 12.0,
            is_inclusive=True
        )

        sched = item.scheduleCategory or "OTC"
        is_item_h1 = "h1" in sched.lower()
        is_item_nrx = "nrx" in sched.lower()
        if is_item_h1:
            has_h1 = True
        if is_item_nrx:
            has_nrx = True

        sale_item = SaleItem(
            medicineId=item.medicineId,
            medicineName=item.medicineName,
            genericName=item.genericName or "",
            batchNumber=item.batchNumber,
            batchId=item.batchId or "",
            expiryDate=item.expiryDate or "",
            quantity=item.quantity,
            unitPrice=item.unitPrice,
            mrp=mrp_val,
            discountPercent=item.discountPercent or 0.0,
            discountAmount=calc["discount"],
            gstRate=item.gstRate or 12.0,
            cgstAmount=calc["cgst"],
            sgstAmount=calc["sgst"],
            igstAmount=calc["igst"],
            totalAmount=calc["total"],
            packSize=item.packSize or "10s",
            unit=item.unit or "Strip",
            volumeMl=item.volumeMl or 0.0,
            scheduleCategory=sched,
            isH1=is_item_h1,
            isNRx=is_item_nrx
        )
        sale_items.append(sale_item)
        subtotal += calc["subtotal"]
        item_discount_total += calc["discount"]
        taxable_amount_total += calc["taxable"]
        cgst_total += calc["cgst"]
        sgst_total += calc["sgst"]
        igst_total += calc["igst"]

    # Calculate overall bill discount
    bill_disc_pct = req.billDiscountPercent or 0.0
    net_items_total = sum(i.totalAmount for i in sale_items)
    bill_disc_amt = round((net_items_total * bill_disc_pct) / 100.0, 2)
    after_bill_disc = max(0.0, net_items_total - bill_disc_amt)
    total_tax = round(cgst_total + sgst_total + igst_total, 2)
    total_discount = round(item_discount_total + bill_disc_amt, 2)

    # Round off to nearest whole rupee
    rounded_grand_total = round(after_bill_disc)
    round_off = round(rounded_grand_total - after_bill_disc, 2)

    paid = req.paidAmount if req.paidAmount is not None and req.paidAmount > 0 else rounded_grand_total
    change_returned = round(max(0.0, paid - rounded_grand_total), 2)

    sale = Sale(
        customerId=req.customerId or "",
        customerName=req.customerName or "Walk-in Customer",
        customerPhone=req.customerPhone or "",
        doctorName=req.doctorName or "",
        doctorRegNo=req.doctorRegNo or "",
        patientAddress=req.patientAddress or "",
        patientPhone=req.patientPhone or "",
        isCounterCustomer=not bool(req.customerId),
        hasH1Drugs=has_h1,
        hasNRxDrugs=has_nrx,
        paymentMode=req.paymentMode or "CASH",
        subtotal=round(subtotal, 2),
        itemDiscountTotal=round(item_discount_total, 2),
        billDiscountPercent=bill_disc_pct,
        billDiscountAmount=bill_disc_amt,
        totalDiscount=total_discount,
        taxableAmount=round(taxable_amount_total, 2),
        cgstAmount=round(cgst_total, 2),
        sgstAmount=round(sgst_total, 2),
        igstAmount=round(igst_total, 2),
        totalTax=total_tax,
        roundOff=round_off,
        grandTotal=rounded_grand_total,
        paidAmount=paid,
        changeReturned=change_returned,
        cashierId=cashier_id,
        cashierName=cashier_name,
        notes=req.notes or "",
        status="COMPLETED",
        items=sale_items
    )

    saved_sale = BillingService.checkout(sale)
    return {
        "success": True,
        "message": f"Sale completed successfully with invoice #{saved_sale.invoiceNumber}",
        "sale": sale_to_dict(saved_sale)
    }

@router.post("/{id}/revert")
def revert_sale(id: str, req: RevertSaleRequest):
    if not req.reason.strip():
        raise HTTPException(status_code=400, detail="Revert reason is required")
    db = get_db()
    success, msg = db.revert_sale(id, req.reason.strip())
    if not success:
        raise HTTPException(status_code=400, detail=msg)
    reverted_sale = db.get_sale_by_invoice(id)
    return {
        "success": True,
        "message": msg,
        "sale": sale_to_dict(reverted_sale) if reverted_sale else None
    }
