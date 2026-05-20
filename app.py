from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import requests
import os

load_dotenv()
api_key = os.getenv("OPENROUTER_API_KEY")

app = Flask(__name__)
CORS(app)

@app.route("/generate-questions", methods=["POST"])
def generate_questions():
    job_description = request.json["job_description"]
    
    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers={"Authorization": f"Bearer {api_key}"},
        json={
            "model": "openrouter/free",
            "messages": [
                {"role": "system", "content": "You are an expert interviewer. Generate exactly 5 interview questions based on the job description provided. Return ONLY a JSON array of 5 strings, no other text. Example: [\"Question 1?\", \"Question 2?\"]"},
                {"role": "user", "content": f"Job description: {job_description}"}
            ]
        }
    )
    
    content = response.json()["choices"][0]["message"]["content"]
    import json
    questions = json.loads(content)
    return jsonify({"questions": questions})

@app.route("/evaluate-answer", methods=["POST"])
def evaluate_answer():
    question = request.json["question"]
    answer = request.json["answer"]
    job_description = request.json["job_description"]
    
    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers={"Authorization": f"Bearer {api_key}"},
        json={
            "model": "openrouter/free",
            "messages": [
                {"role": "system", "content": "You are an expert interview coach. Evaluate the candidate's answer. Be specific, encouraging but honest. Keep feedback under 100 words."},
                {"role": "user", "content": f"Job: {job_description}\nQuestion: {question}\nAnswer: {answer}\n\nGive feedback on this answer."}
            ]
        }
    )
    
    feedback = response.json()["choices"][0]["message"]["content"]
    return jsonify({"feedback": feedback})

if __name__ == "__main__":
    app.run(debug=True, port=5002)