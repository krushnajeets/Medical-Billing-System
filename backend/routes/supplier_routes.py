# -*- coding: utf-8 -*-
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List
from backend.database_adapter import get_db, supplier_to_dict, purchase_to_dict
from python_app.core.models import Supplier

router = APIRouter(prefix="/api/suppliers", tags=["Suppliers"])

class SupplierCreateOrUpdateRequest(BaseModel):
    companyName: str
    contactPerson: Optional[str] = ""
    phone: str
    email: Optional[str] = ""
    address: Optional[str] = ""
    gstin: Optional[str] = ""
    dlNumber: Optional[str] = ""
    paymentTerms: Optional[str] = "Net 30"
    status: Optional[str] = "ACTIVE"

class SupplierPaymentRequest(BaseModel):
    amount: float
    paymentMode: Optional[str] = "BANK_TRANSFER"
    referenceNumber: Optional[str] = ""

@router.get("")
def list_suppliers(search: str = ""):
    db = get_db()
    s_val = (search.default if hasattr(search, "default") else search) or ""
    suppliers = db.get_suppliers(search=str(s_val))
    return {
        "success": True,
        "count": len(suppliers),
        "suppliers": [supplier_to_dict(s) for s in suppliers]
    }

@router.get("/{id}")
def get_supplier_detail(id: str):
    db = get_db()
    supplier = db.get_supplier(id)
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    # Get purchases for this supplier
    all_purchases = db.get_purchases()
    sup_purchases = [
        purchase_to_dict(p) for p in all_purchases
        if p.supplierId == supplier.supplierId or p.supplierId == supplier.id
    ]

    return {
        "success": True,
        "supplier": supplier_to_dict(supplier),
        "purchases": sup_purchases
    }

@router.post("")
def create_supplier(req: SupplierCreateOrUpdateRequest):
    if not req.companyName.strip():
        raise HTTPException(status_code=400, detail="Supplier company name is required")
    if not req.phone.strip():
        raise HTTPException(status_code=400, detail="Supplier phone number is required")

    db = get_db()
    terms_days = 30
    if req.paymentTerms:
        try:
            terms_days = int(str(req.paymentTerms).replace("Net ", "").strip())
        except Exception:
            terms_days = 30

    s = Supplier(
        companyName=req.companyName.strip(),
        contactPerson=req.contactPerson or "",
        phone=req.phone.strip(),
        email=req.email or "",
        address=req.address or "",
        gstin=req.gstin or "",
        drugLicense=req.dlNumber or "",
        paymentTermsDays=terms_days,
        status=req.status or "ACTIVE"
    )
    saved = db.save_supplier(s)
    return {
        "success": True,
        "message": "Supplier registered successfully",
        "supplier": supplier_to_dict(saved)
    }

@router.put("/{id}")
def update_supplier(id: str, req: SupplierCreateOrUpdateRequest):
    db = get_db()
    supplier = db.get_supplier(id)
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    supplier.companyName = req.companyName.strip()
    supplier.contactPerson = req.contactPerson or ""
    supplier.phone = req.phone.strip()
    supplier.email = req.email or ""
    supplier.address = req.address or ""
    supplier.gstin = req.gstin or ""
    supplier.drugLicense = req.dlNumber or ""
    try:
        supplier.paymentTermsDays = int(str(req.paymentTerms).replace("Net ", "").strip())
    except Exception:
        supplier.paymentTermsDays = 30
    supplier.status = req.status or "ACTIVE"

    saved = db.save_supplier(supplier)
    return {
        "success": True,
        "message": "Supplier updated successfully",
        "supplier": supplier_to_dict(saved)
    }

@router.post("/{id}/payment")
def record_supplier_payment(id: str, req: SupplierPaymentRequest):
    if req.amount <= 0:
        raise HTTPException(status_code=400, detail="Payment amount must be greater than 0")

    db = get_db()
    supplier = db.get_supplier(id)
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    old_balance = supplier.outstandingBalance
    new_balance = max(0.0, old_balance - req.amount)
    supplier.outstandingBalance = new_balance
    db.save_supplier(supplier)

    return {
        "success": True,
        "message": f"Payment of ₹{req.amount:.2f} recorded. Remaining payable: ₹{new_balance:.2f}",
        "supplier": supplier_to_dict(supplier)
    }
