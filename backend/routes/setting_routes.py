# -*- coding: utf-8 -*-
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from backend.database_adapter import get_db, settings_to_dict
from python_app.core.models import Settings

router = APIRouter(prefix="/api/settings", tags=["Settings"])

class SettingsUpdateRequest(BaseModel):
    shopName: str
    shopAddress: Optional[str] = ""
    shopPhone: Optional[str] = ""
    shopEmail: Optional[str] = ""
    shopGstin: Optional[str] = ""
    shopDrugLicense: Optional[str] = ""
    defaultGstRate: Optional[float] = 12.0
    invoicePrefix: Optional[str] = "INV-"
    thermalPrinterWidth: Optional[str] = "80mm"
    printHeader: Optional[str] = ""
    printFooter: Optional[str] = "Thank you for visiting! Get well soon."
    autoBackupEnabled: Optional[bool] = True
    backupDirectory: Optional[str] = "backups"
    lowStockThreshold: Optional[int] = 15
    expiryAlertDays: Optional[int] = 60

@router.get("")
def get_settings():
    db = get_db()
    s = db.get_settings()
    return {
        "success": True,
        "settings": settings_to_dict(s)
    }

@router.put("")
def update_settings(req: SettingsUpdateRequest):
    db = get_db()
    s = db.get_settings()

    s.shopName = req.shopName.strip()
    s.shopAddress = req.shopAddress or ""
    s.shopPhone = req.shopPhone or ""
    s.shopEmail = req.shopEmail or ""
    s.shopGstin = req.shopGstin or ""
    s.shopDrugLicense = req.shopDrugLicense or ""
    s.defaultGstRate = req.defaultGstRate if req.defaultGstRate is not None else 12.0
    s.invoicePrefix = req.invoicePrefix or "INV-"
    s.paperSize = req.thermalPrinterWidth or "80mm"
    s.receiptFooter = req.printFooter or ""
    s.autoBackupEnabled = bool(req.autoBackupEnabled)
    s.backupDirectory = req.backupDirectory or "backups"
    s.lowStockAlertThreshold = req.lowStockThreshold or 15
    s.expiryWarningDaysTier2 = req.expiryAlertDays or 60

    saved = db.save_settings(s)
    return {
        "success": True,
        "message": "Store configuration saved successfully",
        "settings": settings_to_dict(saved)
    }
