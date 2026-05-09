import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai  # Ensure you're using 'google-genai'
from utils.parser import extract_text
from utils.analyzer import analyze_resume

load_dotenv()
app = Flask(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
client = None

# Using the exact name from your "Available models" list
CHOSEN_MODEL = "gemini-2.5-flash" 

if GEMINI_API_KEY:
    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        print(f"--- Gemini Client initialized with {CHOSEN_MODEL} ---")
    except Exception as e:
        print(f"Failed to initialize Gemini Client: {e}")
else:
    print("Warning: GEMINI_API_KEY not set.")

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze():
    file = request.files['resume']
    job_desc = request.form['job_desc']
    text = extract_text(file)
    results = analyze_resume(text, job_desc)
    return jsonify(results)

# @app.route('/chat', methods=['POST'])
# def chat():
#     if not client:
#         return jsonify({'error': 'AI Client not initialized'}), 503
        
#     data = request.get_json()
#     user_message = data.get('message', '')
#     context = data.get('context', '')

#     prompt = f"""You are an expert career advisor. 
#     Analyze the following resume details and answer the user's question.
    
#     Resume Analysis: {context}
#     User Question: {user_message}"""
    
#     try:
#         # Use the confirmed model name here
#         response = client.models.generate_content(
#             model=CHOSEN_MODEL,
#             contents=prompt
#         )
#         return jsonify({'reply': response.text})
#     except Exception as e:
#         print(f"Chat error: {e}")
#         return jsonify({'error': str(e)}), 500

@app.route('/chat', methods=['POST'])
def chat():
    if not client:
        return jsonify({'error': 'AI Client not initialized'}), 503
        
    data = request.get_json()
    user_message = data.get('message', '')
    context = data.get('context', '')

    # --- STRONGER SYSTEM INSTRUCTIONS ---
    # We tell the AI exactly how to behave here.
    system_instruction = """
    You are a professional Career Assistant. 
    Rules:
    1. Only answer the SPECIFIC question asked by the user.
    2. Do NOT summarize the entire resume unless the user asks for a summary.
    3. Use a friendly, conversational tone.
    4. Keep answers short and direct (under 3 sentences unless more detail is required).
    5. If the user asks something unrelated to the resume or careers, politely steer them back.
    """

    # Combine the instruction, the resume data, and the question
    full_prompt = f"{system_instruction}\n\nRESUME DATA FOR REFERENCE:\n{context}\n\nUSER QUESTION: {user_message}"
    
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash", # Or gemini-flash-latest
            contents=full_prompt
        )
        return jsonify({'reply': response.text})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)