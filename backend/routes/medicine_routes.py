# -*- coding: utf-8 -*-
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from backend.database_adapter import get_db, medicine_to_dict, batch_to_dict
from python_app.core.models import Medicine

router = APIRouter(prefix="/api/medicines", tags=["Medicines"])

class MedicineCreateOrUpdateRequest(BaseModel):
    name: str
    genericName: Optional[str] = ""
    brandName: Optional[str] = ""
    category: Optional[str] = "Tablet"
    manufacturer: Optional[str] = ""
    barcode: Optional[str] = ""
    hsnCode: Optional[str] = "3004"
    packSize: Optional[str] = "10s"
    purchasePack: Optional[str] = "1 Box"
    unit: Optional[str] = "Strip"
    volumeMl: Optional[float] = 0.0
    gstRate: Optional[float] = 12.0
    minimumStock: Optional[int] = 10
    maximumStock: Optional[int] = 500
    prescriptionRequired: Optional[bool] = False
    scheduleCategory: Optional[str] = "OTC"
    storageLocation: Optional[str] = ""
    status: Optional[str] = "ACTIVE"

@router.get("")
def list_medicines(
    search: str = "",
    category: str = ""
):
    db = get_db()
    s = (search.default if hasattr(search, "default") else search) or ""
    c = (category.default if hasattr(category, "default") else category) or ""
    meds = db.get_medicines(search=str(s), category=str(c))
    return {
        "success": True,
        "count": len(meds),
        "medicines": [medicine_to_dict(m) for m in meds]
    }

@router.get("/categories")
def get_categories():
    db = get_db()
    meds = db.get_medicines()
    categories = sorted(list(set(m.category for m in meds if m.category)))
    if not categories:
        categories = ["Tablet", "Capsule", "Syrup", "Injection", "Ointment", "Drops", "Inhaler", "Powder"]
    return {
        "success": True,
        "categories": categories
    }

@router.get("/{id}")
def get_medicine_by_id(id: str):
    db = get_db()
    med = db.get_medicine(id)
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")
    batches = db.get_batches_for_medicine(med.medicineId or med.id)
    return {
        "success": True,
        "medicine": medicine_to_dict(med),
        "batches": [batch_to_dict(b) for b in batches]
    }

@router.post("")
def create_medicine(data: MedicineCreateOrUpdateRequest):
    db = get_db()
    med = Medicine(
        name=data.name.strip(),
        genericName=data.genericName.strip() if data.genericName else "",
        brandName=data.brandName.strip() if data.brandName else "",
        category=data.category or "Tablet",
        manufacturer=data.manufacturer or "",
        barcode=data.barcode or "",
        hsnCode=data.hsnCode or "3004",
        packSize=data.packSize or "10s",
        purchasePack=data.purchasePack or "1 Box",
        unit=data.unit or "Strip",
        volumeMl=data.volumeMl or 0.0,
        gstRate=data.gstRate if data.gstRate is not None else 12.0,
        minimumStock=data.minimumStock or 10,
        maximumStock=data.maximumStock or 500,
        prescriptionRequired=bool(data.prescriptionRequired),
        scheduleCategory=data.scheduleCategory or "OTC",
        storageLocation=data.storageLocation or "",
        status=data.status or "ACTIVE"
    )
    saved = db.save_medicine(med)
    return {
        "success": True,
        "message": "Medicine created successfully",
        "medicine": medicine_to_dict(saved)
    }

@router.put("/{id}")
def update_medicine(id: str, data: MedicineCreateOrUpdateRequest):
    db = get_db()
    med = db.get_medicine(id)
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")

    med.name = data.name.strip()
    med.genericName = data.genericName.strip() if data.genericName else ""
    med.brandName = data.brandName.strip() if data.brandName else ""
    med.category = data.category or "Tablet"
    med.manufacturer = data.manufacturer or ""
    med.barcode = data.barcode or ""
    med.hsnCode = data.hsnCode or "3004"
    med.packSize = data.packSize or "10s"
    med.purchasePack = data.purchasePack or "1 Box"
    med.unit = data.unit or "Strip"
    med.volumeMl = data.volumeMl or 0.0
    med.gstRate = data.gstRate if data.gstRate is not None else 12.0
    med.minimumStock = data.minimumStock or 10
    med.maximumStock = data.maximumStock or 500
    med.prescriptionRequired = bool(data.prescriptionRequired)
    med.scheduleCategory = data.scheduleCategory or "OTC"
    med.storageLocation = data.storageLocation or ""
    med.status = data.status or "ACTIVE"

    saved = db.save_medicine(med)
    return {
        "success": True,
        "message": "Medicine updated successfully",
        "medicine": medicine_to_dict(saved)
    }

@router.delete("/{id}")
def delete_medicine(id: str):
    db = get_db()
    deleted = db.delete_medicine(id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Medicine not found or cannot be deleted")
    return {
        "success": True,
        "message": "Medicine deleted successfully"
    }
