from services.web_search import live_web_search
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

try:
    from sentence_transformers import SentenceTransformer
    _model = SentenceTransformer('all-MiniLM-L6-v2')
    SBERT_OK = True
except:
    SBERT_OK = False

def compute_web_similarity(text, web_results):
    """Compute TF-IDF similarity between submitted text and each web page."""
    if not web_results:
        return []

    scored = []
    for r in web_results:
        page_text = r["text"]
        if not page_text:
            continue
        try:
            vec = TfidfVectorizer(stop_words='english', max_features=5000)
            matrix = vec.fit_transform([text, page_text])
            sim = cosine_similarity(matrix[0:1], matrix[1:2]).flatten()[0]
            score = round(float(sim) * 100, 1)
        except:
            score = 0.0

        if score > 5:  # only include if meaningful similarity
            scored.append({
                "url": r["url"],
                "title": r["title"],
                "similarity": score,
                "query": r["query"]
            })

    # Sort by similarity descending
    scored.sort(key=lambda x: x["similarity"], reverse=True)
    return scored[:5]  # top 5 matches

def run_web_analysis(text):
    """Full web search + similarity pipeline."""
    try:
        web_results = live_web_search(text)
        matches = compute_web_similarity(text, web_results)
        web_score = max((m["similarity"] for m in matches), default=0.0)
        return {
            "web_matches": matches,
            "web_score": web_score,
            "web_searched": True
        }
    except Exception as e:
        return {
            "web_matches": [],
            "web_score": 0.0,
            "web_searched": False
        }