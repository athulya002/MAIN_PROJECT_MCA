import nltk
import textstat
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from collections import Counter
import numpy as np

nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('punkt_tab', quiet=True)
from nltk.corpus import stopwords
from nltk.tokenize import sent_tokenize, word_tokenize

STOPWORDS = set(stopwords.words('english'))

try:
    from sentence_transformers import SentenceTransformer
    SBERT_MODEL = SentenceTransformer('all-MiniLM-L6-v2')
    SBERT_AVAILABLE = True
except Exception as e:
    SBERT_AVAILABLE = False

def count_words(text):
    return len(text.strip().split())

def tfidf_similarity(text, corpus_texts):
    if not corpus_texts:
        return {"tfidf_score": 0.0, "top_match_index": None}
    docs = [text] + corpus_texts
    vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
    try:
        matrix = vectorizer.fit_transform(docs)
        sims = cosine_similarity(matrix[0:1], matrix[1:]).flatten()
        top_idx = int(sims.argmax())
        return {"tfidf_score": round(float(sims[top_idx]) * 100, 2), "top_match_index": top_idx}
    except:
        return {"tfidf_score": 0.0, "top_match_index": None}

def ngram_similarity(text, corpus_texts, n=4):
    if not corpus_texts:
        return 0.0
    def get_ngrams(t, n):
        words = t.lower().split()
        return set(tuple(words[i:i+n]) for i in range(len(words) - n + 1))
    text_ngrams = get_ngrams(text, n)
    if not text_ngrams:
        return 0.0
    max_overlap = 0.0
    for ct in corpus_texts:
        cg = get_ngrams(ct, n)
        if cg:
            max_overlap = max(max_overlap, len(text_ngrams & cg) / len(text_ngrams))
    return round(max_overlap * 100, 2)

def sbert_similarity(text, corpus_texts):
    if not SBERT_AVAILABLE or not corpus_texts:
        return {"sbert_score": 0.0}
    try:
        all_texts = [text] + corpus_texts
        embeddings = SBERT_MODEL.encode(all_texts, convert_to_numpy=True)
        sims = cosine_similarity([embeddings[0]], embeddings[1:]).flatten()
        return {"sbert_score": round(float(sims.max()) * 100, 2)}
    except:
        return {"sbert_score": 0.0}

def compute_plagiarism(text, corpus_texts):
    tfidf = tfidf_similarity(text, corpus_texts)
    ngram = ngram_similarity(text, corpus_texts)
    sbert = sbert_similarity(text, corpus_texts)

    tfidf_score = tfidf["tfidf_score"]
    ngram_score = ngram
    sbert_score = sbert["sbert_score"]

    # Each algorithm runs independently — best score wins
    scores = {
        "TF-IDF": tfidf_score,
        "N-gram": ngram_score,
        "SBERT":  sbert_score,
    }

    plagiarism_score = round(min(max(scores.values()), 100), 2)
    best_algorithm   = max(scores, key=scores.get)

    if plagiarism_score < 15:   label = "clean"
    elif plagiarism_score < 40: label = "low"
    elif plagiarism_score < 70: label = "medium"
    else:                       label = "high"

    return {
        "plagiarism_score":        plagiarism_score,
        "plagiarism_label":        label,
        "tfidf_score":             tfidf_score,
        "ngram_score":             ngram_score,
        "sbert_score":             sbert_score,
        "best_algorithm":          best_algorithm,
        "corpus_similarity_score": plagiarism_score,
        "top_match_index":         tfidf["top_match_index"],
    }

def get_highlighted_sentences(text, corpus_texts, threshold=0.55):
    sentences = sent_tokenize(text)
    if not sentences or not corpus_texts:
        return [{"text": s, "highlighted": False, "score": 0.0} for s in sentences]
    results = []
    if SBERT_AVAILABLE:
        try:
            sent_emb = SBERT_MODEL.encode(sentences, convert_to_numpy=True)
            corp_emb = SBERT_MODEL.encode(corpus_texts, convert_to_numpy=True)
            sims = cosine_similarity(sent_emb, corp_emb)
            for i, sentence in enumerate(sentences):
                max_sim = float(sims[i].max())
                results.append({"text": sentence, "highlighted": max_sim >= threshold, "score": round(max_sim * 100, 1)})
        except:
            results = [{"text": s, "highlighted": False, "score": 0.0} for s in sentences]
    else:
        for sentence in sentences:
            try:
                docs = [sentence] + corpus_texts
                vec = TfidfVectorizer(stop_words='english')
                mat = vec.fit_transform(docs)
                sims = cosine_similarity(mat[0:1], mat[1:]).flatten()
                max_sim = float(sims.max())
                results.append({"text": sentence, "highlighted": max_sim >= threshold, "score": round(max_sim * 100, 1)})
            except:
                results.append({"text": sentence, "highlighted": False, "score": 0.0})
    return results

def compute_readability(text):
    score = textstat.flesch_reading_ease(text)
    if score >= 70: grade = "easy"
    elif score >= 50: grade = "medium"
    else: grade = "hard"
    sentences = sent_tokenize(text)
    words = word_tokenize(text)
    return {
        "readability_score": round(max(0, min(score, 100)), 2),
        "readability_grade": grade,
        "avg_sentence_length": round(len(words) / max(len(sentences), 1), 2),
        "avg_word_length": round(sum(len(w) for w in words if w.isalpha()) / max(len(words), 1), 2),
    }

def compute_repetition(text):
    words = [w.lower() for w in word_tokenize(text) if w.isalpha() and w.lower() not in STOPWORDS]
    if not words:
        return {"repetition_density": 0.0}
    counts = Counter(words)
    repeated = sum(1 for w, c in counts.items() if c > 1)
    return {"repetition_density": round((repeated / len(counts)) * 100, 2)}

def compute_coherence(text):
    sentences = sent_tokenize(text)
    if len(sentences) < 2:
        return {"coherence_score": 100.0}
    if SBERT_AVAILABLE:
        try:
            embeddings = SBERT_MODEL.encode(sentences, convert_to_numpy=True)
            sims = [float(cosine_similarity([embeddings[i]], [embeddings[i+1]])[0][0]) for i in range(len(embeddings) - 1)]
            return {"coherence_score": round(float(np.mean(sims)) * 100, 2)}
        except:
            return {"coherence_score": 70.0}
    else:
        sims = []
        for i in range(len(sentences) - 1):
            w1 = set(sentences[i].lower().split())
            w2 = set(sentences[i+1].lower().split())
            sims.append(len(w1 & w2) / max(len(w1 | w2), 1))
        return {"coherence_score": round(float(np.mean(sims)) * 100, 2) if sims else 70.0}

def compute_structural_consistency(text):
    sentences = sent_tokenize(text)
    if not sentences:
        return {"structural_score": 0.0, "structural_label": "unknown"}
    lengths = [len(s.split()) for s in sentences]
    avg = sum(lengths) / len(lengths)
    variance = sum((l - avg) ** 2 for l in lengths) / len(lengths)
    consistency = max(0, round(100 - min(variance, 100), 2))
    label = "consistent" if consistency >= 70 else "moderate" if consistency >= 40 else "inconsistent"
    return {"structural_score": consistency, "structural_label": label}

def compute_keyword_density(text, top_n=10):
    words = [w.lower() for w in word_tokenize(text) if w.isalpha() and w.lower() not in STOPWORDS]
    return dict(Counter(words).most_common(top_n))

def compute_sentiment(text):
    positive_words = {"good","great","excellent","amazing","wonderful","best","love","happy","fantastic","outstanding","brilliant"}
    negative_words = {"bad","terrible","awful","worst","hate","poor","horrible","disappointing","useless","wrong","failure"}
    words = set(text.lower().split())
    pos = len(words & positive_words)
    neg = len(words & negative_words)
    if pos > neg: label, score = "positive", min(100, pos * 20)
    elif neg > pos: label, score = "negative", min(100, neg * 20)
    else: label, score = "neutral", 50
    return {"sentiment_label": label, "sentiment_score": float(score)}

def detect_ai_content(text):
    sentences = sent_tokenize(text)
    ai_phrases = ["it is important to note","it is worth noting","in conclusion","furthermore","moreover","in summary","to summarize","it is essential","plays a crucial role","in today's world","in the realm of","it is imperative","this essay will","delve into","shed light on","it goes without saying","needless to say","as previously mentioned","in other words","based on the above","it can be concluded","as a result of","it is clear that","one can argue","this demonstrates that"]
    ltext = text.lower()
    ai_phrase_hits = sum(1 for p in ai_phrases if p in ltext)
    sent_lengths = [len(s.split()) for s in sentences if len(s.split()) > 3]
    uniformity_score = max(0, 100 - sum((l - sum(sent_lengths)/len(sent_lengths))**2 for l in sent_lengths)/len(sent_lengths)) if sent_lengths else 0
    words = word_tokenize(text.lower())
    passive_ratio = (sum(1 for w in words if w in ["is","are","was","were","be","been","being"]) / max(len(words), 1)) * 100
    ai_score = round(min(min(ai_phrase_hits * 12, 60) + min(uniformity_score * 0.2, 20) + min(passive_ratio * 0.5, 20), 98), 2)
    if ai_score < 20: label = "Likely Human"
    elif ai_score < 50: label = "Possibly AI-Assisted"
    elif ai_score < 75: label = "Likely AI-Generated"
    else: label = "Almost Certainly AI-Generated"
    return {"ai_score": ai_score, "ai_label": label, "ai_phrase_hits": ai_phrase_hits}

def generate_suggestions(analysis):
    suggestions = []
    if analysis["plagiarism_score"] > 40:
        suggestions.append({"type": "plagiarism", "severity": "high", "title": "High Similarity Detected", "message": f"Your document has {analysis['plagiarism_score']:.1f}% similarity with corpus documents.", "action": "Rewrite flagged sentences in your own words. Use paraphrasing and cite sources properly."})
    elif analysis["plagiarism_score"] > 15:
        suggestions.append({"type": "plagiarism", "severity": "medium", "title": "Moderate Similarity Found", "message": f"Some sentences closely match reference documents ({analysis['plagiarism_score']:.1f}% similarity).", "action": "Review highlighted sentences and consider rephrasing them to improve originality."})
    if analysis.get("ai_score", 0) > 50:
        suggestions.append({"type": "ai", "severity": "high", "title": "AI-Generated Content Detected", "message": f"The text shows strong AI writing patterns ({analysis['ai_score']:.1f}% AI probability).", "action": "Add personal insights, specific examples, and vary sentence structure to make content more authentic."})
    elif analysis.get("ai_score", 0) > 25:
        suggestions.append({"type": "ai", "severity": "medium", "title": "Possible AI Assistance Detected", "message": "Some AI writing patterns were detected.", "action": "Add more personal voice, concrete examples, and avoid generic transitional phrases."})
    if analysis["readability_score"] < 30:
        suggestions.append({"type": "readability", "severity": "high", "title": "Text is Very Difficult to Read", "message": f"Flesch readability score is {analysis['readability_score']:.1f} (very hard).", "action": "Break long sentences into shorter ones. Use simpler words where possible. Aim for sentences under 20 words."})
    elif analysis["readability_score"] < 50:
        suggestions.append({"type": "readability", "severity": "medium", "title": "Readability Needs Improvement", "message": f"Readability score is {analysis['readability_score']:.1f} (difficult).", "action": "Simplify complex sentence structures. Replace technical jargon with plain language where appropriate."})
    if analysis.get("coherence_score", 100) < 40:
        suggestions.append({"type": "coherence", "severity": "high", "title": "Poor Document Coherence", "message": f"Coherence score is {analysis.get('coherence_score', 0):.1f}%.", "action": "Add transition phrases between sentences. Ensure each paragraph has a clear topic sentence."})
    elif analysis.get("coherence_score", 100) < 60:
        suggestions.append({"type": "coherence", "severity": "medium", "title": "Coherence Could Be Improved", "message": "Some sections lack smooth transitions.", "action": "Use linking words like 'however', 'therefore', 'in addition' to connect ideas better."})
    if analysis.get("repetition_density", 0) > 60:
        suggestions.append({"type": "repetition", "severity": "medium", "title": "High Word Repetition", "message": f"Repetition density is {analysis.get('repetition_density', 0):.1f}%.", "action": "Use synonyms and varied vocabulary. Check for repeated phrases and replace with alternatives."})
    if analysis["grammar_errors_count"] > 5:
        suggestions.append({"type": "grammar", "severity": "high", "title": "Multiple Grammar Issues", "message": f"{analysis['grammar_errors_count']} potential grammar issues detected.", "action": "Check sentence capitalization and ensure all sentences are complete."})
    if not suggestions:
        suggestions.append({"type": "success", "severity": "low", "title": "Great Work!", "message": "Your document scores well across all metrics.", "action": "Keep maintaining high standards for originality, readability, and coherence."})
    return suggestions

def full_analysis(text, corpus_texts):
    readability = compute_readability(text)
    keywords = compute_keyword_density(text)
    sentiment = compute_sentiment(text)
    plagiarism = compute_plagiarism(text, corpus_texts)
    repetition = compute_repetition(text)
    coherence = compute_coherence(text)
    structural = compute_structural_consistency(text)
    ai = detect_ai_content(text)
    highlighted = get_highlighted_sentences(text, corpus_texts)
    sentences = sent_tokenize(text)
    grammar_errors = sum(1 for s in sentences if len(s.split()) < 2)
    grammar_score = max(0, 100 - (grammar_errors / max(len(sentences), 1)) * 100)
    result = {
        "overall_score": 0,
        **plagiarism,
        "grammar_score": round(grammar_score, 2),
        "grammar_errors_count": grammar_errors,
        **readability,
        **sentiment,
        **repetition,
        **coherence,
        **structural,
        **ai,
        "keyword_density": keywords,
        "word_count": count_words(text),
        "highlighted_sentences": highlighted,
    }
    result["suggestions"] = generate_suggestions(result)
    overall = round(
        (grammar_score * 0.15) +
        (min(max(readability["readability_score"], 0), 100) * 0.15) +
        ((100 - plagiarism["plagiarism_score"]) * 0.25) +
        (coherence["coherence_score"] * 0.20) +
        (structural["structural_score"] * 0.10) +
        ((100 - repetition["repetition_density"]) * 0.15), 2)
    result["overall_score"] = max(0, min(overall, 100))
    return result