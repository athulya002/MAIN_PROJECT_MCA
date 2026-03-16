CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TYPE user_role AS ENUM ('admin', 'teacher', 'student', 'editor');
CREATE TYPE submission_status AS ENUM ('pending', 'processing', 'completed', 'failed');
CREATE TYPE severity_level AS ENUM ('low', 'medium', 'high', 'critical');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    hashed_password TEXT NOT NULL,
    full_name VARCHAR(200),
    role user_role NOT NULL DEFAULT 'student',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE corpus_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    source VARCHAR(300),
    category VARCHAR(100),
    word_count INTEGER,
    uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_corpus_fts ON corpus_documents USING gin(to_tsvector('english', content));
CREATE INDEX idx_corpus_trgm ON corpus_documents USING gin(content gin_trgm_ops);

CREATE TABLE submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500),
    original_text TEXT NOT NULL,
    word_count INTEGER,
    status submission_status DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE analysis_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
    overall_score NUMERIC(5,2),
    plagiarism_score NUMERIC(5,2),
    plagiarism_label VARCHAR(50),
    grammar_score NUMERIC(5,2),
    grammar_errors_count INTEGER DEFAULT 0,
    readability_score NUMERIC(5,2),
    readability_grade VARCHAR(50),
    avg_sentence_length NUMERIC(5,2),
    corpus_similarity_score NUMERIC(5,2),
    top_matching_corpus_id UUID REFERENCES corpus_documents(id),
    sentiment_label VARCHAR(20),
    sentiment_score NUMERIC(5,2),
    keyword_density JSONB,
    analyzed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE grammar_issues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
    issue_type VARCHAR(100),
    severity severity_level DEFAULT 'low',
    original_text VARCHAR(500),
    suggestion VARCHAR(500),
    char_offset_start INTEGER,
    char_offset_end INTEGER
);

CREATE TABLE plagiarism_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
    corpus_document_id UUID REFERENCES corpus_documents(id),
    matched_text TEXT,
    similarity_percent NUMERIC(5,2)
);

CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    target_table VARCHAR(100),
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_submissions_updated BEFORE UPDATE ON submissions FOR EACH ROW EXECUTE FUNCTION update_updated_at();