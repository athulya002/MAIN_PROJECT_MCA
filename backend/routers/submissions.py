from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
import io
from datetime import datetime
from models.models import Submission, AnalysisResult, CorpusDocument, User
from schemas.schemas import SubmissionOut, AnalysisOut
from services.nlp_service import full_analysis
from services.web_similarity import run_web_analysis
from database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/submissions", tags=["Submissions"])


async def extract_text(file: UploadFile) -> str:
    content = await file.read()
    filename = file.filename.lower()
    if filename.endswith(".pdf"):
        import PyPDF2
        reader = PyPDF2.PdfReader(io.BytesIO(content))
        text = " ".join(page.extract_text() or "" for page in reader.pages)
    elif filename.endswith(".docx"):
        import docx
        doc = docx.Document(io.BytesIO(content))
        text = " ".join(p.text for p in doc.paragraphs)
    elif filename.endswith(".txt"):
        text = content.decode("utf-8", errors="ignore")
    else:
        raise HTTPException(400, "Unsupported file type. Use PDF, DOCX or TXT.")
    text = text.replace("\x00", " ")
    text = "".join(c for c in text if c.isprintable() or c in "\n\t ")
    return text.strip()


@router.post("/upload", response_model=SubmissionOut)
async def upload_file(
    file: UploadFile = File(...),
    title: str = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user)
):
    text = await extract_text(file)
    if not text.strip():
        raise HTTPException(400, "Could not extract text from file")
    return await _create_and_analyze(title or file.filename, text, db, current_user)


@router.post("/", response_model=SubmissionOut)
async def create_submission(
    title: str = Form(None),
    original_text: str = Form(...),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return await _create_and_analyze(title, original_text, db, current_user)


async def _create_and_analyze(title, text, db, current_user):
    sub = Submission(
        user_id=current_user.id,
        title=title,
        original_text=text,
        word_count=len(text.split()),
        status="processing",
        review_status="pending",
    )
    db.add(sub)
    await db.commit()
    await db.refresh(sub)

    corpus_result = await db.execute(select(CorpusDocument.content))
    corpus_texts = [row[0] for row in corpus_result.fetchall()]

    analysis = full_analysis(text, corpus_texts)
    web_analysis = run_web_analysis(text)

    result = AnalysisResult(
        submission_id=sub.id,
        overall_score=analysis["overall_score"],
        plagiarism_score=analysis["plagiarism_score"],
        plagiarism_label=analysis["plagiarism_label"],
        tfidf_score=analysis["tfidf_score"],
        ngram_score=analysis["ngram_score"],
        sbert_score=analysis["sbert_score"],
        grammar_score=analysis["grammar_score"],
        grammar_errors_count=analysis["grammar_errors_count"],
        readability_score=analysis["readability_score"],
        readability_grade=analysis["readability_grade"],
        coherence_score=analysis["coherence_score"],
        repetition_density=analysis["repetition_density"],
        structural_score=analysis["structural_score"],
        structural_label=analysis["structural_label"],
        corpus_similarity_score=analysis["corpus_similarity_score"],
        sentiment_label=analysis["sentiment_label"],
        sentiment_score=analysis.get("sentiment_score", 0),
        ai_score=analysis["ai_score"],
        ai_label=analysis["ai_label"],
        keyword_density=analysis["keyword_density"],
        highlighted_sentences=analysis.get("highlighted_sentences", []),
        suggestions=analysis.get("suggestions", []),
        web_matches=web_analysis.get("web_matches", []),
        web_score=web_analysis.get("web_score", 0.0),
    )
    db.add(result)
    sub.status = "completed"
    await db.commit()
    return sub


@router.get("/{submission_id}/analysis", response_model=AnalysisOut)
async def get_analysis(
    submission_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user)
):
    result = await db.execute(
        select(AnalysisResult).where(AnalysisResult.submission_id == submission_id)
    )
    analysis = result.scalar()
    if not analysis:
        raise HTTPException(404, "Analysis not found")
    return analysis


@router.get("/", response_model=list[SubmissionOut])
async def list_submissions(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role in ("admin", "reviewer", "editor"):
        # Reviewer only sees clients assigned to them
        query = (
            select(Submission, User.username,
                   AnalysisResult.plagiarism_label,
                   AnalysisResult.ai_score,
                   AnalysisResult.overall_score)
            .join(User, Submission.user_id == User.id)
            .outerjoin(AnalysisResult, AnalysisResult.submission_id == Submission.id)
            .order_by(Submission.created_at.desc())
        )
        # Reviewer only sees their assigned clients
        if current_user.role == "reviewer":
            query = query.where(User.reviewer_id == current_user.id)

        rows = await db.execute(query)
        results = []
        for row in rows.all():
            sub, username, plag_label, ai_score, overall_score = row
            results.append(SubmissionOut(
                id=sub.id,
                title=sub.title,
                word_count=sub.word_count,
                status=sub.status,
                created_at=sub.created_at,
                username=username,
                plagiarism_label=plag_label,
                ai_score=ai_score,
                overall_score=overall_score,
                review_status=sub.review_status,
                review_comment=sub.review_comment,
            ))
        return results
    else:
        result = await db.execute(
            select(Submission)
            .where(Submission.user_id == current_user.id)
            .order_by(Submission.created_at.desc())
        )
        subs = result.scalars().all()
        return [SubmissionOut(
            id=s.id,
            title=s.title,
            word_count=s.word_count,
            status=s.status,
            created_at=s.created_at,
            review_status=s.review_status,
            review_comment=s.review_comment,
        ) for s in subs]


# ✅ NEW — Reviewer approves or rejects a submission
@router.patch("/{submission_id}/review")
async def review_submission(
    submission_id: UUID,
    action: str = Form(...),          # "approved" or "rejected"
    comment: str = Form(None),        # rejection reason (optional for approve)
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role not in ("reviewer", "admin"):
        raise HTTPException(403, "Only reviewers and admins can review submissions")

    if action not in ("approved", "rejected"):
        raise HTTPException(400, "Action must be 'approved' or 'rejected'")

    if action == "rejected" and not comment:
        raise HTTPException(400, "Rejection reason is required")

    result = await db.execute(
        select(Submission).where(Submission.id == submission_id)
    )
    sub = result.scalar()
    if not sub:
        raise HTTPException(404, "Submission not found")

    # Check reviewer is assigned to this client
    if current_user.role == "reviewer":
        client_result = await db.execute(
            select(User).where(User.id == sub.user_id)
        )
        client = client_result.scalar()
        if not client or client.reviewer_id != current_user.id:
            raise HTTPException(403, "You are not assigned to this client")

    sub.review_status  = action
    sub.review_comment = comment or ""
    sub.reviewed_by    = current_user.id
    sub.reviewed_at    = datetime.utcnow()

    await db.commit()
    return {
        "message": f"Submission {action} successfully",
        "submission_id": str(submission_id),
        "review_status": action,
        "review_comment": comment,
    }