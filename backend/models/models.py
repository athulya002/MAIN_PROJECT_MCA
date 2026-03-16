from sqlalchemy import Column, String, Boolean, Text, Integer, Float, Numeric, ForeignKey, JSON, TIMESTAMP
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
import uuid

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False)
    username = Column(String(100), unique=True, nullable=False)
    hashed_password = Column(Text, nullable=False)
    full_name = Column(String(200))
    role = Column(String(20), default="client")
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP, server_default=func.now())

class CorpusDocument(Base):
    __tablename__ = "corpus_documents"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(500), nullable=False)
    content = Column(Text, nullable=False)
    source = Column(String(300))
    category = Column(String(100))
    word_count = Column(Integer)
    uploaded_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    created_at = Column(TIMESTAMP, server_default=func.now())

class Submission(Base):
    __tablename__ = "submissions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String(500))
    original_text = Column(Text, nullable=False)
    word_count = Column(Integer)
    status = Column(String(20), default="pending")
    created_at = Column(TIMESTAMP, server_default=func.now())

class AnalysisResult(Base):
    __tablename__ = "analysis_results"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    submission_id = Column(UUID(as_uuid=True), ForeignKey("submissions.id"), nullable=False)
    overall_score = Column(Numeric(5, 2))
    plagiarism_score = Column(Numeric(5, 2))
    plagiarism_label = Column(String(50))
    tfidf_score = Column(Numeric(5, 2))
    ngram_score = Column(Numeric(5, 2))
    sbert_score = Column(Numeric(5, 2))
    grammar_score = Column(Numeric(5, 2))
    grammar_errors_count = Column(Integer, default=0)
    readability_score = Column(Numeric(5, 2))
    readability_grade = Column(String(50))
    coherence_score = Column(Numeric(5, 2))
    repetition_density = Column(Numeric(5, 2))
    structural_score = Column(Numeric(5, 2))
    structural_label = Column(String(50))
    corpus_similarity_score = Column(Numeric(5, 2))
    sentiment_label = Column(String(20))
    sentiment_score = Column(Numeric(5, 2))
    ai_score = Column(Numeric(5, 2))
    ai_label = Column(String(100))
    keyword_density = Column(JSON)
    highlighted_sentences = Column(JSON)
    web_matches = Column(JSON, default=list)
    web_score = Column(Float, default=0.0)
    suggestions = Column(JSON)
    analyzed_at = Column(TIMESTAMP, server_default=func.now())