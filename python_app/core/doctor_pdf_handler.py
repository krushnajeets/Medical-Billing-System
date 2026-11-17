# -*- coding: utf-8 -*-
"""
Aarogyam Medical Billing ERP - Professional Doctor PDF Report Generator
Generates publication-quality hospital medical records and directories using ReportLab.
Features dynamic two-pass page numbering ('Page X of Y'), clean healthcare styling,
alternating table stripes, and text wrapping to prevent any overlapping.
"""

import io
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional

from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY
from reportlab.pdfgen import canvas

# Colors
PRIMARY = colors.HexColor('#1E3A8A')       # Deep Medical Navy
SECONDARY = colors.HexColor('#0D9488')     # Teal Medical
ACCENT = colors.HexColor('#2563EB')        # Hospital Blue
TEXT_DARK = colors.HexColor('#0F172A')     # Slate 900
TEXT_MUTED = colors.HexColor('#64748B')    # Slate 500
BORDER_COLOR = colors.HexColor('#CBD5E1')  # Slate 300
BG_LIGHT = colors.HexColor('#F8FAFC')      # Slate 50
SUCCESS_COLOR = colors.HexColor('#059669') # Emerald 600

class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to compute total page count dynamically
    and render 'Page X of Y' in footer.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(TEXT_MUTED)

        # Top Running Header on pages > 1
        if self._pageNumber > 1:
            self.drawString(36, 810, "AAROGYAM HOSPITAL & MEDICAL CENTER • DOCTOR DIRECTORY")
            gen_time_str = datetime.now().strftime("%d-%b-%Y")
            self.drawRightString(A4[0] - 36, 810, f"Confidential Internal Document • {gen_time_str}")
            self.setStrokeColor(BORDER_COLOR)
            self.setLineWidth(0.5)
            self.line(36, 804, A4[0] - 36, 804)

        # Bottom Running Footer on all pages
        self.setStrokeColor(BORDER_COLOR)
        self.setLineWidth(0.5)
        self.line(36, 38, A4[0] - 36, 38)

        footer_text = "Aarogyam Pharmacy POS & Clinical Information ERP • System Generated Medical Report"
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawString(36, 26, footer_text)
        self.drawRightString(A4[0] - 36, 26, page_str)

        self.restoreState()

def format_currency(val: Any) -> str:
    try:
        num = float(val)
        return f"Rs. {num:,.2f}"
    except (ValueError, TypeError):
        return "Rs. 0.00"

def build_pdf_styles():
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=PRIMARY,
        alignment=TA_LEFT
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=TEXT_MUTED,
        alignment=TA_LEFT
    )

    meta_style = ParagraphStyle(
        'DocMeta',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=TEXT_DARK,
        alignment=TA_RIGHT
    )

    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=PRIMARY,
        spaceAfter=6
    )

    table_header = ParagraphStyle(
        'TH',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=colors.white,
        alignment=TA_LEFT
    )

    table_cell = ParagraphStyle(
        'TD',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=TEXT_DARK,
        alignment=TA_LEFT
    )

    table_cell_bold = ParagraphStyle(
        'TDBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=11,
        textColor=TEXT_DARK,
        alignment=TA_LEFT
    )

    table_cell_right = ParagraphStyle(
        'TDRight',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=TEXT_DARK,
        alignment=TA_RIGHT
    )

    table_cell_center = ParagraphStyle(
        'TDCenter',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=TEXT_DARK,
        alignment=TA_CENTER
    )

    status_active = ParagraphStyle(
        'StatusActive',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=7.5,
        leading=9,
        textColor=SUCCESS_COLOR,
        alignment=TA_CENTER
    )

    return {
        'title': title_style,
        'subtitle': subtitle_style,
        'meta': meta_style,
        'section': section_heading,
        'th': table_header,
        'td': table_cell,
        'td_bold': table_cell_bold,
        'td_right': table_cell_right,
        'td_center': table_cell_center,
        'status': status_active
    }

def generate_doctor_directory_pdf(
    doctors: List[Dict[str, Any]],
    report_filter: str = "All Doctors"
) -> bytes:
    """
    Generates a professional hospital directory summary PDF report.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=36,
        rightMargin=36,
        topMargin=46,
        bottomMargin=46
    )

    styles = build_pdf_styles()
    story = []

    # 1. Hospital Header Block
    header_data = [
        [
            Paragraph("<b>AAROGYAM HOSPITAL &amp; MEDICAL CENTER</b><br/><font color='#64748B' size='8'>Clinical Excellence • Healthcare Accreditation Standards</font>", styles['title']),
            Paragraph(f"<b>REPORT:</b> DOCTOR DIRECTORY<br/><b>Filter:</b> {report_filter}<br/><b>Total Doctors:</b> {len(doctors)}<br/><b>Generated:</b> {datetime.now().strftime('%d-%b-%Y %I:%M %p')}", styles['meta'])
        ]
    ]
    header_table = Table(header_data, colWidths=[330, 193])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(header_table)

    story.append(HRFlowable(width="100%", thickness=1.5, color=PRIMARY, spaceBefore=4, spaceAfter=10))

    # 2. Doctors Table
    # Widths sum to 523 pt (A4 width = 595.27 - 72 = 523.27)
    # Col 1: ID (55), Col 2: Doctor Name (110), Col 3: Specialization (95), Col 4: Department (85), Col 5: Mobile (65), Col 6: Fee (55), Col 7: Status (58)
    col_widths = [55, 110, 95, 85, 65, 55, 58]

    table_data = [
        [
            Paragraph("Doctor ID", styles['th']),
            Paragraph("Doctor Name", styles['th']),
            Paragraph("Specialization", styles['th']),
            Paragraph("Department", styles['th']),
            Paragraph("Mobile", styles['th']),
            Paragraph("Fee (INR)", styles['th']),
            Paragraph("Status", styles['th']),
        ]
    ]

    for d in doctors:
        d_id = d.get('doctorId') or d.get('doctor_id') or ''
        name = d.get('name') or f"Dr. {d.get('firstName', '')} {d.get('lastName', '')}".strip()
        spec = d.get('specialization') or 'General Physician'
        dept = d.get('department') or 'General Medicine'
        mob = d.get('mobile') or d.get('mobile_number') or d.get('phone') or '—'
        fee_val = d.get('generalFee') or d.get('consultation_fee') or 500
        fee_str = format_currency(fee_val).replace("Rs. ", "Rs.")
        status = d.get('availabilityStatus') or d.get('availability_status') or 'Available'

        table_data.append([
            Paragraph(f"<b>{d_id}</b>", styles['td_bold']),
            Paragraph(f"<b>{name}</b><br/><font color='#64748B' size='6.5'>{d.get('qualification') or ''}</font>", styles['td']),
            Paragraph(spec, styles['td']),
            Paragraph(dept, styles['td']),
            Paragraph(mob, styles['td']),
            Paragraph(fee_str, styles['td_right']),
            Paragraph(status, styles['status']),
        ])

    table = Table(table_data, colWidths=col_widths, repeatRows=1)
    
    # Alternating row background styles
    t_style = [
        ('BACKGROUND', (0, 0), (-1, 0), PRIMARY),
        ('ALIGN', (0, 0), (-1, 0), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 4),
        ('RIGHTPADDING', (0, 0), (-1, -1), 4),
        ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
    ]

    for i in range(1, len(table_data)):
        if i % 2 == 0:
            t_style.append(('BACKGROUND', (0, i), (-1, i), BG_LIGHT))

    table.setStyle(TableStyle(t_style))
    story.append(table)

    story.append(Spacer(1, 15))

    # Summary Statistics Box
    active_count = sum(1 for d in doctors if (d.get('availabilityStatus') or d.get('availability_status') or '') in ('Available', 'Active'))
    total_fee_avg = sum(float(d.get('generalFee') or d.get('consultation_fee') or 0) for d in doctors) / max(1, len(doctors))

    summary_text = f"<b>Registry Summary:</b> {len(doctors)} Total Registered Doctors | {active_count} Currently Available | Average OPD Consultation Fee: {format_currency(total_fee_avg)}"
    story.append(Paragraph(summary_text, styles['subtitle']))

    doc.build(story, canvasmaker=NumberedCanvas)
    return buffer.getvalue()

def generate_doctor_detailed_pdf(
    doctors: List[Dict[str, Any]]
) -> bytes:
    """
    Generates an in-depth clinical dossier report for doctors (single or multi-page).
    Includes personal profile, qualification certificates, OPD schedule, and fees.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=36,
        rightMargin=36,
        topMargin=46,
        bottomMargin=46
    )

    styles = build_pdf_styles()
    story = []

    for idx, d in enumerate(doctors):
        if idx > 0:
            story.append(PageBreak())

        d_id = d.get('doctorId') or d.get('doctor_id') or ''
        name = d.get('name') or f"Dr. {d.get('firstName', '')} {d.get('lastName', '')}".strip()
        spec = d.get('specialization') or 'General Physician'
        dept = d.get('department') or 'General Medicine'

        # Doctor Dossier Header
        header_data = [
            [
                Paragraph(f"<b>AAROGYAM CLINICAL SERVICES</b><br/><font color='#1E3A8A' size='14'><b>{name}</b></font><br/><font color='#64748B' size='9'>{spec} • {dept}</font>", styles['title']),
                Paragraph(f"<b>DOCTOR DOSSIER</b><br/><b>Doctor ID:</b> {d_id}<br/><b>Reg No:</b> {d.get('registrationNumber') or d.get('registration_number') or '—'}<br/><b>Status:</b> {d.get('availabilityStatus') or d.get('availability_status') or 'Available'}", styles['meta'])
            ]
        ]
        h_table = Table(header_data, colWidths=[340, 183])
        h_table.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
            ('RIGHTPADDING', (0, 0), (-1, -1), 0),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        story.append(h_table)
        story.append(HRFlowable(width="100%", thickness=1.5, color=PRIMARY, spaceBefore=4, spaceAfter=12))

        # Section 1: Personal & Registration Information
        story.append(Paragraph("1. Personal &amp; Medical Registration Details", styles['section']))
        p_data = [
            [
                Paragraph("<b>Gender:</b>", styles['td_bold']), Paragraph(str(d.get('gender') or 'Male'), styles['td']),
                Paragraph("<b>Date of Birth:</b>", styles['td_bold']), Paragraph(str(d.get('dob') or d.get('date_of_birth') or '—'), styles['td']),
                Paragraph("<b>Blood Group:</b>", styles['td_bold']), Paragraph(str(d.get('bloodGroup') or d.get('blood_group') or '—'), styles['td'])
            ],
            [
                Paragraph("<b>Mobile:</b>", styles['td_bold']), Paragraph(str(d.get('mobile') or d.get('mobile_number') or '—'), styles['td']),
                Paragraph("<b>Alternate Mobile:</b>", styles['td_bold']), Paragraph(str(d.get('alternateMobile') or d.get('alternate_mobile') or '—'), styles['td']),
                Paragraph("<b>Email:</b>", styles['td_bold']), Paragraph(str(d.get('email') or '—'), styles['td'])
            ],
            [
                Paragraph("<b>Registration No:</b>", styles['td_bold']), Paragraph(str(d.get('registrationNumber') or d.get('registration_number') or '—'), styles['td']),
                Paragraph("<b>Medical Council:</b>", styles['td_bold']), Paragraph(str(d.get('medicalCouncil') or d.get('medical_council') or '—'), styles['td']),
                Paragraph("<b>State:</b>", styles['td_bold']), Paragraph(str(d.get('registrationState') or d.get('registration_state') or 'Maharashtra'), styles['td'])
            ]
        ]
        p_table = Table(p_data, colWidths=[80, 94, 80, 94, 80, 95])
        p_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), BG_LIGHT),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(p_table)
        story.append(Spacer(1, 10))

        # Section 2: Clinical Qualifications & Placement
        story.append(Paragraph("2. Clinical Qualifications &amp; Institutional Placement", styles['section']))
        quals = d.get('qualifications') or [d.get('qualification') or 'MBBS']
        if isinstance(quals, list): quals_str = ", ".join(str(q) for q in quals)
        else: quals_str = str(quals)

        c_data = [
            [
                Paragraph("<b>Qualifications:</b>", styles['td_bold']),
                Paragraph(quals_str, styles['td']),
                Paragraph("<b>Experience:</b>", styles['td_bold']),
                Paragraph(f"{d.get('experienceYears') or d.get('experience_years') or 0} Years", styles['td'])
            ],
            [
                Paragraph("<b>Designation:</b>", styles['td_bold']),
                Paragraph(str(d.get('designation') or 'Consultant'), styles['td']),
                Paragraph("<b>Department:</b>", styles['td_bold']),
                Paragraph(dept, styles['td'])
            ],
            [
                Paragraph("<b>Hospital / Clinic:</b>", styles['td_bold']),
                Paragraph(str(d.get('clinicHospitalName') or d.get('hospital_name') or 'Aarogyam Central Hospital'), styles['td']),
                Paragraph("<b>Branch &amp; Room:</b>", styles['td_bold']),
                Paragraph(f"{d.get('branch') or 'Main'} • Room {d.get('roomNumber') or d.get('room_number') or 'OPD-1'}", styles['td'])
            ]
        ]
        c_table = Table(c_data, colWidths=[100, 161, 100, 162])
        c_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), BG_LIGHT),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(c_table)
        story.append(Spacer(1, 10))

        # Section 3: Consultation Fees
        story.append(Paragraph("3. Consultation Fee Schedule (INR)", styles['section']))
        fee_data = [
            [
                Paragraph("General OPD", styles['th']),
                Paragraph("Follow-up OPD", styles['th']),
                Paragraph("Emergency", styles['th']),
                Paragraph("Video Consult", styles['th']),
                Paragraph("Slot Duration", styles['th']),
                Paragraph("Validity Period", styles['th'])
            ],
            [
                Paragraph(format_currency(d.get('generalFee') or d.get('consultation_fee') or 500), styles['td_center']),
                Paragraph(format_currency(d.get('followUpFee') or d.get('follow_up_fee') or 300), styles['td_center']),
                Paragraph(format_currency(d.get('emergencyFee') or d.get('emergency_fee') or 1000), styles['td_center']),
                Paragraph(format_currency(d.get('videoFee') or d.get('video_consultation_fee') or 400), styles['td_center']),
                Paragraph(f"{d.get('durationMinutes') or d.get('consultation_duration') or 15} Mins", styles['td_center']),
                Paragraph(f"{d.get('followUpValidityDays') or d.get('follow_up_validity_days') or 7} Days", styles['td_center'])
            ]
        ]
        fee_table = Table(fee_data, colWidths=[87, 87, 87, 87, 87, 88])
        fee_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), ACCENT),
            ('BACKGROUND', (0, 1), (-1, 1), colors.white),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ]))
        story.append(fee_table)
        story.append(Spacer(1, 10))

        # Section 4: Weekly OPD Working Timings
        story.append(Paragraph("4. Weekly OPD Schedule &amp; Timings", styles['section']))
        days = d.get('working_days') or d.get('workingDays') or ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
        if isinstance(days, str): days = [x.strip() for x in days.split(';') if x.strip()]
        days_str = ", ".join(days)

        m_start = d.get('morningStart') or d.get('morning_start') or '09:00'
        m_end = d.get('morningEnd') or d.get('morning_end') or '13:00'
        e_start = d.get('eveningStart') or d.get('evening_start') or '17:00'
        e_end = d.get('eveningEnd') or d.get('evening_end') or '20:30'

        time_data = [
            [Paragraph("<b>Working Days:</b>", styles['td_bold']), Paragraph(days_str, styles['td'])],
            [Paragraph("<b>Morning Shift:</b>", styles['td_bold']), Paragraph(f"{m_start} to {m_end}", styles['td'])],
            [Paragraph("<b>Evening Shift:</b>", styles['td_bold']), Paragraph(f"{e_start} to {e_end}", styles['td'])]
        ]
        time_table = Table(time_data, colWidths=[110, 413])
        time_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), BG_LIGHT),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(time_table)
        story.append(Spacer(1, 10))

        # Section 5: Clinic Address
        story.append(Paragraph("5. Address &amp; Contact Location", styles['section']))
        addr = d.get('addressLine1') or d.get('address') or ''
        city = d.get('city') or 'Pune'
        dist = d.get('district') or 'Pune'
        state = d.get('state') or 'Maharashtra'
        pin = d.get('pincode') or ''
        full_addr = f"{addr}, {city}, {dist}, {state} - {pin}, India".strip(", -")

        addr_data = [[Paragraph("<b>Primary Address:</b>", styles['td_bold']), Paragraph(full_addr, styles['td'])]]
        addr_table = Table(addr_data, colWidths=[110, 413])
        addr_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), BG_LIGHT),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(addr_table)

    doc.build(story, canvasmaker=NumberedCanvas)
    return buffer.getvalue()
