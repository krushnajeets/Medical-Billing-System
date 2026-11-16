# -*- coding: utf-8 -*-
from typing import Dict, Any, List, Optional
from python_app.core.database import JSONDatabase
from python_app.core.models import (
    Medicine, MedicineBatch, Sale, SaleItem, Customer, Supplier,
    Doctor, Purchase, Settings, User, parse_money
)

def get_db() -> JSONDatabase:
    return JSONDatabase()

def medicine_to_dict(med: Medicine) -> Dict[str, Any]:
    return {
        "id": med.id or med.medicineId,
        "medicineId": med.medicineId,
        "name": med.name,
        "genericName": med.genericName,
        "brandName": med.brandName,
        "category": med.category,
        "manufacturer": med.manufacturer,
        "barcode": med.barcode,
        "hsnCode": med.hsnCode,
        "packSize": med.packSize,
        "purchasePack": med.purchasePack,
        "unit": med.unit,
        "volumeMl": float(med.volumeMl),
        "gstRate": float(med.gstRate),
        "minimumStock": int(med.minimumStock),
        "maximumStock": int(med.maximumStock),
        "prescriptionRequired": bool(med.prescriptionRequired),
        "scheduleCategory": med.scheduleCategory,
        "storageLocation": med.storageLocation,
        "status": med.status,
        "totalStock": int(med.totalStock),
        "createdAt": med.createdAt,
        "updatedAt": med.updatedAt
    }

def batch_to_dict(b: MedicineBatch) -> Dict[str, Any]:
    return {
        "id": b.id,
        "medicineId": b.medicineId,
        "batchNumber": b.batchNumber,
        "barcode": b.barcode,
        "expiryDate": b.expiryDate,
        "manufacturingDate": b.manufacturingDate,
        "purchasePrice": float(b.purchasePrice),
        "mrp": float(b.mrp),
        "sellingPrice": float(b.sellingPrice),
        "quantity": int(b.quantity),
        "initialQuantity": int(b.initialQuantity),
        "supplierId": b.supplierId,
        "purchaseInvoiceNumber": b.purchaseInvoiceNumber,
        "status": b.status,
        "isExpired": b.is_expired,
        "daysUntilExpiry": b.days_until_expiry(),
        "createdAt": b.createdAt,
        "updatedAt": b.updatedAt
    }

def sale_item_to_dict(item: SaleItem) -> Dict[str, Any]:
    return {
        "medicineId": item.medicineId,
        "medicineName": item.medicineName,
        "genericName": item.genericName,
        "batchNumber": item.batchNumber,
        "batchId": item.batchId,
        "expiryDate": item.expiryDate,
        "quantity": int(item.quantity),
        "unitPrice": float(item.unitPrice),
        "mrp": float(item.mrp),
        "discountPercent": float(item.discountPercent),
        "discountAmount": float(item.discountAmount),
        "gstRate": float(item.gstRate),
        "cgstAmount": float(item.cgstAmount),
        "sgstAmount": float(item.sgstAmount),
        "igstAmount": float(item.igstAmount),
        "totalAmount": float(item.totalAmount),
        "packSize": item.packSize,
        "unit": item.unit,
        "volumeMl": float(item.volumeMl),
        "scheduleCategory": item.scheduleCategory,
        "isH1": bool(item.isH1),
        "isNRx": bool(item.isNRx)
    }

def sale_to_dict(s: Sale) -> Dict[str, Any]:
    return {
        "id": s.id,
        "invoiceNumber": s.invoiceNumber,
        "saleDate": s.saleDate,
        "customerId": s.customerId,
        "customerName": s.customerName,
        "customerPhone": s.customerPhone,
        "doctorName": s.doctorName,
        "doctorRegNo": s.doctorRegNo,
        "patientAddress": s.patientAddress,
        "patientPhone": s.patientPhone,
        "isCounterCustomer": bool(s.isCounterCustomer),
        "hasH1Drugs": bool(s.hasH1Drugs),
        "hasNRxDrugs": bool(s.hasNRxDrugs),
        "revertReason": s.revertReason,
        "revertedAt": s.revertedAt,
        "paymentMode": s.paymentMode,
        "subtotal": float(s.subtotal),
        "itemDiscountTotal": float(s.itemDiscountTotal),
        "billDiscountPercent": float(s.billDiscountPercent),
        "billDiscountAmount": float(s.billDiscountAmount),
        "totalDiscount": float(s.totalDiscount),
        "taxableAmount": float(s.taxableAmount),
        "cgstAmount": float(s.cgstAmount),
        "sgstAmount": float(s.sgstAmount),
        "igstAmount": float(s.igstAmount),
        "totalTax": float(s.totalTax),
        "roundOff": float(s.roundOff),
        "grandTotal": float(s.grandTotal),
        "paidAmount": float(s.paidAmount),
        "changeReturned": float(s.changeReturned),
        "cashierId": s.cashierId,
        "cashierName": s.cashierName,
        "notes": s.notes,
        "status": s.status,
        "items": [sale_item_to_dict(i) for i in s.items],
        "createdAt": s.createdAt,
        "updatedAt": s.updatedAt
    }

def customer_to_dict(c: Customer) -> Dict[str, Any]:
    return {
        "id": getattr(c, "id", "") or getattr(c, "customerId", ""),
        "customerId": getattr(c, "customerId", ""),
        "name": getattr(c, "name", ""),
        "mobile": getattr(c, "mobile", ""),
        "phone": getattr(c, "mobile", "") or getattr(c, "phone", ""),
        "email": getattr(c, "email", ""),
        "address": getattr(c, "address", ""),
        "city": getattr(c, "city", getattr(c, "address", "")),
        "doctorName": getattr(c, "doctorName", ""),
        "notes": getattr(c, "notes", ""),
        "gstin": getattr(c, "gstin", ""),
        "drugLicenseNumber": getattr(c, "drugLicenseNumber", ""),
        "creditLimit": float(getattr(c, "creditLimit", 5000.0) or 0.0),
        "outstandingBalance": float(getattr(c, "outstandingBalance", 0.0) or 0.0),
        "currentCredit": float(getattr(c, "outstandingBalance", 0.0) or 0.0),
        "totalPurchases": float(getattr(c, "totalPurchases", 0.0) or 0.0),
        "status": getattr(c, "status", "ACTIVE"),
        "createdAt": getattr(c, "createdAt", ""),
        "updatedAt": getattr(c, "updatedAt", "")
    }

def supplier_to_dict(s: Supplier) -> Dict[str, Any]:
    return {
        "id": getattr(s, "id", "") or getattr(s, "supplierId", ""),
        "supplierId": getattr(s, "supplierId", ""),
        "companyName": getattr(s, "companyName", ""),
        "contactPerson": getattr(s, "contactPerson", ""),
        "phone": getattr(s, "phone", ""),
        "email": getattr(s, "email", ""),
        "address": getattr(s, "address", ""),
        "gstin": getattr(s, "gstin", ""),
        "dlNumber": getattr(s, "drugLicense", getattr(s, "dlNumber", "")),
        "drugLicense": getattr(s, "drugLicense", getattr(s, "dlNumber", "")),
        "paymentTerms": str(getattr(s, "paymentTermsDays", getattr(s, "paymentTerms", "Net 30"))),
        "outstandingBalance": float(getattr(s, "outstandingBalance", 0.0) or 0.0),
        "status": getattr(s, "status", "ACTIVE"),
        "createdAt": getattr(s, "createdAt", ""),
        "updatedAt": getattr(s, "updatedAt", "")
    }

def doctor_to_dict(d: Doctor, db: Optional[JSONDatabase] = None) -> Dict[str, Any]:
    doc_id = getattr(d, "id", "") or getattr(d, "doctorId", "")
    p_id = getattr(d, "doctorId", "") or doc_id

    # Try to fetch fee if database is accessible
    general_fee = 500.0
    follow_up_fee = 300.0
    emergency_fee = 1000.0
    video_fee = 600.0
    if db is None:
        try:
            db = get_db()
        except:
            db = None
    if db:
        for f in db._data.get('tables', {}).get('doctor_fees', []):
            if f.get('doctor_id') in (p_id, doc_id):
                general_fee = float(f.get('generalFee') or 500.0)
                follow_up_fee = float(f.get('followUpFee') or 300.0)
                emergency_fee = float(f.get('emergencyFee') or 1000.0)
                video_fee = float(f.get('videoFee') or 600.0)
                break

    return {
        "id": doc_id,
        "doctorId": getattr(d, "doctorId", ""),
        "firstName": getattr(d, "firstName", ""),
        "middleName": getattr(d, "middleName", ""),
        "lastName": getattr(d, "lastName", ""),
        "name": getattr(d, "name", ""),
        "gender": getattr(d, "gender", "Male"),
        "dob": getattr(d, "dob", ""),
        "bloodGroup": getattr(d, "bloodGroup", ""),
        "photoUrl": getattr(d, "photoUrl", ""),
        "specialization": getattr(d, "specialization", "General Physician"),
        "subSpecialization": getattr(d, "subSpecialization", ""),
        "qualification": getattr(d, "qualification", "MBBS"),
        "experienceYears": int(getattr(d, "experienceYears", 0) or 0),
        "previousHospital": getattr(d, "previousHospital", ""),
        "designation": getattr(d, "designation", "Consultant"),
        "biography": getattr(d, "biography", ""),
        "clinicHospitalName": getattr(d, "clinicHospitalName", getattr(d, "clinicName", "")),
        "clinicName": getattr(d, "clinicName", getattr(d, "clinicHospitalName", "")),
        "department": getattr(d, "department", "General Medicine"),
        "branch": getattr(d, "branch", "Main Branch"),
        "roomNumber": getattr(d, "roomNumber", ""),
        "employmentType": getattr(d, "employmentType", "Full-time"),
        "joiningDate": getattr(d, "joiningDate", ""),
        "availabilityStatus": getattr(d, "availabilityStatus", "Available"),
        "mobile": getattr(d, "mobile", getattr(d, "phone", "")),
        "phone": getattr(d, "phone", getattr(d, "mobile", "")),
        "alternateMobile": getattr(d, "alternateMobile", ""),
        "email": getattr(d, "email", ""),
        "registrationNumber": getattr(d, "registrationNumber", ""),
        "medicalCouncil": getattr(d, "medicalCouncil", ""),
        "registrationState": getattr(d, "registrationState", ""),
        "address": getattr(d, "addressLine1", getattr(d, "clinicAddress", "")),
        "addressLine1": getattr(d, "addressLine1", getattr(d, "clinicAddress", "")),
        "addressLine2": getattr(d, "addressLine2", ""),
        "city": getattr(d, "city", ""),
        "district": getattr(d, "district", ""),
        "state": getattr(d, "state", ""),
        "pincode": getattr(d, "pincode", ""),
        "country": getattr(d, "country", "India"),
        "generalFee": general_fee,
        "followUpFee": follow_up_fee,
        "emergencyFee": emergency_fee,
        "videoFee": video_fee,
        "notes": getattr(d, "notes", ""),
        "status": getattr(d, "status", "ACTIVE"),
        "createdAt": getattr(d, "createdAt", ""),
        "updatedAt": getattr(d, "updatedAt", "")
    }

def purchase_to_dict(p: Purchase) -> Dict[str, Any]:
    return {
        "id": getattr(p, "id", "") or getattr(p, "purchaseInvoiceNumber", ""),
        "purchaseInvoiceNumber": getattr(p, "purchaseInvoiceNumber", ""),
        "purchaseDate": getattr(p, "purchaseDate", ""),
        "supplierId": getattr(p, "supplierId", ""),
        "supplierName": getattr(p, "supplierName", ""),
        "subtotal": float(getattr(p, "subtotal", 0.0) or 0.0),
        "taxAmount": float(getattr(p, "taxAmount", 0.0) or 0.0),
        "discountAmount": float(getattr(p, "discountAmount", 0.0) or 0.0),
        "totalAmount": float(getattr(p, "totalAmount", 0.0) or 0.0),
        "paidAmount": float(getattr(p, "paidAmount", 0.0) or 0.0),
        "outstandingAmount": float(getattr(p, "outstandingAmount", 0.0) or 0.0),
        "paymentMode": getattr(p, "paymentMode", "CASH"),
        "status": getattr(p, "status", "RECEIVED"),
        "items": [
            {
                "medicineId": getattr(item, "medicineId", ""),
                "medicineName": getattr(item, "medicineName", ""),
                "batchNumber": getattr(item, "batchNumber", ""),
                "expiryDate": getattr(item, "expiryDate", ""),
                "manufacturingDate": getattr(item, "manufacturingDate", ""),
                "quantity": int(getattr(item, "quantity", 0) or 0),
                "freeQuantity": int(getattr(item, "freeQuantity", 0) or 0),
                "purchasePrice": float(getattr(item, "purchasePrice", 0.0) or 0.0),
                "mrp": float(getattr(item, "mrp", 0.0) or 0.0),
                "sellingPrice": float(getattr(item, "sellingPrice", 0.0) or 0.0),
                "gstRate": float(getattr(item, "gstRate", 12.0) or 0.0),
                "totalAmount": float(getattr(item, "totalAmount", 0.0) or 0.0)
            }
            for item in getattr(p, "items", [])
        ],
        "createdAt": getattr(p, "createdAt", ""),
        "updatedAt": getattr(p, "updatedAt", "")
    }

def settings_to_dict(s: Settings) -> Dict[str, Any]:
    return {
        "id": getattr(s, "id", "SET000001"),
        "shopName": getattr(s, "shopName", "Aarogyam Pharmacy"),
        "shopAddress": getattr(s, "shopAddress", ""),
        "shopPhone": getattr(s, "shopPhone", ""),
        "shopEmail": getattr(s, "shopEmail", ""),
        "shopGstin": getattr(s, "shopGstin", ""),
        "shopDrugLicense": getattr(s, "shopDrugLicense", ""),
        "defaultGstRate": float(getattr(s, "defaultGstRate", 12.0)),
        "invoicePrefix": getattr(s, "invoicePrefix", "INV-"),
        "thermalPrinterWidth": getattr(s, "paperSize", "80mm"),
        "printHeader": getattr(s, "shopName", ""),
        "printFooter": getattr(s, "receiptFooter", "Thank you for visiting! Get well soon."),
        "autoBackupEnabled": bool(getattr(s, "autoBackupEnabled", True)),
        "backupDirectory": getattr(s, "backupDirectory", "backups"),
        "lowStockThreshold": int(getattr(s, "lowStockAlertThreshold", 15)),
        "expiryAlertDays": int(getattr(s, "expiryWarningDaysTier2", 60)),
        "currencySymbol": "₹"
    }

def user_to_dict(u: User) -> Dict[str, Any]:
    return {
        "id": u.id,
        "username": u.username,
        "fullName": u.fullName,
        "role": u.role,
        "phone": u.phone,
        "email": u.email,
        "isActive": bool(u.isActive),
        "createdAt": u.createdAt,
        "updatedAt": u.updatedAt
    }
