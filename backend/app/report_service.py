import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

# Register Arial font to support clean unicode glyphs on Windows
try:
    windows_font_path = "C:\\Windows\\Fonts\\arial.ttf"
    windows_bold_font_path = "C:\\Windows\\Fonts\\arialbd.ttf"
    if os.path.exists(windows_font_path):
        pdfmetrics.registerFont(TTFont("Arial", windows_font_path))
        pdfmetrics.registerFont(TTFont("Arial-Bold", windows_bold_font_path))
        FONT_REGULAR = "Arial"
        FONT_BOLD = "Arial-Bold"
    else:
        FONT_REGULAR = "Helvetica"
        FONT_BOLD = "Helvetica-Bold"
except Exception as e:
    FONT_REGULAR = "Helvetica"
    FONT_BOLD = "Helvetica-Bold"

class ReportService:
    def generate_pdf_report(self, user_name: str, creator_type: str, work_title: str, analysis: dict, output_path: str) -> str:
        """
        Generates a premium, beautifully formatted English PDF report for the analyzed creative work.
        """
        # Ensure output directory exists
        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
        
        # Setup document
        doc = SimpleDocTemplate(
            output_path,
            pagesize=letter,
            rightMargin=54,
            leftMargin=54,
            topMargin=54,
            bottomMargin=54
        )
        
        story = []
        styles = getSampleStyleSheet()
        
        # Define premium color palette
        c_navy = colors.HexColor("#0B132B")
        c_teal = colors.HexColor("#48CAE4")
        c_amber = colors.HexColor("#FFB703")
        c_charcoal = colors.HexColor("#2B2D42")
        c_grey_bg = colors.HexColor("#F8F9FA")
        c_border = colors.HexColor("#E5E5E5")
        
        # Define custom Paragraph styles
        title_style = ParagraphStyle(
            'HeaderTitle',
            parent=styles['Heading1'],
            fontName=FONT_BOLD,
            fontSize=24,
            textColor=colors.white,
            spaceAfter=6
        )
        
        subtitle_style = ParagraphStyle(
            'HeaderSubtitle',
            parent=styles['Normal'],
            fontName=FONT_REGULAR,
            fontSize=10,
            textColor=c_teal,
            spaceAfter=2
        )
        
        section_heading = ParagraphStyle(
            'SectionHeading',
            parent=styles['Heading2'],
            fontName=FONT_BOLD,
            fontSize=14,
            textColor=c_navy,
            spaceBefore=14,
            spaceAfter=6
        )
        
        body_style = ParagraphStyle(
            'Body',
            parent=styles['BodyText'],
            fontName=FONT_REGULAR,
            fontSize=10.5,
            textColor=c_charcoal,
            leading=15
        )
        
        bullet_style = ParagraphStyle(
            'Bullet',
            parent=styles['Normal'],
            fontName=FONT_REGULAR,
            fontSize=10,
            textColor=c_charcoal,
            leftIndent=15,
            firstLineIndent=-10,
            spaceAfter=4,
            leading=14
        )

        score_label_style = ParagraphStyle(
            'ScoreLabel',
            parent=styles['Normal'],
            fontName=FONT_BOLD,
            fontSize=10,
            textColor=c_navy
        )

        score_value_style = ParagraphStyle(
            'ScoreValue',
            parent=styles['Normal'],
            fontName=FONT_BOLD,
            fontSize=10,
            textColor=c_teal,
            alignment=2 # Right align
        )
        
        # 1. Header Banner
        header_data = [
            [
                Paragraph("GIFTED SCORE", subtitle_style),
                ""
            ],
            [
                Paragraph("CREATIVE VALUE REPORT", title_style),
                ""
            ]
        ]
        header_table = Table(header_data, colWidths=[350, 154])
        header_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), c_navy),
            ('SPAN', (0,0), (1,0)),
            ('SPAN', (0,1), (1,1)),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 16),
            ('TOPPADDING', (0,0), (-1,-1), 16),
            ('LEFTPADDING', (0,0), (-1,-1), 20),
            ('RIGHTPADDING', (0,0), (-1,-1), 20),
        ]))
        story.append(header_table)
        story.append(Spacer(1, 15))
        
        # Calculate Overall Score
        sub_scores = [
            analysis.get("originality_score", 0),
            analysis.get("depth_score", 0),
            analysis.get("technical_score", 0),
            analysis.get("consistency_score", 0),
            analysis.get("emotional_impact_score", 0),
            analysis.get("cultural_value_score", 0),
            analysis.get("visibility_potential_score", 0)
        ]
        overall_score = int(round(sum(sub_scores) / len(sub_scores)))
        
        # 2. Creator Info & Overall Score block (Two Columns)
        info_html = f"""
        <b>Creator:</b> {user_name}<br/>
        <b>Category:</b> {creator_type}<br/>
        <b>Work Title:</b> {work_title}<br/>
        <b>Report Date:</b> {colors.white} (MVP Release)
        """
        info_p = Paragraph(info_html, body_style)
        
        score_box_data = [
            [Paragraph("<font color='#48CAE4' size='9'>OVERALL SCORE</font>", ParagraphStyle('SB1', parent=styles['Normal'], alignment=1))],
            [Paragraph(f"<font color='#FFB703' size='36'><b>{overall_score}</b></font><font color='#FFFFFF' size='16'>/100</font>", ParagraphStyle('SB2', parent=styles['Normal'], alignment=1))]
        ]
        score_box_table = Table(score_box_data, colWidths=[130])
        score_box_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), c_navy),
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 12),
            ('TOPPADDING', (0,0), (-1,-1), 12),
        ]))
        
        meta_table = Table([[info_p, score_box_table]], colWidths=[360, 144])
        meta_table.setStyle(TableStyle([
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('BACKGROUND', (0,0), (-1,-1), c_grey_bg),
            ('BOX', (0,0), (-1,-1), 1, c_border),
            ('TOPPADDING', (0,0), (-1,-1), 10),
            ('BOTTOMPADDING', (0,0), (-1,-1), 10),
            ('LEFTPADDING', (0,0), (-1,-1), 15),
            ('RIGHTPADDING', (0,0), (-1,-1), 15),
        ]))
        story.append(meta_table)
        story.append(Spacer(1, 15))
        
        # 3. Creative Value Summary
        story.append(Paragraph("AI Creative Summary", section_heading))
        story.append(Paragraph(analysis.get("summary", ""), body_style))
        story.append(Spacer(1, 12))
        
        # 4. Detailed Scores Block (Two Columns)
        scores_table_data = []
        labels_map = {
            "originality_score": "Originality",
            "depth_score": "Depth & Resonance",
            "technical_score": "Technical Quality",
            "consistency_score": "Coherence & Consistency",
            "emotional_impact_score": "Emotional Impact",
            "cultural_value_score": "Cultural Value",
            "visibility_potential_score": "Visibility Potential"
        }
        
        for key, val in labels_map.items():
            score_val = analysis.get(key, 0)
            scores_table_data.append([
                Paragraph(val, score_label_style),
                Paragraph(f"<b>{score_val}</b>", score_value_style)
            ])
            
        scores_table = Table(scores_table_data, colWidths=[180, 50])
        scores_table.setStyle(TableStyle([
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('LINEBELOW', (0,0), (-1,-1), 0.5, c_border),
            ('BOTTOMPADDING', (0,0), (-1,-1), 4),
            ('TOPPADDING', (0,0), (-1,-1), 4),
        ]))
        
        # Strengths & Weaknesses Column
        sw_story = []
        sw_story.append(Paragraph("<b>Strongest Areas</b>", ParagraphStyle('SW1', parent=styles['Normal'], fontName=FONT_BOLD, textColor=c_navy, fontSize=11, spaceAfter=4)))
        for strength in analysis.get("strengths", []):
            sw_story.append(Paragraph(f"• {strength}", bullet_style))
            
        sw_story.append(Spacer(1, 10))
        
        sw_story.append(Paragraph("<b>Development Areas</b>", ParagraphStyle('SW2', parent=styles['Normal'], fontName=FONT_BOLD, textColor=c_navy, fontSize=11, spaceAfter=4)))
        for weakness in analysis.get("weaknesses", []):
            sw_story.append(Paragraph(f"• {weakness}", bullet_style))
            
        # Combine into one grid table
        grid_table = Table([[scores_table, sw_story]], colWidths=[240, 264])
        grid_table.setStyle(TableStyle([
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('RIGHTPADDING', (0,0), (0,0), 20),
            ('LEFTPADDING', (1,0), (1,0), 10),
        ]))
        story.append(grid_table)
        story.append(Spacer(1, 15))
        
        # 5. Recommendations
        story.append(Paragraph("Actionable Recommendations", section_heading))
        rec_story = []
        for i, rec in enumerate(analysis.get("recommendations", []), 1):
            rec_story.append(Paragraph(f"<b>{i}.</b> {rec}", bullet_style))
        story.append(Table([[rec_story]], colWidths=[504], style=[('VALIGN', (0,0), (-1,-1), 'TOP')]))
        
        # Build Document
        doc.build(story)
        return output_path

report_service = ReportService()
