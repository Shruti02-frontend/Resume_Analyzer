import spacy
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

nlp = spacy.load('en_core_web_sm')

# utils/analyzer.py (add inside)

def extract_experience(text):
    """
    Simple heuristic to extract years of experience from resume text.
    Looks for patterns like 'X years of experience' or 'X+ years'.
    """
    import re
    patterns = [
        r'(\d+)\+?\s*years?',
        r'experience\s*[>:]\s*(\d+)\+?\s*years?',
        r'(\d+)\s*years?\s*of\s*experience'
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1))
    return 0  # default if not found

def analyze_resume(resume_text, job_desc):
    doc = nlp(resume_text)
    # For demonstration, we treat entities labeled as ORG, PRODUCT, etc. as skills.
    # In practice, you'd use a custom skill entity recognizer.
    skills = [ent.text for ent in doc.ents if ent.label_ in ['ORG', 'PRODUCT', 'GPE']]  # example
    
    # Relevance scoring
    vectorizer = TfidfVectorizer()
    vectors = vectorizer.fit_transform([resume_text, job_desc])
    match_score = cosine_similarity(vectors[0], vectors[1])[0][0]
    
    return {
        'skills': list(set(skills))[:10],  # limit to 10 for display
        'match_score': round(match_score * 100, 1),
        'experience': extract_experience(resume_text)
    }



