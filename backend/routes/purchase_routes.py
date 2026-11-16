# -*- coding: utf-8 -*-
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List
from backend.database_adapter import get_db, purchase_to_dict
from python_app.core.models import Purchase, PurchaseItem

router = APIRouter(prefix="/api/purchases", tags=["Inward Purchases"])

class PurchaseItemInput(BaseModel):
    medicineId: str
    medicineName: str
    batchNumber: str
    expiryDate: str
    manufacturingDate: Optional[str] = ""
    quantity: int
    freeQuantity: Optional[int] = 0
    purchasePrice: float
    mrp: float
    sellingPrice: float
    gstRate: Optional[float] = 12.0

class CreatePurchaseRequest(BaseModel):
    purchaseInvoiceNumber: str
    supplierId: str
    supplierName: Optional[str] = ""
    purchaseDate: Optional[str] = ""
    paidAmount: Optional[float] = 0.0
    paymentMode: Optional[str] = "CASH"
    items: List[PurchaseItemInput]

@router.get("")
def list_purchases(limit: int = 50):
    db = get_db()
    lim_val = int(limit.default if hasattr(limit, "default") else limit) if limit else 50
    purchases = db.get_purchases()
    sorted_purchases = sorted(purchases, key=lambda p: p.purchaseDate or p.createdAt, reverse=True)[:lim_val]
    return {
        "success": True,
        "count": len(sorted_purchases),
        "purchases": [purchase_to_dict(p) for p in sorted_purchases]
    }

@router.post("")
def create_purchase(req: CreatePurchaseRequest):
    if not req.purchaseInvoiceNumber.strip():
        raise HTTPException(status_code=400, detail="Supplier invoice number is required")
    if not req.items:
        raise HTTPException(status_code=400, detail="Purchase must contain at least one item")

    db = get_db()

    # Resolve supplier name if empty
    supplier_name = req.supplierName or ""
    if req.supplierId and not supplier_name:
        sup = db.get_supplier(req.supplierId)
        if sup:
            supplier_name = sup.companyName

    purchase_items: List[PurchaseItem] = []
    subtotal = 0.0
    total_tax = 0.0

    for item in req.items:
        line_subtotal = item.quantity * item.purchasePrice
        gst = item.gstRate or 12.0
        tax = (line_subtotal * gst) / 100.0
        line_total = line_subtotal + tax

        p_item = PurchaseItem(
            medicineId=item.medicineId,
            medicineName=item.medicineName,
            batchNumber=item.batchNumber.strip(),
            expiryDate=item.expiryDate.strip(),
            manufacturingDate=item.manufacturingDate or "",
            quantity=item.quantity,
            freeQuantity=item.freeQuantity or 0,
            purchasePrice=item.purchasePrice,
            mrp=item.mrp,
            sellingPrice=item.sellingPrice,
            gstRate=gst,
            totalAmount=round(line_total, 2)
        )
        purchase_items.append(p_item)
        subtotal += line_subtotal
        total_tax += tax

    grand_total = round(subtotal + total_tax, 2)
    paid = req.paidAmount if req.paidAmount is not None else grand_total
    outstanding = round(max(0.0, grand_total - paid), 2)

    purchase = Purchase(
        purchaseInvoiceNumber=req.purchaseInvoiceNumber.strip(),
        supplierId=req.supplierId,
        supplierName=supplier_name,
        purchaseDate=req.purchaseDate or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        subtotal=round(subtotal, 2),
        taxAmount=round(total_tax, 2),
        totalAmount=grand_total,
        paidAmount=paid,
        outstandingAmount=outstanding,
        paymentMode=req.paymentMode or "CASH",
        status="RECEIVED",
        items=purchase_items
    )

    saved = db.save_purchase(purchase)
    return {
        "success": True,
        "message": f"Inward purchase #{saved.purchaseInvoiceNumber} recorded successfully",
        "purchase": purchase_to_dict(saved)
    }
