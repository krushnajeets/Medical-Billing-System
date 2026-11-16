# -*- coding: utf-8 -*-
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List
from backend.database_adapter import get_db, customer_to_dict, sale_to_dict
from python_app.core.models import Customer, parse_money

router = APIRouter(prefix="/api/customers", tags=["Customers"])

class CustomerCreateOrUpdateRequest(BaseModel):
    name: str
    mobile: Optional[str] = ""
    phone: Optional[str] = ""
    email: Optional[str] = ""
    address: Optional[str] = ""
    city: Optional[str] = ""
    doctorName: Optional[str] = ""
    notes: Optional[str] = ""
    gstin: Optional[str] = ""
    drugLicenseNumber: Optional[str] = ""
    creditLimit: Optional[float] = 5000.0
    status: Optional[str] = "ACTIVE"

class CustomerPaymentRequest(BaseModel):
    amount: float
    paymentMode: Optional[str] = "CASH"
    referenceNumber: Optional[str] = ""
    notes: Optional[str] = ""

@router.get("")
def list_customers(search: str = ""):
    db = get_db()
    s_val = (search.default if hasattr(search, "default") else search) or ""
    customers = db.get_customers(search=str(s_val))
    return {
        "success": True,
        "count": len(customers),
        "customers": [customer_to_dict(c) for c in customers]
    }

@router.get("/{id}")
def get_customer_detail(id: str):
    db = get_db()
    customer = db.get_customer(id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # Get customer sales history
    all_sales = db.get_sales()
    cust_sales = [
        sale_to_dict(s) for s in all_sales
        if s.customerId == customer.customerId or s.customerId == customer.id or s.customerPhone == customer.mobile
    ]
    cust_sales.sort(key=lambda s: s["saleDate"] or s["createdAt"], reverse=True)

    return {
        "success": True,
        "customer": customer_to_dict(customer),
        "salesHistory": cust_sales
    }

@router.post("")
def create_customer(req: CustomerCreateOrUpdateRequest):
    if not req.name.strip():
        raise HTTPException(status_code=400, detail="Customer name is required")
    mob = (req.mobile or req.phone or "").strip()

    db = get_db()
    c = Customer(
        name=req.name.strip(),
        mobile=mob,
        email=req.email or "",
        address=req.address or req.city or "",
        doctorName=req.doctorName or "",
        notes=req.notes or "",
        gstin=req.gstin or "",
        creditLimit=req.creditLimit or 5000.0,
        status=req.status or "ACTIVE"
    )
    saved = db.save_customer(c)
    return {
        "success": True,
        "message": "Customer registered successfully",
        "customer": customer_to_dict(saved)
    }

@router.put("/{id}")
def update_customer(id: str, req: CustomerCreateOrUpdateRequest):
    db = get_db()
    customer = db.get_customer(id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    mob = (req.mobile or req.phone or "").strip()
    customer.name = req.name.strip()
    if mob:
        customer.mobile = mob
    customer.email = req.email or ""
    customer.address = req.address or req.city or customer.address
    if req.doctorName:
        customer.doctorName = req.doctorName
    if req.notes is not None:
        customer.notes = req.notes
    customer.city = req.city or ""
    customer.gstin = req.gstin or ""
    customer.drugLicenseNumber = req.drugLicenseNumber or ""
    customer.creditLimit = req.creditLimit or 5000.0
    customer.status = req.status or "ACTIVE"

    saved = db.save_customer(customer)
    return {
        "success": True,
        "message": "Customer updated successfully",
        "customer": customer_to_dict(saved)
    }

@router.delete("/{id}")
def delete_customer(id: str):
    db = get_db()
    deleted = db.delete_customer(id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Customer not found or cannot be deleted")
    return {
        "success": True,
        "message": "Customer deleted successfully"
    }

@router.post("/{id}/payment")
def record_customer_payment(id: str, req: CustomerPaymentRequest):
    if req.amount <= 0:
        raise HTTPException(status_code=400, detail="Payment amount must be greater than 0")

    db = get_db()
    customer = db.get_customer(id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    old_balance = customer.outstandingBalance
    new_balance = max(0.0, old_balance - req.amount)
    customer.outstandingBalance = new_balance
    db.save_customer(customer)

    return {
        "success": True,
        "message": f"Payment of ₹{req.amount:.2f} recorded. Remaining balance: ₹{new_balance:.2f}",
        "customer": customer_to_dict(customer)
    }
