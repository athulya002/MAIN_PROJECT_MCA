from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from uuid import UUID

class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: Optional[str] = None
    role: str = "client"

class UserOut(BaseModel):
    id: UUID
    email: str
    username: str
    full_name: Optional[str]
    role: str
    is_active: bool
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str

class SubmissionOut(BaseModel):
    id: UUID
    title: Optional[str] = None
    word_count: Optional[int] = None
    status: str
    created_at: Optional[Any] = None
    # reviewer fields — populated by join query
    username: Optional[str] = None
    plagiarism_label: Optional[str] = None
    ai_score: Optional[float] = None
    overall_score: Optional[float] = None
    class Config:
        from_attributes = True

class AnalysisOut(BaseModel):
    id: UUID
    submission_id: UUID
    overall_score: Optional[float]
    plagiarism_score: Optional[float]
    plagiarism_label: Optional[str]
    tfidf_score: Optional[float]
    ngram_score: Optional[float]
    sbert_score: Optional[float]
    grammar_score: Optional[float]
    grammar_errors_count: Optional[int]
    readability_score: Optional[float]
    readability_grade: Optional[str]
    coherence_score: Optional[float]
    repetition_density: Optional[float]
    structural_score: Optional[float]
    structural_label: Optional[str]
    corpus_similarity_score: Optional[float]
    sentiment_label: Optional[str]
    sentiment_score: Optional[float]
    ai_score: Optional[float]
    ai_label: Optional[str]
    keyword_density: Optional[dict]
    highlighted_sentences: Optional[List[Any]] = None
    suggestions: Optional[List[Any]] = None
    web_matches: Optional[List[Any]] = None
    web_score: Optional[float] = None
    class Config:
        from_attributes = True

class CorpusDocumentCreate(BaseModel):
    title: str
    content: str
    source: Optional[str] = None
    category: Optional[str] = None