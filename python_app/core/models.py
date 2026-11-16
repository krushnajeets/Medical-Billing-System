# Auto-generated models for Aarogyam Medical Billing
from dataclasses import dataclass, field
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone

def parse_money(val: Any) -> float:
    if val is None:
        return 0.0
    val_str = str(val).strip()
    if not val_str:
        return 0.0
    try:
        if '.' in val_str:
            return float(val_str)
        return float(val_str) / 100.0
    except ValueError:
        return 0.0

def to_minor_units(val: float) -> str:
    return str(int(round(val * 100.0)))

@dataclass
class Medicine:
    id: str = ''
    medicineId: str = ''
    name: str = ''
    genericName: str = ''
    brandName: str = ''
    category: str = 'Tablet'
    manufacturer: str = ''
    barcode: str = ''
    hsnCode: str = '3004'
    packSize: str = '10s'
    purchasePack: str = '1 Box'
    unit: str = 'Strip'
    volumeMl: float = 0.0
    gstRate: float = 12.0
    minimumStock: int = 10
    maximumStock: int = 500
    prescriptionRequired: bool = False
    scheduleCategory: str = 'OTC'
    storageLocation: str = ''
    status: str = 'ACTIVE'
    createdAt: str = ''
    updatedAt: str = ''
    totalStock: int = 0

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'Medicine':
        return cls(
            id=data.get('_id') or data.get('id') or '',
            medicineId=data.get('medicineId') or data.get('id') or '',
            name=data.get('name') or '',
            genericName=data.get('genericName') or '',
            brandName=data.get('brandName') or '',
            category=data.get('category') or 'Tablet',
            manufacturer=data.get('manufacturer') or '',
            barcode=data.get('barcode') or '',
            hsnCode=data.get('hsnCode') or '3004',
            packSize=data.get('packSize') or '10s',
            purchasePack=data.get('purchasePack') or '1 Box',
            unit=data.get('unit') or 'Strip',
            volumeMl=float(data.get('volumeMl') or 0.0),
            gstRate=float(data.get('gstRate') or 12.0),
            minimumStock=int(data.get('minimumStock') or 10),
            maximumStock=int(data.get('maximumStock') or 500),
            prescriptionRequired=str(data.get('prescriptionRequired')).lower() in ['true', '1'],
            scheduleCategory=data.get('scheduleCategory') or 'OTC',
            storageLocation=data.get('storageLocation') or '',
            status=data.get('status') or 'ACTIVE',
            createdAt=data.get('createdAt') or '',
            updatedAt=data.get('updatedAt') or '',
            totalStock=int(data.get('totalStock') or 0)
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            '_id': self.id or self.medicineId,
            'medicineId': self.medicineId,
            'name': self.name,
            'genericName': self.genericName,
            'brandName': self.brandName,
            'category': self.category,
            'manufacturer': self.manufacturer,
            'barcode': self.barcode,
            'hsnCode': self.hsnCode,
            'packSize': self.packSize,
            'purchasePack': self.purchasePack,
            'unit': self.unit,
            'volumeMl': f'{self.volumeMl:.1f}',
            'gstRate': f'{self.gstRate:.2f}',
            'minimumStock': str(self.minimumStock),
            'maximumStock': str(self.maximumStock),
            'prescriptionRequired': 'true' if self.prescriptionRequired else 'false',
            'scheduleCategory': self.scheduleCategory,
            'storageLocation': self.storageLocation,
            'status': self.status,
            'createdAt': self.createdAt,
            'updatedAt': self.updatedAt
        }

@dataclass
class MedicineBatch:
    id: str = ''
    medicineId: str = ''
    batchNumber: str = ''
    barcode: str = ''
    expiryDate: str = ''
    manufacturingDate: str = ''
    purchasePrice: float = 0.0
    mrp: float = 0.0
    sellingPrice: float = 0.0
    quantity: int = 0
    initialQuantity: int = 0
    supplierId: str = ''
    purchaseInvoiceNumber: str = ''
    status: str = 'ACTIVE'
    createdAt: str = ''
    updatedAt: str = ''

    @property
    def is_expired(self) -> bool:
        if not self.expiryDate:
            return False
        try:
            exp_date_str = self.expiryDate.split('T')[0]
            exp = datetime.strptime(exp_date_str, '%Y-%m-%d')
            return exp < datetime.now()
        except Exception:
            return False

    def days_until_expiry(self) -> int:
        if not self.expiryDate:
            return 9999
        try:
            exp_date_str = self.expiryDate.split('T')[0]
            exp = datetime.strptime(exp_date_str, '%Y-%m-%d')
            return (exp - datetime.now()).days
        except Exception:
            return 9999

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'MedicineBatch':
        return cls(
            id=data.get('_id') or data.get('id') or '',
            medicineId=data.get('medicineId') or '',
            batchNumber=data.get('batchNumber') or '',
            barcode=data.get('barcode') or '',
            expiryDate=data.get('expiryDate') or '',
            manufacturingDate=data.get('manufacturingDate') or '',
            purchasePrice=parse_money(data.get('purchasePrice')),
            mrp=parse_money(data.get('mrp')),
            sellingPrice=parse_money(data.get('sellingPrice')),
            quantity=int(data.get('quantity') or 0),
            initialQuantity=int(data.get('initialQuantity') or 0),
            supplierId=data.get('supplierId') or '',
            purchaseInvoiceNumber=data.get('purchaseInvoiceNumber') or '',
            status=data.get('status') or 'ACTIVE',
            createdAt=data.get('createdAt') or '',
            updatedAt=data.get('updatedAt') or ''
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            '_id': self.id,
            'medicineId': self.medicineId,
            'batchNumber': self.batchNumber,
            'barcode': self.barcode,
            'expiryDate': self.expiryDate,
            'manufacturingDate': self.manufacturingDate,
            'purchasePrice': to_minor_units(self.purchasePrice),
            'mrp': to_minor_units(self.mrp),
            'sellingPrice': to_minor_units(self.sellingPrice),
            'quantity': str(self.quantity),
            'initialQuantity': str(self.initialQuantity),
            'supplierId': self.supplierId,
            'purchaseInvoiceNumber': self.purchaseInvoiceNumber,
            'status': self.status,
            'createdAt': self.createdAt,
            'updatedAt': self.updatedAt
        }

@dataclass
class SaleItem:
    medicineId: str = ''
    medicineName: str = ''
    genericName: str = ''
    batchNumber: str = ''
    batchId: str = ''
    expiryDate: str = ''
    quantity: int = 1
    unitPrice: float = 0.0
    mrp: float = 0.0
    discountPercent: float = 0.0
    discountAmount: float = 0.0
    gstRate: float = 12.0
    cgstAmount: float = 0.0
    sgstAmount: float = 0.0
    igstAmount: float = 0.0
    totalAmount: float = 0.0
    packSize: str = '10s'
    unit: str = 'Strip'
    volumeMl: float = 0.0
    scheduleCategory: str = 'OTC'
    isH1: bool = False
    isNRx: bool = False

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'SaleItem':
        sched = data.get('scheduleCategory') or 'OTC'
        is_h1 = data.get('isH1') is True or str(data.get('isH1')).lower() in ['true', '1'] or 'h1' in sched.lower()
        is_nrx = data.get('isNRx') is True or str(data.get('isNRx')).lower() in ['true', '1'] or 'nrx' in sched.lower()
        return cls(
            medicineId=data.get('medicineId') or '',
            medicineName=data.get('medicineName') or '',
            genericName=data.get('genericName') or '',
            batchNumber=data.get('batchNumber') or '',
            batchId=data.get('batchId') or '',
            expiryDate=data.get('expiryDate') or '',
            quantity=int(data.get('quantity') or 1),
            unitPrice=parse_money(data.get('unitPrice') or data.get('sellingPrice')),
            mrp=parse_money(data.get('mrp')),
            discountPercent=float(data.get('discountPercent') or 0.0),
            discountAmount=parse_money(data.get('discountAmount')),
            gstRate=float(data.get('gstRate') or 12.0),
            cgstAmount=parse_money(data.get('cgstAmount')),
            sgstAmount=parse_money(data.get('sgstAmount')),
            igstAmount=parse_money(data.get('igstAmount')),
            totalAmount=parse_money(data.get('totalAmount')),
            packSize=data.get('packSize') or '10s',
            unit=data.get('unit') or 'Strip',
            volumeMl=float(data.get('volumeMl') or 0.0),
            scheduleCategory=sched,
            isH1=is_h1,
            isNRx=is_nrx
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            'medicineId': self.medicineId,
            'medicineName': self.medicineName,
            'genericName': self.genericName,
            'batchNumber': self.batchNumber,
            'batchId': self.batchId,
            'expiryDate': self.expiryDate,
            'quantity': self.quantity,
            'unitPrice': self.unitPrice,
            'mrp': self.mrp,
            'discountPercent': self.discountPercent,
            'discountAmount': self.discountAmount,
            'gstRate': self.gstRate,
            'cgstAmount': self.cgstAmount,
            'sgstAmount': self.sgstAmount,
            'igstAmount': self.igstAmount,
            'totalAmount': self.totalAmount,
            'packSize': self.packSize,
            'unit': self.unit,
            'volumeMl': f'{self.volumeMl:.1f}',
            'scheduleCategory': self.scheduleCategory,
            'isH1': self.isH1,
            'isNRx': self.isNRx
        }

@dataclass
class Sale:
    id: str = ''
    invoiceNumber: str = ''
    saleDate: str = ''
    customerId: str = ''
    customerName: str = 'Walk-in Customer'
    customerPhone: str = ''
    doctorName: str = ''
    doctorRegNo: str = ''
    patientAddress: str = ''
    patientPhone: str = ''
    isCounterCustomer: bool = True
    hasH1Drugs: bool = False
    hasNRxDrugs: bool = False
    revertReason: str = ''
    revertedAt: str = ''
    paymentMode: str = 'CASH'
    subtotal: float = 0.0
    itemDiscountTotal: float = 0.0
    billDiscountPercent: float = 0.0
    billDiscountAmount: float = 0.0
    totalDiscount: float = 0.0
    taxableAmount: float = 0.0
    cgstAmount: float = 0.0
    sgstAmount: float = 0.0
    igstAmount: float = 0.0
    totalTax: float = 0.0
    roundOff: float = 0.0
    grandTotal: float = 0.0
    paidAmount: float = 0.0
    changeReturned: float = 0.0
    cashierId: str = 'admin'
    cashierName: str = 'Admin'
    notes: str = ''
    status: str = 'COMPLETED'
    items: List[SaleItem] = field(default_factory=list)
    createdAt: str = ''
    updatedAt: str = ''

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'Sale':
        items_raw = data.get('items')
        items = []
        if isinstance(items_raw, list):
            items = [SaleItem.from_dict(i) for i in items_raw]
        elif 'itemsSerialized' in data and data['itemsSerialized']:
            for row in data['itemsSerialized'].split('||'):
                parts = row.split('^')
                if len(parts) >= 11:
                    try:
                        items.append(SaleItem(
                            medicineId=parts[0],
                            medicineName=parts[1],
                            genericName=parts[2],
                            batchNumber=parts[3],
                            batchId=parts[4],
                            expiryDate=parts[5],
                            quantity=int(parts[8]),
                            mrp=parse_money(parts[9]),
                            unitPrice=parse_money(parts[10]),
                            totalAmount=parse_money(parts[18]) if len(parts) > 18 else (int(parts[8]) * parse_money(parts[10]))
                        ))
                    except Exception:
                        pass

        has_h1 = data.get('hasH1Drugs') is True or any(i.isH1 for i in items)
        has_nrx = data.get('hasNRxDrugs') is True or any(i.isNRx for i in items)

        return cls(
            id=data.get('_id') or data.get('id') or '',
            invoiceNumber=data.get('invoiceNumber') or '',
            saleDate=data.get('saleDate') or '',
            customerId=data.get('customerId') or '',
            customerName=data.get('customerName') or data.get('patientName') or 'Walk-in Customer',
            customerPhone=data.get('customerPhone') or data.get('patientPhone') or '',
            doctorName=data.get('doctorName') or '',
            doctorRegNo=data.get('doctorRegNo') or '',
            patientAddress=data.get('patientAddress') or '',
            patientPhone=data.get('patientPhone') or data.get('customerPhone') or '',
            isCounterCustomer=data.get('isCounterCustomer', True) if isinstance(data.get('isCounterCustomer'), bool) else str(data.get('isCounterCustomer', 'true')).lower() in ['true', '1'],
            hasH1Drugs=has_h1,
            hasNRxDrugs=has_nrx,
            revertReason=data.get('revertReason') or '',
            revertedAt=data.get('revertedAt') or '',
            paymentMode=data.get('paymentMode') or 'CASH',
            subtotal=parse_money(data.get('subtotal')),
            itemDiscountTotal=parse_money(data.get('itemDiscountTotal')),
            billDiscountPercent=float(data.get('billDiscountPercent') or 0.0),
            billDiscountAmount=parse_money(data.get('billDiscountAmount')),
            totalDiscount=parse_money(data.get('totalDiscount')),
            taxableAmount=parse_money(data.get('taxableAmount')),
            cgstAmount=parse_money(data.get('cgstAmount')),
            sgstAmount=parse_money(data.get('sgstAmount')),
            igstAmount=parse_money(data.get('igstAmount')),
            totalTax=parse_money(data.get('totalTax') or data.get('taxAmount')),
            roundOff=parse_money(data.get('roundOff')),
            grandTotal=parse_money(data.get('grandTotal')),
            paidAmount=parse_money(data.get('paidAmount')),
            changeReturned=parse_money(data.get('changeReturned')),
            cashierId=data.get('cashierId') or 'admin',
            cashierName=data.get('cashierName') or 'Admin',
            notes=data.get('notes') or '',
            status=data.get('status') or 'COMPLETED',
            items=items,
            createdAt=data.get('createdAt') or '',
            updatedAt=data.get('updatedAt') or ''
        )

    def to_dict(self) -> Dict[str, Any]:
        serialized_items = []
        for i in self.items:
            serialized_items.append(
                f'{i.medicineId}^{i.medicineName}^{i.genericName}^{i.batchNumber}^{i.batchId}^{i.expiryDate}^^^'
                f'{i.quantity}^{to_minor_units(i.mrp)}^{to_minor_units(i.unitPrice)}^{i.discountPercent}^{to_minor_units(i.discountAmount)}^'
                f'{i.gstRate}^{to_minor_units(i.cgstAmount)}^{to_minor_units(i.sgstAmount)}^{to_minor_units(i.igstAmount)}^{to_minor_units(i.totalAmount)}'
            )

        has_h1 = self.hasH1Drugs or any(i.isH1 for i in self.items)
        has_nrx = self.hasNRxDrugs or any(i.isNRx for i in self.items)

        return {
            '_id': self.id,
            'invoiceNumber': self.invoiceNumber,
            'saleDate': self.saleDate,
            'customerId': self.customerId,
            'customerName': self.customerName,
            'customerPhone': self.customerPhone,
            'patientName': self.customerName,
            'patientAddress': self.patientAddress,
            'patientPhone': self.patientPhone or self.customerPhone,
            'doctorName': self.doctorName,
            'doctorRegNo': self.doctorRegNo,
            'isCounterCustomer': self.isCounterCustomer,
            'hasH1Drugs': has_h1,
            'hasNRxDrugs': has_nrx,
            'revertReason': self.revertReason,
            'revertedAt': self.revertedAt,
            'paymentMode': self.paymentMode,
            'subtotal': to_minor_units(self.subtotal),
            'itemDiscountTotal': to_minor_units(self.itemDiscountTotal),
            'billDiscountPercent': f'{self.billDiscountPercent:.6f}',
            'billDiscountAmount': to_minor_units(self.billDiscountAmount),
            'totalDiscount': to_minor_units(self.totalDiscount),
            'taxableAmount': to_minor_units(self.taxableAmount),
            'cgstAmount': to_minor_units(self.cgstAmount),
            'sgstAmount': to_minor_units(self.sgstAmount),
            'igstAmount': to_minor_units(self.igstAmount),
            'totalTax': to_minor_units(self.totalTax),
            'roundOff': to_minor_units(self.roundOff),
            'grandTotal': to_minor_units(self.grandTotal),
            'paidAmount': to_minor_units(self.paidAmount),
            'changeReturned': to_minor_units(self.changeReturned),
            'cashierId': self.cashierId,
            'cashierName': self.cashierName,
            'itemsSerialized': '||'.join(serialized_items),
            'items': [i.to_dict() for i in self.items],
            'notes': self.notes,
            'status': self.status,
            'createdAt': self.createdAt,
            'updatedAt': self.updatedAt
        }

@dataclass
class Customer:
    id: str = ''
    customerId: str = ''
    name: str = ''
    mobile: str = ''
    email: str = ''
    address: str = ''
    doctorName: str = ''
    gstin: str = ''
    dateOfBirth: str = ''
    creditLimit: float = 5000.0
    outstandingBalance: float = 0.0
    totalPurchases: float = 0.0
    notes: str = ''
    status: str = 'ACTIVE'
    createdAt: str = ''
    updatedAt: str = ''

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'Customer':
        return cls(
            id=data.get('_id') or data.get('id') or '',
            customerId=data.get('customerId') or '',
            name=data.get('name') or 'Unnamed Customer',
            mobile=data.get('mobile') or '',
            email=data.get('email') or '',
            address=data.get('address') or '',
            doctorName=data.get('doctorName') or '',
            gstin=data.get('gstin') or '',
            dateOfBirth=data.get('dateOfBirth') or '',
            creditLimit=parse_money(data.get('creditLimit') or 500000),
            outstandingBalance=parse_money(data.get('outstandingBalance')),
            totalPurchases=parse_money(data.get('totalPurchases')),
            notes=data.get('notes') or '',
            status=data.get('status') or 'ACTIVE',
            createdAt=data.get('createdAt') or '',
            updatedAt=data.get('updatedAt') or ''
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            '_id': self.id,
            'customerId': self.customerId,
            'name': self.name,
            'mobile': self.mobile,
            'email': self.email,
            'address': self.address,
            'doctorName': self.doctorName,
            'gstin': self.gstin,
            'dateOfBirth': self.dateOfBirth,
            'creditLimit': to_minor_units(self.creditLimit),
            'outstandingBalance': to_minor_units(self.outstandingBalance),
            'totalPurchases': to_minor_units(self.totalPurchases),
            'notes': self.notes,
            'status': self.status,
            'createdAt': self.createdAt,
            'updatedAt': self.updatedAt
        }

@dataclass
class DoctorQualification:
    id: str = ''
    doctor_id: str = ''
    degree: str = ''
    institution: str = ''
    year: str = ''
    remarks: str = ''

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'DoctorQualification':
        return cls(
            id=data.get('id') or str(uuid.uuid4()),
            doctor_id=data.get('doctor_id') or data.get('doctorId') or '',
            degree=data.get('degree') or '',
            institution=data.get('institution') or '',
            year=str(data.get('year') or ''),
            remarks=data.get('remarks') or ''
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            'id': self.id,
            'doctor_id': self.doctor_id,
            'degree': self.degree,
            'institution': self.institution,
            'year': self.year,
            'remarks': self.remarks
        }

@dataclass
class DoctorSpecialization:
    id: str = ''
    doctor_id: str = ''
    specialization: str = ''
    subSpecialization: str = ''
    isPrimary: bool = True

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'DoctorSpecialization':
        return cls(
            id=data.get('id') or str(uuid.uuid4()),
            doctor_id=data.get('doctor_id') or data.get('doctorId') or '',
            specialization=data.get('specialization') or '',
            subSpecialization=data.get('subSpecialization') or '',
            isPrimary=bool(data.get('isPrimary', True))
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            'id': self.id,
            'doctor_id': self.doctor_id,
            'specialization': self.specialization,
            'subSpecialization': self.subSpecialization,
            'isPrimary': self.isPrimary
        }

@dataclass
class DoctorSchedule:
    id: str = ''
    doctor_id: str = ''
    day: str = ''  # Monday, Tuesday, ...
    enabled: bool = True
    morningStart: str = '09:00'
    morningEnd: str = '13:00'
    eveningStart: str = '17:00'
    eveningEnd: str = '21:00'
    breakStart: str = '13:00'
    breakEnd: str = '17:00'
    maxCapacity: int = 30

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'DoctorSchedule':
        return cls(
            id=data.get('id') or str(uuid.uuid4()),
            doctor_id=data.get('doctor_id') or data.get('doctorId') or '',
            day=data.get('day') or '',
            enabled=bool(data.get('enabled', True)),
            morningStart=data.get('morningStart') or '09:00',
            morningEnd=data.get('morningEnd') or '13:00',
            eveningStart=data.get('eveningStart') or '17:00',
            eveningEnd=data.get('eveningEnd') or '21:00',
            breakStart=data.get('breakStart') or '13:00',
            breakEnd=data.get('breakEnd') or '17:00',
            maxCapacity=int(data.get('maxCapacity') or 30)
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            'id': self.id,
            'doctor_id': self.doctor_id,
            'day': self.day,
            'enabled': self.enabled,
            'morningStart': self.morningStart,
            'morningEnd': self.morningEnd,
            'eveningStart': self.eveningStart,
            'eveningEnd': self.eveningEnd,
            'breakStart': self.breakStart,
            'breakEnd': self.breakEnd,
            'maxCapacity': self.maxCapacity
        }

@dataclass
class DoctorFee:
    id: str = ''
    doctor_id: str = ''
    generalFee: float = 500.0
    followUpFee: float = 300.0
    emergencyFee: float = 1000.0
    videoFee: float = 600.0
    durationMinutes: int = 15
    followUpValidityDays: int = 7
    gstApplicable: bool = False
    gstPercent: float = 0.0

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'DoctorFee':
        return cls(
            id=data.get('id') or str(uuid.uuid4()),
            doctor_id=data.get('doctor_id') or data.get('doctorId') or '',
            generalFee=float(data.get('generalFee') or 500.0),
            followUpFee=float(data.get('followUpFee') or 300.0),
            emergencyFee=float(data.get('emergencyFee') or 1000.0),
            videoFee=float(data.get('videoFee') or 600.0),
            durationMinutes=int(data.get('durationMinutes') or 15),
            followUpValidityDays=int(data.get('followUpValidityDays') or 7),
            gstApplicable=bool(data.get('gstApplicable', False)),
            gstPercent=float(data.get('gstPercent') or 0.0)
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            'id': self.id,
            'doctor_id': self.doctor_id,
            'generalFee': self.generalFee,
            'followUpFee': self.followUpFee,
            'emergencyFee': self.emergencyFee,
            'videoFee': self.videoFee,
            'durationMinutes': self.durationMinutes,
            'followUpValidityDays': self.followUpValidityDays,
            'gstApplicable': self.gstApplicable,
            'gstPercent': self.gstPercent
        }

@dataclass
class DoctorDocument:
    id: str = ''
    doctor_id: str = ''
    docType: str = ''  # REG_CERT, QUAL_CERT, ID_PROOF, SIGNATURE
    fileName: str = ''
    fileSize: int = 0
    fileData: str = ''  # base64 or relative storage path
    uploadedAt: str = ''

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'DoctorDocument':
        return cls(
            id=data.get('id') or str(uuid.uuid4()),
            doctor_id=data.get('doctor_id') or data.get('doctorId') or '',
            docType=data.get('docType') or '',
            fileName=data.get('fileName') or '',
            fileSize=int(data.get('fileSize') or 0),
            fileData=data.get('fileData') or '',
            uploadedAt=data.get('uploadedAt') or ''
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            'id': self.id,
            'doctor_id': self.doctor_id,
            'docType': self.docType,
            'fileName': self.fileName,
            'fileSize': self.fileSize,
            'fileData': self.fileData,
            'uploadedAt': self.uploadedAt
        }

@dataclass
class DoctorAccount:
    id: str = ''
    doctor_id: str = ''
    username: str = ''
    passwordHash: str = ''
    salt: str = ''
    role: str = 'Doctor'  # Doctor, Chief Medical Officer, Consultant
    accountStatus: str = 'Active'  # Active, Suspended, Pending Verification
    lastLogin: str = ''

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'DoctorAccount':
        return cls(
            id=data.get('id') or str(uuid.uuid4()),
            doctor_id=data.get('doctor_id') or data.get('doctorId') or '',
            username=data.get('username') or '',
            passwordHash=data.get('passwordHash') or '',
            salt=data.get('salt') or '',
            role=data.get('role') or 'Doctor',
            accountStatus=data.get('accountStatus') or 'Active',
            lastLogin=data.get('lastLogin') or ''
        )

    def to_dict(self, include_sensitive: bool = False) -> Dict[str, Any]:
        d = {
            'id': self.id,
            'doctor_id': self.doctor_id,
            'username': self.username,
            'role': self.role,
            'accountStatus': self.accountStatus,
            'lastLogin': self.lastLogin
        }
        if include_sensitive:
            d['passwordHash'] = self.passwordHash
            d['salt'] = self.salt
        return d

@dataclass
class Doctor:
    id: str = ''
    doctorId: str = ''
    firstName: str = ''
    middleName: str = ''
    lastName: str = ''
    name: str = ''
    gender: str = 'Male'
    dob: str = ''
    bloodGroup: str = ''
    photoUrl: str = ''
    phone: str = ''
    mobile: str = ''
    alternateMobile: str = ''
    email: str = ''
    registrationNumber: str = ''
    medicalCouncil: str = ''
    registrationState: str = ''
    qualification: str = 'MBBS'
    specialization: str = 'General Physician'
    subSpecialization: str = ''
    experienceYears: int = 0
    previousHospital: str = ''
    designation: str = 'Consultant'
    biography: str = ''
    clinicName: str = ''
    clinicHospitalName: str = ''
    department: str = 'General Medicine'
    branch: str = 'Main Branch'
    roomNumber: str = ''
    employmentType: str = 'Full-time'
    joiningDate: str = ''
    availabilityStatus: str = 'Available'
    clinicAddress: str = ''
    addressLine1: str = ''
    addressLine2: str = ''
    city: str = ''
    district: str = ''
    state: str = ''
    pincode: str = ''
    country: str = 'India'
    generalFee: float = 500.0
    followUpFee: float = 300.0
    emergencyFee: float = 1000.0
    videoFee: float = 400.0
    notes: str = ''
    status: str = 'ACTIVE'
    createdAt: str = ''
    updatedAt: str = ''

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'Doctor':
        f_name = data.get('firstName') or ''
        m_name = data.get('middleName') or ''
        l_name = data.get('lastName') or ''
        full_name = data.get('name') or ''
        if not full_name and (f_name or l_name):
            full_name = f"{f_name} {m_name} {l_name}".strip().replace("  ", " ")
        if full_name and not f_name:
            parts = full_name.replace("Dr. ", "").replace("Dr.", "").strip().split(" ")
            f_name = parts[0] if parts else ''
            l_name = " ".join(parts[1:]) if len(parts) > 1 else ''

        c_name = data.get('clinicHospitalName') or data.get('clinicName') or ''
        ph = data.get('mobile') or data.get('phone') or ''
        addr = data.get('addressLine1') or data.get('clinicAddress') or data.get('address') or ''

        return cls(
            id=data.get('_id') or data.get('id') or '',
            doctorId=data.get('doctorId') or '',
            firstName=f_name,
            middleName=m_name,
            lastName=l_name,
            name=full_name or 'Doctor',
            gender=data.get('gender') or 'Male',
            dob=data.get('dob') or '',
            bloodGroup=data.get('bloodGroup') or '',
            photoUrl=data.get('photoUrl') or '',
            phone=ph,
            mobile=ph,
            alternateMobile=data.get('alternateMobile') or '',
            email=data.get('email') or '',
            registrationNumber=data.get('registrationNumber') or '',
            medicalCouncil=data.get('medicalCouncil') or '',
            registrationState=data.get('registrationState') or '',
            qualification=data.get('qualification') or 'MBBS',
            specialization=data.get('specialization') or 'General Physician',
            subSpecialization=data.get('subSpecialization') or '',
            experienceYears=int(data.get('experienceYears') or 0),
            previousHospital=data.get('previousHospital') or '',
            designation=data.get('designation') or 'Consultant',
            biography=data.get('biography') or '',
            clinicName=c_name,
            clinicHospitalName=c_name,
            department=data.get('department') or 'General Medicine',
            branch=data.get('branch') or 'Main Branch',
            roomNumber=data.get('roomNumber') or '',
            employmentType=data.get('employmentType') or 'Full-time',
            joiningDate=data.get('joiningDate') or '',
            availabilityStatus=data.get('availabilityStatus') or 'Available',
            clinicAddress=addr,
            addressLine1=addr,
            addressLine2=data.get('addressLine2') or '',
            city=data.get('city') or '',
            district=data.get('district') or '',
            state=data.get('state') or '',
            pincode=data.get('pincode') or '',
            country=data.get('country') or 'India',
            generalFee=float(data.get('generalFee') or data.get('consultation_fee') or data.get('consultationFee') or 500.0),
            followUpFee=float(data.get('followUpFee') or data.get('follow_up_fee') or 300.0),
            emergencyFee=float(data.get('emergencyFee') or data.get('emergency_fee') or 1000.0),
            videoFee=float(data.get('videoFee') or data.get('video_consultation_fee') or 400.0),
            notes=data.get('notes') or '',
            status=data.get('status') or 'ACTIVE',
            createdAt=data.get('createdAt') or '',
            updatedAt=data.get('updatedAt') or ''
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            '_id': self.id or self.doctorId,
            'id': self.id or self.doctorId,
            'doctorId': self.doctorId,
            'firstName': self.firstName,
            'middleName': self.middleName,
            'lastName': self.lastName,
            'name': self.name,
            'gender': self.gender,
            'dob': self.dob,
            'bloodGroup': self.bloodGroup,
            'photoUrl': self.photoUrl,
            'phone': self.phone,
            'mobile': self.mobile or self.phone,
            'alternateMobile': self.alternateMobile,
            'email': self.email,
            'registrationNumber': self.registrationNumber,
            'medicalCouncil': self.medicalCouncil,
            'registrationState': self.registrationState,
            'qualification': self.qualification,
            'specialization': self.specialization,
            'subSpecialization': self.subSpecialization,
            'experienceYears': self.experienceYears,
            'previousHospital': self.previousHospital,
            'designation': self.designation,
            'biography': self.biography,
            'clinicName': self.clinicName,
            'clinicHospitalName': self.clinicHospitalName or self.clinicName,
            'department': self.department,
            'branch': self.branch,
            'roomNumber': self.roomNumber,
            'employmentType': self.employmentType,
            'joiningDate': self.joiningDate,
            'availabilityStatus': self.availabilityStatus,
            'clinicAddress': self.clinicAddress,
            'addressLine1': self.addressLine1 or self.clinicAddress,
            'addressLine2': self.addressLine2,
            'city': self.city,
            'district': self.district,
            'state': self.state,
            'pincode': self.pincode,
            'country': self.country,
            'generalFee': self.generalFee,
            'followUpFee': self.followUpFee,
            'emergencyFee': self.emergencyFee,
            'videoFee': self.videoFee,
            'notes': self.notes,
            'status': self.status,
            'createdAt': self.createdAt,
            'updatedAt': self.updatedAt
        }

@dataclass
class Supplier:
    id: str = ''
    supplierId: str = ''
    companyName: str = ''
    contactPerson: str = ''
    phone: str = ''
    email: str = ''
    address: str = ''
    gstin: str = ''
    drugLicense: str = ''
    panNumber: str = ''
    paymentTermsDays: int = 30
    outstandingBalance: float = 0.0
    status: str = 'ACTIVE'
    createdAt: str = ''
    updatedAt: str = ''

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'Supplier':
        return cls(
            id=data.get('_id') or data.get('id') or '',
            supplierId=data.get('supplierId') or '',
            companyName=data.get('companyName') or data.get('name') or '',
            contactPerson=data.get('contactPerson') or '',
            phone=data.get('phone') or '',
            email=data.get('email') or '',
            address=data.get('address') or '',
            gstin=data.get('gstin') or '',
            drugLicense=data.get('drugLicense') or '',
            panNumber=data.get('panNumber') or '',
            paymentTermsDays=int(data.get('paymentTermsDays') or 30),
            outstandingBalance=parse_money(data.get('outstandingBalance')),
            status=data.get('status') or 'ACTIVE',
            createdAt=data.get('createdAt') or '',
            updatedAt=data.get('updatedAt') or ''
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            '_id': self.id,
            'supplierId': self.supplierId,
            'companyName': self.companyName,
            'contactPerson': self.contactPerson,
            'phone': self.phone,
            'email': self.email,
            'address': self.address,
            'gstin': self.gstin,
            'drugLicense': self.drugLicense,
            'panNumber': self.panNumber,
            'paymentTermsDays': str(self.paymentTermsDays),
            'outstandingBalance': to_minor_units(self.outstandingBalance),
            'status': self.status,
            'createdAt': self.createdAt,
            'updatedAt': self.updatedAt
        }

@dataclass
class PurchaseItem:
    medicineId: str = ''
    medicineName: str = ''
    batchNumber: str = ''
    expiryDate: str = ''
    manufacturingDate: str = ''
    quantity: int = 0
    freeQuantity: int = 0
    purchasePrice: float = 0.0
    mrp: float = 0.0
    sellingPrice: float = 0.0
    gstRate: float = 12.0
    discountPercent: float = 0.0
    taxAmount: float = 0.0
    totalAmount: float = 0.0

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'PurchaseItem':
        return cls(
            medicineId=data.get('medicineId') or '',
            medicineName=data.get('medicineName') or '',
            batchNumber=data.get('batchNumber') or '',
            expiryDate=data.get('expiryDate') or '',
            manufacturingDate=data.get('manufacturingDate') or '',
            quantity=int(data.get('quantity') or 0),
            freeQuantity=int(data.get('freeQuantity') or 0),
            purchasePrice=parse_money(data.get('purchasePrice')),
            mrp=parse_money(data.get('mrp')),
            sellingPrice=parse_money(data.get('sellingPrice')),
            gstRate=float(data.get('gstRate') or 12.0),
            discountPercent=float(data.get('discountPercent') or 0.0),
            taxAmount=parse_money(data.get('taxAmount')),
            totalAmount=parse_money(data.get('totalAmount'))
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            'medicineId': self.medicineId,
            'medicineName': self.medicineName,
            'batchNumber': self.batchNumber,
            'expiryDate': self.expiryDate,
            'manufacturingDate': self.manufacturingDate,
            'quantity': self.quantity,
            'freeQuantity': self.freeQuantity,
            'purchasePrice': to_minor_units(self.purchasePrice),
            'mrp': to_minor_units(self.mrp),
            'sellingPrice': to_minor_units(self.sellingPrice),
            'gstRate': self.gstRate,
            'discountPercent': self.discountPercent,
            'taxAmount': to_minor_units(self.taxAmount),
            'totalAmount': to_minor_units(self.totalAmount)
        }

@dataclass
class Purchase:
    id: str = ''
    purchaseInvoiceNumber: str = ''
    supplierId: str = ''
    supplierName: str = ''
    purchaseDate: str = ''
    paymentMode: str = 'BANK_TRANSFER'
    paymentStatus: str = 'PAID'
    subtotal: float = 0.0
    taxAmount: float = 0.0
    totalAmount: float = 0.0
    paidAmount: float = 0.0
    outstandingAmount: float = 0.0
    items: List[PurchaseItem] = field(default_factory=list)
    status: str = 'RECEIVED'
    createdAt: str = ''
    updatedAt: str = ''

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'Purchase':
        raw_items = data.get('items', [])
        items = []
        for i in raw_items:
            if isinstance(i, dict):
                items.append(PurchaseItem.from_dict(i))
            elif isinstance(i, PurchaseItem):
                items.append(i)

        return cls(
            id=data.get('_id') or data.get('id') or '',
            purchaseInvoiceNumber=data.get('purchaseInvoiceNumber') or '',
            supplierId=data.get('supplierId') or '',
            supplierName=data.get('supplierName') or '',
            purchaseDate=data.get('purchaseDate') or '',
            paymentMode=data.get('paymentMode') or 'BANK_TRANSFER',
            paymentStatus=data.get('paymentStatus') or 'PAID',
            subtotal=parse_money(data.get('subtotal')),
            taxAmount=parse_money(data.get('taxAmount')),
            totalAmount=parse_money(data.get('totalAmount')),
            paidAmount=parse_money(data.get('paidAmount')),
            outstandingAmount=parse_money(data.get('outstandingAmount')),
            items=items,
            status=data.get('status') or 'RECEIVED',
            createdAt=data.get('createdAt') or '',
            updatedAt=data.get('updatedAt') or ''
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            '_id': self.id,
            'purchaseInvoiceNumber': self.purchaseInvoiceNumber,
            'supplierId': self.supplierId,
            'supplierName': self.supplierName,
            'purchaseDate': self.purchaseDate,
            'paymentMode': self.paymentMode,
            'paymentStatus': self.paymentStatus,
            'subtotal': to_minor_units(self.subtotal),
            'taxAmount': to_minor_units(self.taxAmount),
            'totalAmount': to_minor_units(self.totalAmount),
            'paidAmount': to_minor_units(self.paidAmount),
            'outstandingAmount': to_minor_units(self.outstandingAmount),
            'items': [i.to_dict() if hasattr(i, 'to_dict') else i for i in self.items],
            'status': self.status,
            'createdAt': self.createdAt,
            'updatedAt': self.updatedAt
        }

@dataclass
class Settings:
    id: str = 'system_settings'
    shopName: str = 'Ankur Store'
    shopAddress: str = '101 Health Avenue, Pune, MH 411038'
    shopPhone: str = '+91 98765 43210'
    shopEmail: str = 'contact@aarogyampharma.com'
    shopGstin: str = '27ABCDE1234F1Z5'
    shopDrugLicense: str = 'MH-PUN-123456 / MH-PUN-789012'
    invoicePrefix: str = 'INV-2026-'
    isTaxInclusive: bool = True
    defaultGstRate: float = 12.0
    enableRoundOff: bool = True
    defaultPaymentMode: str = 'CASH'
    allowNegativeStock: bool = False
    fefoBatchSelection: bool = True
    lowStockAlertThreshold: int = 15
    expiryWarningDaysTier1: int = 7
    expiryWarningDaysTier2: int = 30
    expiryWarningDaysTier3: int = 60
    expiryWarningDaysTier4: int = 90
    printerName: str = 'Thermal Printer 80mm'
    paperSize: str = '80mm'
    receiptCopies: int = 1
    autoPrintOnSave: bool = True
    receiptFooter: str = 'Wishing you speedy recovery! Medicines sold cannot be returned without bill.'
    theme: str = 'EMERALD_CLEAN'
    backupDirectory: str = './backups'
    autoBackupEnabled: bool = True

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'Settings':
        return cls(
            id=data.get('_id') or 'system_settings',
            shopName=data.get('shopName') or 'Aarogyam Pharmacy & Medical Store',
            shopAddress=data.get('shopAddress') or '',
            shopPhone=data.get('shopPhone') or '',
            shopEmail=data.get('shopEmail') or '',
            shopGstin=data.get('shopGstin') or '',
            shopDrugLicense=data.get('shopDrugLicense') or '',
            invoicePrefix=data.get('invoicePrefix') or 'INV-2026-',
            isTaxInclusive=str(data.get('isTaxInclusive', 'true')).lower() in ['true', '1'],
            defaultGstRate=float(data.get('defaultGstRate') or 12.0),
            enableRoundOff=str(data.get('enableRoundOff', 'true')).lower() in ['true', '1'],
            defaultPaymentMode=data.get('defaultPaymentMode') or 'CASH',
            allowNegativeStock=str(data.get('allowNegativeStock', 'false')).lower() in ['true', '1'],
            fefoBatchSelection=str(data.get('fefoBatchSelection', 'true')).lower() in ['true', '1'],
            lowStockAlertThreshold=int(data.get('lowStockAlertThreshold') or 15),
            expiryWarningDaysTier1=int(data.get('expiryWarningDaysTier1') or 7),
            expiryWarningDaysTier2=int(data.get('expiryWarningDaysTier2') or 30),
            expiryWarningDaysTier3=int(data.get('expiryWarningDaysTier3') or 60),
            expiryWarningDaysTier4=int(data.get('expiryWarningDaysTier4') or 90),
            printerName=data.get('printerName') or 'Thermal Printer 80mm',
            paperSize=data.get('paperSize') or '80mm',
            receiptCopies=int(data.get('receiptCopies') or 1),
            autoPrintOnSave=str(data.get('autoPrintOnSave', 'true')).lower() in ['true', '1'],
            receiptFooter=data.get('receiptFooter') or 'Wishing you speedy recovery!',
            theme=data.get('theme') or 'EMERALD_CLEAN',
            backupDirectory=data.get('backupDirectory') or './backups',
            autoBackupEnabled=str(data.get('autoBackupEnabled', 'true')).lower() in ['true', '1']
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            '_id': 'system_settings',
            'shopName': self.shopName,
            'shopAddress': self.shopAddress,
            'shopPhone': self.shopPhone,
            'shopEmail': self.shopEmail,
            'shopGstin': self.shopGstin,
            'shopDrugLicense': self.shopDrugLicense,
            'invoicePrefix': self.invoicePrefix,
            'isTaxInclusive': 'true' if self.isTaxInclusive else 'false',
            'defaultGstRate': f'{self.defaultGstRate:.2f}',
            'enableRoundOff': 'true' if self.enableRoundOff else 'false',
            'defaultPaymentMode': self.defaultPaymentMode,
            'allowNegativeStock': 'true' if self.allowNegativeStock else 'false',
            'fefoBatchSelection': 'true' if self.fefoBatchSelection else 'false',
            'lowStockAlertThreshold': str(self.lowStockAlertThreshold),
            'expiryWarningDaysTier1': str(self.expiryWarningDaysTier1),
            'expiryWarningDaysTier2': str(self.expiryWarningDaysTier2),
            'expiryWarningDaysTier3': str(self.expiryWarningDaysTier3),
            'expiryWarningDaysTier4': str(self.expiryWarningDaysTier4),
            'printerName': self.printerName,
            'paperSize': self.paperSize,
            'receiptCopies': str(self.receiptCopies),
            'autoPrintOnSave': 'true' if self.autoPrintOnSave else 'false',
            'receiptFooter': self.receiptFooter,
            'theme': self.theme,
            'backupDirectory': self.backupDirectory,
            'autoBackupEnabled': 'true' if self.autoBackupEnabled else 'false',
            'lastSyncTimestamp': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
        }

@dataclass
class User:
    id: str = ''
    username: str = ''
    fullName: str = ''
    role: str = 'CASHIER'
    phone: str = ''
    email: str = ''
    passwordHash: str = ''
    passwordSalt: str = ''
    isActive: bool = True
    failedLoginAttempts: int = 0
    createdAt: str = ''
    updatedAt: str = ''

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'User':
        return cls(
            id=data.get('_id') or data.get('id') or '',
            username=data.get('username') or '',
            fullName=data.get('fullName') or '',
            role=data.get('role') or 'CASHIER',
            phone=data.get('phone') or '',
            email=data.get('email') or '',
            passwordHash=data.get('passwordHash') or '',
            passwordSalt=data.get('passwordSalt') or '',
            isActive=str(data.get('isActive', 'true')).lower() in ['true', '1'],
            failedLoginAttempts=int(data.get('failedLoginAttempts') or 0),
            createdAt=data.get('createdAt') or '',
            updatedAt=data.get('updatedAt') or ''
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            '_id': self.id,
            'username': self.username,
            'fullName': self.fullName,
            'role': self.role,
            'phone': self.phone,
            'email': self.email,
            'passwordHash': self.passwordHash,
            'passwordSalt': self.passwordSalt,
            'isActive': 'true' if self.isActive else 'false',
            'failedLoginAttempts': str(self.failedLoginAttempts),
            'createdAt': self.createdAt,
            'updatedAt': self.updatedAt
        }
