from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models.models import User, CorpusDocument
from schemas.schemas import UserOut, CorpusDocumentCreate
from database import get_db
from dependencies import require_role

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/users", response_model=list[UserOut])
async def list_users(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_role(["admin"]))
):
    result = await db.execute(select(User))
    return result.scalars().all()

@router.patch("/users/{user_id}/role")
async def change_role(
    user_id: str,
    new_role: str,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_role(["admin"]))
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar()
    if not user:
        raise HTTPException(404, "User not found")
    user.role = new_role
    await db.commit()
    return {"message": f"Role updated to {new_role}"}

@router.post("/corpus")
async def add_corpus(
    data: CorpusDocumentCreate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_role(["admin", "reviewer"]))
):
    doc = CorpusDocument(
        title=data.title,
        content=data.content,
        source=data.source,
        category=data.category,
        word_count=len(data.content.split()),
        uploaded_by=current_user.id
    )
    db.add(doc)
    await db.commit()
    return {"message": "Corpus document added successfully"}

@router.get("/corpus")
async def list_corpus(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_role(["admin", "reviewer"]))
):
    result = await db.execute(select(CorpusDocument))
    docs = result.scalars().all()
    return [{"id": str(d.id), "title": d.title, "category": d.category, "word_count": d.word_count} for d in docs]

@router.delete("/corpus/{corpus_id}")
async def delete_corpus(
    corpus_id: str,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_role(["admin"]))
):
    result = await db.execute(select(CorpusDocument).where(CorpusDocument.id == corpus_id))
    doc = result.scalar()
    if not doc:
        raise HTTPException(404, "Corpus document not found")
    await db.delete(doc)
    await db.commit()
    return {"message": "Deleted successfully"}

@router.post("/corpus/upload")
async def upload_corpus_file(
    file: UploadFile = File(...),
    category: str = Form(None),
    source: str = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_role(["admin", "reviewer"]))
):
    import io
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
        raise HTTPException(400, "Unsupported file type")
    
    text = text.replace("\x00", " ")
    text = "".join(c for c in text if c.isprintable() or c in "\n\t ")
    
    if not text.strip():
        raise HTTPException(400, "Could not extract text from file")
    
    doc = CorpusDocument(
        title=file.filename,
        content=text.strip(),
        source=source or file.filename,
        category=category,
        word_count=len(text.split()),
        uploaded_by=current_user.id
    )
    db.add(doc)
    await db.commit()
    return {"message": f"'{file.filename}' added to corpus successfully", "word_count": len(text.split())}