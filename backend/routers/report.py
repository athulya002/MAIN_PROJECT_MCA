from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
import io
from datetime import datetime
from models.models import AnalysisResult, Submission
from database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/report", tags=["Report"])

@router.get("/{submission_id}/pdf")
async def download_pdf_report(
    submission_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user)
):
    sub_result = await db.execute(select(Submission).where(Submission.id == submission_id))
    submission = sub_result.scalar()
    if not submission:
        raise HTTPException(404, "Submission not found")

    ana_result = await db.execute(select(AnalysisResult).where(AnalysisResult.submission_id == submission_id))
    analysis = ana_result.scalar()
    if not analysis:
        raise HTTPException(404, "Analysis not found")

    pdf_buffer = generate_pdf_report(submission, analysis, current_user)
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=plagora_report_{submission_id}.pdf"}
    )


def generate_pdf_report(submission, analysis, user):
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import cm
    from reportlab.lib import colors
    from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer,
                                    Table, TableStyle, HRFlowable, KeepTogether)
    from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

    # ── COLORS ──────────────────────────────────────────────
    C_GREEN       = colors.HexColor('#2D6A2D')
    C_GREEN_MID   = colors.HexColor('#4A8C4A')
    C_GREEN_LIGHT = colors.HexColor('#C8E6C9')
    C_GREEN_PALE  = colors.HexColor('#E8F5E9')
    C_GREEN_TONAL = colors.HexColor('#D4EDDA')
    C_WHITE       = colors.white
    C_BG          = colors.HexColor('#F5F7F2')
    C_BG2         = colors.HexColor('#EEF2E8')
    C_TEXT        = colors.HexColor('#1B2E1B')
    C_TEXT_MID    = colors.HexColor('#4A6741')
    C_TEXT_LIGHT  = colors.HexColor('#7A9A7A')
    C_BORDER      = colors.HexColor('#C8DFC8')
    C_RED         = colors.HexColor('#DC2626')
    C_RED_PALE    = colors.HexColor('#FEE2E2')
    C_AMBER       = colors.HexColor('#D97706')
    C_AMBER_PALE  = colors.HexColor('#FEF3C7')
    C_BLUE        = colors.HexColor('#2563EB')
    C_PURPLE      = colors.HexColor('#7C3AED')

    W = 16 * cm  # content width

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        rightMargin=2.5*cm, leftMargin=2.5*cm,
        topMargin=2*cm, bottomMargin=2*cm
    )

    # ── STYLE HELPERS ───────────────────────────────────────
    def S(name, **kw):
        base = kw.pop('parent', 'Normal')
        from reportlab.lib.styles import getSampleStyleSheet
        styles = getSampleStyleSheet()
        return ParagraphStyle(name + str(id(kw)), parent=styles[base], **kw)

    def P(text, **kw):
        return Paragraph(text, S('p', **kw))

    def section_title(text):
        return [
            Spacer(1, 16),
            Table(
                [[P(text, fontSize=12, fontName='Helvetica-Bold',
                    textColor=C_WHITE, leading=16)]],
                colWidths=[W],
            ),
        ]

    def draw_section_title(text):
        t = Table(
            [[P(f"<b>{text}</b>", fontSize=11, fontName='Helvetica-Bold',
                textColor=C_WHITE, leading=15)]],
            colWidths=[W]
        )
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), C_GREEN),
            ('TOPPADDING', (0,0), (-1,-1), 10),
            ('BOTTOMPADDING', (0,0), (-1,-1), 10),
            ('LEFTPADDING', (0,0), (-1,-1), 14),
            ('ROUNDEDCORNERS', [6]),
        ]))
        return t

    def score_color(score, inverted=False):
        s = (100 - float(score)) if inverted else float(score)
        if s >= 70: return C_GREEN
        if s >= 40: return C_AMBER
        return C_RED

    def score_bg(score, inverted=False):
        s = (100 - float(score)) if inverted else float(score)
        if s >= 70: return C_GREEN_PALE
        if s >= 40: return C_AMBER_PALE
        return C_RED_PALE

    def score_label(score, inverted=False):
        s = (100 - float(score)) if inverted else float(score)
        if s >= 70: return "GOOD"
        if s >= 40: return "FAIR"
        return "POOR"

    def plag_label(score):
        s = float(score)
        if s >= 70: return ("HIGH", C_RED, C_RED_PALE)
        if s >= 40: return ("MEDIUM", C_AMBER, C_AMBER_PALE)
        if s >= 15: return ("LOW", C_GREEN_MID, C_GREEN_TONAL)
        return ("CLEAN", C_GREEN, C_GREEN_PALE)

    def ai_label(score):
        s = float(score)
        if s >= 75: return ("ALMOST CERTAINLY AI", C_RED, C_RED_PALE)
        if s >= 50: return ("LIKELY AI", C_RED, C_RED_PALE)
        if s >= 20: return ("POSSIBLY AI", C_AMBER, C_AMBER_PALE)
        return ("LIKELY HUMAN", C_GREEN, C_GREEN_PALE)

    # ── PROGRESS BAR HELPER ─────────────────────────────────
    def progress_bar(score, width=W, height=10, color=None):
        """Draw a visual progress bar as a table."""
        pct = min(max(float(score), 0), 100) / 100
        bar_color = color or score_color(score)
        filled_w = width * pct
        empty_w  = width * (1 - pct)

        if pct >= 0.99:
            data = [[""]]
            t = Table(data, colWidths=[width], rowHeights=[height])
            t.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,-1), bar_color),
                ('TOPPADDING', (0,0), (-1,-1), 0),
                ('BOTTOMPADDING', (0,0), (-1,-1), 0),
                ('LEFTPADDING', (0,0), (-1,-1), 0),
                ('RIGHTPADDING', (0,0), (-1,-1), 0),
            ]))
            return t
        elif pct <= 0.01:
            data = [[""]]
            t = Table(data, colWidths=[width], rowHeights=[height])
            t.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,-1), C_BG2),
                ('TOPPADDING', (0,0), (-1,-1), 0),
                ('BOTTOMPADDING', (0,0), (-1,-1), 0),
                ('LEFTPADDING', (0,0), (-1,-1), 0),
                ('RIGHTPADDING', (0,0), (-1,-1), 0),
            ]))
            return t
        else:
            data = [["", ""]]
            t = Table(data, colWidths=[filled_w, empty_w], rowHeights=[height])
            t.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (0,-1), bar_color),
                ('BACKGROUND', (1,0), (1,-1), C_BG2),
                ('TOPPADDING', (0,0), (-1,-1), 0),
                ('BOTTOMPADDING', (0,0), (-1,-1), 0),
                ('LEFTPADDING', (0,0), (-1,-1), 0),
                ('RIGHTPADDING', (0,0), (-1,-1), 0),
            ]))
            return t

    story = []

    # ════════════════════════════════════════════════════════
    # PAGE 1 — COVER
    # ════════════════════════════════════════════════════════

    # Green header banner
    cover_header = Table(
        [[P("<b>PLAGORA</b>",
            fontSize=28, fontName='Helvetica-Bold',
            textColor=C_WHITE, leading=34, alignment=TA_CENTER),
          P(f"Document Analysis Report<br/><font size='9'>{datetime.now().strftime('%B %d, %Y  %H:%M')}</font>",
            fontSize=13, textColor=C_WHITE,
            leading=18, alignment=TA_CENTER)
        ]],
        colWidths=[W]
    )
    cover_header.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_GREEN),
        ('TOPPADDING', (0,0), (-1,-1), 28),
        ('BOTTOMPADDING', (0,0), (-1,-1), 28),
        ('LEFTPADDING', (0,0), (-1,-1), 20),
        ('SPAN', (0,0), (-1,-1)),
    ]))

    # Fix: use single column
    cover_header2 = Table(
        [[P("<b>PLAGORA</b>",
            fontSize=26, fontName='Helvetica-Bold',
            textColor=C_WHITE, leading=32, alignment=TA_CENTER)],
         [P("Document Analysis Report",
            fontSize=13, textColor=C_WHITE,
            leading=18, alignment=TA_CENTER)],
         [P(f"Generated on {datetime.now().strftime('%B %d, %Y at %H:%M')}",
            fontSize=9, textColor=colors.HexColor('#A8D5A8'),
            leading=14, alignment=TA_CENTER)],
        ],
        colWidths=[W]
    )
    cover_header2.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_GREEN),
        ('TOPPADDING', (0,0), (-1,-1), 22),
        ('BOTTOMPADDING', (0,0), (-1,-1), 22),
        ('LEFTPADDING', (0,0), (-1,-1), 20),
        ('RIGHTPADDING', (0,0), (-1,-1), 20),
    ]))
    story.append(cover_header2)
    story.append(Spacer(1, 20))

    # Document info card
    analyzed_by = (user.full_name or "").strip() or user.username
    info_rows = [
        ["Document Title", submission.title or "Untitled Document"],
        ["Analyzed By",    analyzed_by],
        ["Date & Time",    datetime.now().strftime("%B %d, %Y at %H:%M")],
        ["Word Count",     f"{getattr(submission, 'word_count', 0) or 0:,} words"],
        ["Submission ID",  str(submission.id)[:16] + "..."],
    ]
    info_data = []
    for i, (k, v) in enumerate(info_rows):
        bg = C_GREEN_PALE if i % 2 == 0 else C_WHITE
        info_data.append([
            P(f"<b>{k}</b>", fontSize=9, textColor=C_TEXT, leading=13),
            P(v, fontSize=9, textColor=C_TEXT_MID, leading=13),
        ])
    info_table = Table(info_data, colWidths=[5*cm, 11*cm])
    info_table.setStyle(TableStyle([
        ('ROWBACKGROUNDS', (0,0), (-1,-1), [C_GREEN_PALE, C_WHITE]),
        ('TOPPADDING', (0,0), (-1,-1), 9),
        ('BOTTOMPADDING', (0,0), (-1,-1), 9),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('LINEBELOW', (0,0), (-1,-2), 0.5, C_BORDER),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 20))

    # ── OVERALL SCORE BANNER ────────────────────────────────
    overall = float(analysis.overall_score or 0)
    ov_color = score_color(overall)
    ov_bg    = score_bg(overall)
    ov_label = "Excellent" if overall >= 70 else "Needs Improvement" if overall >= 40 else "Poor"

    ov_table = Table([
        [
            P(f"<b>{overall:.1f}</b>",
              fontSize=40, fontName='Helvetica-Bold',
              textColor=ov_color, alignment=TA_CENTER, leading=46),
            P(f"<b>Overall Quality Score</b><br/>"
              f"<b>{ov_label}</b>",
              fontSize=13, textColor=ov_color, leading=20),
        ]
    ], colWidths=[5*cm, 11*cm])
    ov_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), ov_bg),
        ('TOPPADDING', (0,0), (-1,-1), 18),
        ('BOTTOMPADDING', (0,0), (-1,-1), 18),
        ('LEFTPADDING', (0,0), (-1,-1), 16),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOX', (0,0), (-1,-1), 2, ov_color),
    ]))
    story.append(ov_table)
    story.append(Spacer(1, 24))

    # ════════════════════════════════════════════════════════
    # SECTION 1 — PLAGIARISM DETECTION
    # ════════════════════════════════════════════════════════
    story.append(draw_section_title("1.  Plagiarism Detection — Algorithm Comparison"))
    story.append(Spacer(1, 12))

    # Determine best algorithm
    tfidf_s = float(analysis.tfidf_score or 0)
    ngram_s = float(analysis.ngram_score or 0)
    sbert_s = float(analysis.sbert_score or 0)
    algo_scores = {"TF-IDF": tfidf_s, "N-Gram": ngram_s, "SBERT": sbert_s}
    best_algo   = max(algo_scores, key=algo_scores.get)
    final_plag  = max(tfidf_s, ngram_s, sbert_s)
    plag_lbl, plag_col, plag_bg = plag_label(final_plag)

    # Algorithm explanation text
    story.append(P(
        f"Three independent algorithms analyzed this document. "
        f"The <b>highest score</b> is the final plagiarism verdict — no averaging that hides the real threat.",
        fontSize=9, textColor=C_TEXT_MID, leading=14
    ))
    story.append(Spacer(1, 10))

    # Each algorithm card
    algo_info = [
        ("TF-IDF", tfidf_s, "Term Frequency · Inverse Document Frequency", "Detects exact and near-exact word matches using cosine similarity on document vectors."),
        ("N-Gram", ngram_s, "4-Shingle Jaccard Similarity", "Extracts groups of 4 consecutive words and measures phrase-level overlap with corpus."),
        ("SBERT",  sbert_s, "Sentence-BERT Semantic Similarity", "Encodes sentences into 384-dimensional meaning vectors. Catches paraphrased content."),
    ]

    for algo_name, algo_score, algo_sub, algo_desc in algo_info:
        is_best = (algo_name == best_algo)
        card_bg  = C_GREEN_PALE if is_best else C_BG
        card_bdr = C_GREEN if is_best else C_BORDER
        bdr_size = 2 if is_best else 0.5

        best_tag = "  ★ BEST MATCH" if is_best else ""
        header_color = C_GREEN if is_best else C_TEXT_MID

        algo_card = Table([
            [
                # Left: name + score
                Table([
                    [P(f"<b>{algo_name}</b><font color='#2D6A2D' size='8'>{best_tag}</font>",
                       fontSize=13, fontName='Helvetica-Bold', textColor=header_color, leading=16)],
                    [P(algo_sub, fontSize=7.5, textColor=C_TEXT_LIGHT, leading=11)],
                    [P(f"<b>{algo_score:.1f}%</b>",
                       fontSize=22, fontName='Helvetica-Bold',
                       textColor=score_color(algo_score, inverted=True), leading=26)],
                ], colWidths=[7*cm]),
                # Right: bar + description
                Table([
                    [P(algo_desc, fontSize=8.5, textColor=C_TEXT_MID, leading=13)],
                    [Spacer(1, 6)],
                    [progress_bar(algo_score, width=8*cm, height=8,
                                  color=score_color(algo_score, inverted=True))],
                    [P(f"{algo_score:.1f}% similarity detected",
                       fontSize=8, textColor=C_TEXT_LIGHT, leading=12)],
                ], colWidths=[8*cm]),
            ]
        ], colWidths=[7.5*cm, 8.5*cm])
        algo_card.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), card_bg),
            ('BOX', (0,0), (-1,-1), bdr_size, card_bdr),
            ('TOPPADDING', (0,0), (-1,-1), 12),
            ('BOTTOMPADDING', (0,0), (-1,-1), 12),
            ('LEFTPADDING', (0,0), (-1,-1), 14),
            ('RIGHTPADDING', (0,0), (-1,-1), 14),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ]))
        story.append(algo_card)
        story.append(Spacer(1, 6))

    # Final verdict box
    story.append(Spacer(1, 6))
    verdict_table = Table([
        [
            P("<b>FINAL VERDICT</b><br/><font size='8'>Based on highest algorithm score</font>",
              fontSize=10, textColor=C_WHITE, leading=14),
            P(f"<b>{final_plag:.1f}%</b>",
              fontSize=24, fontName='Helvetica-Bold',
              textColor=C_WHITE, alignment=TA_CENTER, leading=28),
            P(f"<b>{plag_lbl}</b><br/><font size='8'>via {best_algo}</font>",
              fontSize=14, fontName='Helvetica-Bold',
              textColor=C_WHITE, alignment=TA_CENTER, leading=18),
        ]
    ], colWidths=[7*cm, 4*cm, 5*cm])
    verdict_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), plag_col),
        ('TOPPADDING', (0,0), (-1,-1), 14),
        ('BOTTOMPADDING', (0,0), (-1,-1), 14),
        ('LEFTPADDING', (0,0), (-1,-1), 16),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(verdict_table)
    story.append(Spacer(1, 24))

    # ════════════════════════════════════════════════════════
    # SECTION 2 — AI DETECTION
    # ════════════════════════════════════════════════════════
    story.append(draw_section_title("2.  AI Content Detection"))
    story.append(Spacer(1, 12))

    ai_score = float(analysis.ai_score or 0)
    ai_lbl, ai_col, ai_bg_c = ai_label(ai_score)

    ai_left = Table([
        [P(f"<b>{ai_score:.1f}%</b>",
           fontSize=36, fontName='Helvetica-Bold',
           textColor=ai_col, leading=40, alignment=TA_CENTER)],
        [P(f"<b>{ai_lbl}</b>",
           fontSize=9, fontName='Helvetica-Bold',
           textColor=ai_col, alignment=TA_CENTER)],
        [Spacer(1, 8)],
        [progress_bar(ai_score, width=5*cm, height=8, color=ai_col)],
    ], colWidths=[5*cm])
    ai_left.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), ai_bg_c),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('BOX', (0,0), (-1,-1), 1.5, ai_col),
    ]))

    ai_phrase_hits = getattr(analysis, 'ai_phrase_hits', 0) or 0
    uniformity     = getattr(analysis, 'uniformity_score', 0) or 0
    passive_ratio  = getattr(analysis, 'passive_ratio', 0) or 0

    ai_signals = [
        ("AI Phrase Count",       f"{ai_phrase_hits} phrases detected",   "Checks for 24 known AI writing phrases"),
        ("Sentence Uniformity",   f"{float(uniformity):.1f}%",            "AI writes uniformly-lengthed sentences"),
        ("Passive Voice Ratio",   f"{float(passive_ratio):.1f}%",         "AI overuses passive voice constructions"),
    ]
    ai_signal_rows = []
    for sig_name, sig_val, sig_desc in ai_signals:
        ai_signal_rows.append([
            P(f"<b>{sig_name}</b>", fontSize=9, textColor=C_TEXT, leading=13),
            P(sig_val, fontSize=9, fontName='Helvetica-Bold', textColor=ai_col, leading=13),
            P(sig_desc, fontSize=8, textColor=C_TEXT_LIGHT, leading=12),
        ])
    ai_right = Table(ai_signal_rows, colWidths=[4*cm, 2.5*cm, 4.5*cm])
    ai_right.setStyle(TableStyle([
        ('ROWBACKGROUNDS', (0,0), (-1,-1), [C_BG, C_WHITE]),
        ('TOPPADDING', (0,0), (-1,-1), 9),
        ('BOTTOMPADDING', (0,0), (-1,-1), 9),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('BOX', (0,0), (-1,-1), 0.5, C_BORDER),
        ('LINEBELOW', (0,0), (-1,-2), 0.5, C_BORDER),
    ]))

    ai_outer = Table([[ai_left, ai_right]], colWidths=[5.5*cm, 10.5*cm])
    ai_outer.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(ai_outer)
    story.append(Spacer(1, 24))

    # ════════════════════════════════════════════════════════
    # SECTION 3 — CONTENT QUALITY METRICS
    # ════════════════════════════════════════════════════════
    story.append(draw_section_title("3.  Content Quality Metrics"))
    story.append(Spacer(1, 12))

    quality_metrics = [
        ("Grammar",      float(analysis.grammar_score or 0),      False, getattr(analysis,'grammar_grade','') or ''),
        ("Readability",  float(analysis.readability_score or 0),   False, getattr(analysis,'readability_grade','') or ''),
        ("Coherence",    float(analysis.coherence_score or 0),     False, ''),
        ("Repetition",   float(analysis.repetition_density or 0),  True,  ''),
        ("Structure",    float(analysis.structural_score or 0),    False, getattr(analysis,'structural_label','') or ''),
    ]

    # Header
    qm_header = [
        P("<b>Metric</b>", fontSize=9, fontName='Helvetica-Bold', textColor=C_WHITE),
        P("<b>Score</b>",  fontSize=9, fontName='Helvetica-Bold', textColor=C_WHITE, alignment=TA_CENTER),
        P("<b>Progress</b>", fontSize=9, fontName='Helvetica-Bold', textColor=C_WHITE),
        P("<b>Rating</b>", fontSize=9, fontName='Helvetica-Bold', textColor=C_WHITE, alignment=TA_CENTER),
    ]
    qm_data = [qm_header]
    for m_name, m_val, m_inv, m_grade in quality_metrics:
        m_col = score_color(m_val, m_inv)
        m_lbl = score_label(m_val, m_inv)
        m_display = f"{m_val:.1f}%" if m_name != "Readability" else f"{m_val:.1f}"
        grade_txt  = f" · {m_grade}" if m_grade else ""
        qm_data.append([
            P(m_name, fontSize=9, textColor=C_TEXT, leading=13),
            P(f"<b>{m_display}</b>", fontSize=10, fontName='Helvetica-Bold',
              textColor=m_col, alignment=TA_CENTER, leading=13),
            progress_bar(m_val if not m_inv else 100-m_val, width=7*cm, height=7, color=m_col),
            P(f"<b>{m_lbl}</b>{grade_txt}",
              fontSize=8, fontName='Helvetica-Bold',
              textColor=m_col, alignment=TA_CENTER, leading=12),
        ])
    qm_table = Table(qm_data, colWidths=[3*cm, 2.5*cm, 7*cm, 3.5*cm])
    qm_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_GREEN),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [C_GREEN_PALE, C_WHITE]),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('LINEBELOW', (0,0), (-1,-2), 0.5, C_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(qm_table)
    story.append(Spacer(1, 24))

    # ════════════════════════════════════════════════════════
    # SECTION 4 — SENTENCE HIGHLIGHTING
    # ════════════════════════════════════════════════════════
    if analysis.highlighted_sentences:
        story.append(draw_section_title("4.  Sentence-Level Analysis"))
        story.append(Spacer(1, 8))

        flagged = [s for s in analysis.highlighted_sentences if s.get("highlighted")]
        total   = len(analysis.highlighted_sentences)
        clean   = total - len(flagged)

        story.append(P(
            f"<b>{total}</b> sentences analyzed. "
            f"<font color='#DC2626'><b>{len(flagged)} flagged</b></font> · "
            f"<font color='#2D6A2D'><b>{clean} clean</b></font>. "
            f"Sentences with ≥80% similarity shown in red, 55–79% in amber, below 55% in green.",
            fontSize=9, textColor=C_TEXT_MID, leading=14
        ))
        story.append(Spacer(1, 10))

        # Legend
        legend_data = [[
            P("■", fontSize=12, textColor=C_RED),
            P("<b>High Similarity (≥80%)</b> — Likely plagiarized", fontSize=8, textColor=C_TEXT_MID, leading=12),
            P("■", fontSize=12, textColor=C_AMBER),
            P("<b>Moderate (55–79%)</b> — Review needed", fontSize=8, textColor=C_TEXT_MID, leading=12),
            P("■", fontSize=12, textColor=C_GREEN),
            P("<b>Clean (&lt;55%)</b> — Original", fontSize=8, textColor=C_TEXT_MID, leading=12),
        ]]
        legend = Table(legend_data, colWidths=[0.5*cm, 4.5*cm, 0.5*cm, 4.5*cm, 0.5*cm, 4.5*cm])
        legend.setStyle(TableStyle([
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('TOPPADDING', (0,0), (-1,-1), 0),
            ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ]))
        story.append(legend)
        story.append(Spacer(1, 10))

        for i, sent in enumerate(analysis.highlighted_sentences):
            score    = float(sent.get("score", 0))
            text_val = (sent.get("text") or "").strip()
            if not text_val:
                continue

            if score >= 80:
                bg, border, label, label_col = C_RED_PALE, C_RED, f"HIGH  {score:.0f}%", C_RED
            elif score >= 55:
                bg, border, label, label_col = C_AMBER_PALE, C_AMBER, f"MOD  {score:.0f}%", C_AMBER
            else:
                bg, border, label, label_col = C_GREEN_PALE, C_GREEN, f"CLEAN  {score:.0f}%", C_GREEN

            row = Table([[
                P(text_val, fontSize=8.5, textColor=C_TEXT, leading=13),
                P(f"<b>{label}</b>", fontSize=7.5, fontName='Helvetica-Bold',
                  textColor=label_col, alignment=TA_CENTER, leading=12),
            ]], colWidths=[12.5*cm, 3.5*cm])
            row.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,-1), bg),
                ('TOPPADDING', (0,0), (-1,-1), 7),
                ('BOTTOMPADDING', (0,0), (-1,-1), 7),
                ('LEFTPADDING', (0,0), (-1,-1), 10),
                ('RIGHTPADDING', (0,0), (-1,-1), 8),
                ('LINEBEFORE', (0,0), (0,-1), 3, border),
                ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ]))
            story.append(row)
            story.append(Spacer(1, 3))

        story.append(Spacer(1, 20))

    # ════════════════════════════════════════════════════════
    # SECTION 5 — WEB MATCHES
    # ════════════════════════════════════════════════════════
    web_matches = getattr(analysis, 'web_matches', None) or []
    if web_matches:
        story.append(draw_section_title("5.  Live Web Search — Internet Sources Found"))
        story.append(Spacer(1, 8))
        story.append(P(
            f"Plagora searched the internet using DuckDuckGo and found "
            f"<b>{len(web_matches)} matching source(s)</b> online.",
            fontSize=9, textColor=C_TEXT_MID, leading=14
        ))
        story.append(Spacer(1, 10))

        web_header = [
            P("<b>#</b>",          fontSize=9, fontName='Helvetica-Bold', textColor=C_WHITE, alignment=TA_CENTER),
            P("<b>Source</b>",     fontSize=9, fontName='Helvetica-Bold', textColor=C_WHITE),
            P("<b>Similarity</b>", fontSize=9, fontName='Helvetica-Bold', textColor=C_WHITE, alignment=TA_CENTER),
        ]
        web_data = [web_header]
        for i, wm in enumerate(web_matches[:10], 1):
            sim   = float(wm.get("similarity", 0))
            title = wm.get("title") or wm.get("url", "Unknown Source")
            url   = wm.get("url", "")
            sim_col = score_color(sim, inverted=True)
            web_data.append([
                P(str(i), fontSize=9, textColor=C_TEXT_LIGHT, alignment=TA_CENTER, leading=13),
                Table([
                    [P(f"<b>{title[:70]}</b>", fontSize=8.5, textColor=C_TEXT, leading=12)],
                    [P(url[:80], fontSize=7.5, textColor=C_TEXT_LIGHT, leading=11)],
                ], colWidths=[11*cm]),
                P(f"<b>{sim:.1f}%</b>", fontSize=10, fontName='Helvetica-Bold',
                  textColor=sim_col, alignment=TA_CENTER, leading=13),
            ])
        web_table = Table(web_data, colWidths=[1*cm, 12*cm, 3*cm])
        web_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), C_GREEN),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [C_GREEN_PALE, C_WHITE]),
            ('TOPPADDING', (0,0), (-1,-1), 9),
            ('BOTTOMPADDING', (0,0), (-1,-1), 9),
            ('LEFTPADDING', (0,0), (-1,-1), 10),
            ('BOX', (0,0), (-1,-1), 1, C_BORDER),
            ('LINEBELOW', (0,0), (-1,-2), 0.5, C_BORDER),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ]))
        story.append(web_table)
        story.append(Spacer(1, 24))

    # ════════════════════════════════════════════════════════
    # SECTION 6 — IMPROVEMENT SUGGESTIONS
    # ════════════════════════════════════════════════════════
    if analysis.suggestions:
        sect_num = 6 if web_matches else 5
        story.append(draw_section_title(f"{sect_num}.  Improvement Suggestions"))
        story.append(Spacer(1, 10))

        sev_styles = {
            "high":    (C_RED,       C_RED_PALE,    "HIGH PRIORITY"),
            "medium":  (C_AMBER,     C_AMBER_PALE,  "MEDIUM"),
            "low":     (C_GREEN,     C_GREEN_PALE,  "LOW"),
            "success": (C_GREEN_MID, C_GREEN_TONAL, "✓"),
        }

        for sg in analysis.suggestions:
            sev     = sg.get("severity", "low")
            s_col, s_bg, s_label = sev_styles.get(sev, sev_styles["low"])
            title   = sg.get("title", "")
            message = sg.get("message", "")
            action  = sg.get("action", "")

            sugg_inner = Table([
                [
                    P(f"<b>{s_label}</b>",
                      fontSize=7.5, fontName='Helvetica-Bold',
                      textColor=C_WHITE, alignment=TA_CENTER),
                    Table([
                        [P(f"<b>{title}</b>",
                           fontSize=9.5, fontName='Helvetica-Bold',
                           textColor=s_col, leading=13)],
                        [P(message,
                           fontSize=8.5, textColor=C_TEXT_MID, leading=13)],
                        [P(f"<b>→ Action:</b> {action}",
                           fontSize=8.5, textColor=C_TEXT, leading=13)],
                    ], colWidths=[13*cm]),
                ]
            ], colWidths=[2*cm, 14*cm])
            sugg_inner.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (0,-1), s_col),
                ('BACKGROUND', (1,0), (1,-1), s_bg),
                ('TOPPADDING', (0,0), (-1,-1), 10),
                ('BOTTOMPADDING', (0,0), (-1,-1), 10),
                ('LEFTPADDING', (0,0), (-1,-1), 10),
                ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ]))
            story.append(sugg_inner)
            story.append(Spacer(1, 6))

        story.append(Spacer(1, 16))

    # ════════════════════════════════════════════════════════
    # FOOTER
    # ════════════════════════════════════════════════════════
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=1, color=C_GREEN_LIGHT))
    story.append(Spacer(1, 6))
    footer_table = Table([[
        P("<b>Plagora</b> — Intelligent Document Analysis System",
          fontSize=8.5, textColor=C_GREEN, leading=12),
        P(f"© {datetime.now().year}  ·  TKM College of Engineering  ·  Athulya S Suresh",
          fontSize=8, textColor=C_TEXT_LIGHT, alignment=TA_RIGHT, leading=12),
    ]], colWidths=[9*cm, 7*cm])
    footer_table.setStyle(TableStyle([
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(footer_table)

    doc.build(story)
    buffer.seek(0)
    return buffer
