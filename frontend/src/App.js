import { useState } from "react";
import "./App.css";

function App() {
  const [jobDescription, setJobDescription] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("input"); // input, interview, done

  const generateQuestions = async () => {
    if (!jobDescription.trim()) return;
    setLoading(true);
    const response = await fetch("http://localhost:5002/generate-questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_description: jobDescription }),
    });
    const data = await response.json();
    setQuestions(data.questions);
    setStage("interview");
    setLoading(false);
  };

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    const response = await fetch("http://localhost:5002/evaluate-answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: questions[currentQuestion],
        answer: answer,
        job_description: jobDescription,
      }),
    });
    const data = await response.json();
    setFeedbacks((prev) => [...prev, { question: questions[currentQuestion], answer, feedback: data.feedback }]);
    setAnswer("");
    setLoading(false);

    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      setStage("done");
    }
  };

  const restart = () => {
    setJobDescription("");
    setQuestions([]);
    setCurrentQuestion(0);
    setAnswer("");
    setFeedbacks([]);
    setStage("input");
  };

  return (
    <div className="wrapper">
      <div className="container">
        <div className="header">
          <span className="icon">🎯</span>
          <div>
            <div className="title">AI Interview Coach</div>
            <div className="subtitle">Practice and get real feedback</div>
          </div>
        </div>

        <div className="content">
          {stage === "input" && (
            <div className="input-stage">
              <h3>Paste the Job Description</h3>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                rows={8}
              />
              <button onClick={generateQuestions} disabled={loading}>
                {loading ? "Generating Questions..." : "Start Interview →"}
              </button>
            </div>
          )}

          {stage === "interview" && (
            <div className="interview-stage">
              <div className="progress">
                Question {currentQuestion + 1} of {questions.length}
              </div>
              <div className="question">{questions[currentQuestion]}</div>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
                rows={5}
              />
              <button onClick={submitAnswer} disabled={loading}>
                {loading ? "Evaluating..." : "Submit Answer →"}
              </button>
            </div>
          )}

          {stage === "done" && (
            <div className="done-stage">
              <h3>Interview Complete! 🎉</h3>
              <div className="feedbacks">
                {feedbacks.map((item, i) => (
                  <div key={i} className="feedback-card">
                    <div className="q">Q{i + 1}: {item.question}</div>
                    <div className="a">Your answer: {item.answer}</div>
                    <div className="f">💬 {item.feedback}</div>
                  </div>
                ))}
              </div>
              <button onClick={restart}>Start Over</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;