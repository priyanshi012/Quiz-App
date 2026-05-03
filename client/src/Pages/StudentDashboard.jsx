import { useState, useEffect, useRef } from "react";
import { BookOpen, Clock, AlertTriangle, Calendar } from "lucide-react";

export default function StudentDashboard() {
  const [classInfo, setClassInfo] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active Quiz State
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [quizResult, setQuizResult] = useState(null);

  const timerRef = useRef(null);

  useEffect(() => {
    fetchDashboardData();
    return () => clearInterval(timerRef.current);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { "Authorization": `Bearer ${token}` };
      
      const [classRes, quizzesRes] = await Promise.all([
        fetch("http://localhost:5000/api/student/class-info", { headers }),
        fetch("http://localhost:5000/api/student/quizzes", { headers })
      ]);

      if (classRes.ok) setClassInfo(await classRes.json());
      if (quizzesRes.ok) setQuizzes(await quizzesRes.json());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async (quizId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/student/quizzes/${quizId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (res.ok) {
        const quiz = await res.json();
        setActiveQuiz(quiz);
        setAnswers({});
        setQuizResult(null);

        // Timer is based strictly on scheduledEndTime
        const endMs = new Date(quiz.scheduledEndTime).getTime();
        const remainingMs = endMs - Date.now();
        
        if (remainingMs <= 0) {
          alert("This quiz has already ended!");
          setActiveQuiz(null);
          fetchDashboardData();
          return;
        }

        setTimeRemaining(Math.floor(remainingMs / 1000));

        // Start local timer
        timerRef.current = setInterval(() => {
          setTimeRemaining((prev) => {
            if (prev <= 1) {
              clearInterval(timerRef.current);
              handleAutoSubmit(quiz._id, answers);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        const data = await res.json();
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleAutoSubmit = async (quizId, currentAnswers) => {
    if (!quizId) return;
    submitQuiz(quizId, currentAnswers);
  };

  const submitQuiz = async (quizId, currentAnswers) => {
    clearInterval(timerRef.current);
    try {
      const token = localStorage.getItem("token");
      // Format answers for API
      const formattedAnswers = Object.entries(currentAnswers).map(([qId, ans]) => ({
        questionId: qId,
        studentAnswer: ans
      }));

      const res = await fetch(`http://localhost:5000/api/student/quizzes/${quizId}/submit`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ answers: formattedAnswers })
      });

      const data = await res.json();
      if (res.ok) {
        setQuizResult(data);
        setActiveQuiz(null);
        fetchDashboardData();
      } else {
        alert(data.message || "Failed to submit quiz");
        setActiveQuiz(null);
        fetchDashboardData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "0.5rem" }}>Student Dashboard</h1>
          {classInfo && <p style={{ color: "var(--accent-color)", fontWeight: "600", fontSize: "1.1rem" }}>{classInfo.name}</p>}
        </div>
        {!activeQuiz && (
          <button onClick={fetchDashboardData} className="btn-secondary" style={{ padding: "0.5rem 1rem", fontSize: "0.9rem" }}>Refresh</button>
        )}
      </header>

      {quizResult && (
        <div className="glass-panel animate-fade-in" style={{ padding: "2rem", marginBottom: "2rem", textAlign: "center", border: quizResult.isPassed ? "1px solid var(--success-color)" : "1px solid var(--error-color)" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "1rem" }}>Quiz Submitted Successfully!</h2>
          <div style={{ fontSize: "2rem", fontWeight: "700", color: quizResult.isPassed ? "var(--success-color)" : "var(--error-color)", marginBottom: "0.5rem" }}>
            Score: {quizResult.score}
          </div>
          <p style={{ color: "var(--text-secondary)" }}>{quizResult.isPassed ? 'Congratulations! You passed the quiz.' : 'You did not meet the pass mark.'}</p>
          <button onClick={() => setQuizResult(null)} className="btn-primary" style={{ marginTop: "1.5rem", padding: "0.5rem 2rem" }}>Close</button>
        </div>
      )}

      {!activeQuiz ? (
        <div style={{ display: "grid", gap: "1.5rem" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.5rem" }}><Calendar size={20} color="var(--accent-color)" /> Scheduled Quizzes</h2>
          
          {quizzes.length === 0 && (
            <div className="glass-panel" style={{ padding: "3rem", textAlign: "center", color: "var(--text-secondary)" }}>
              No upcoming or active quizzes for your class right now.
            </div>
          )}

          {quizzes.map(quiz => {
            const now = new Date();
            const start = new Date(quiz.scheduledStartTime);
            const isStarted = now >= start;

            return (
              <div key={quiz._id} className="glass-panel hover-glow" style={{ padding: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h3 style={{ fontSize: "1.25rem", fontWeight: "600", color: "var(--accent-color)", marginBottom: "0.25rem" }}>{quiz.title}</h3>
                  <p style={{ color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.9rem" }}>
                    <span><BookOpen size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "4px" }} /> {quiz.subjectId?.name}</span>
                    <span><Clock size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: "4px" }} /> Ends at {new Date(quiz.scheduledEndTime).toLocaleTimeString()}</span>
                  </p>
                </div>
                {isStarted ? (
                  <button onClick={() => startQuiz(quiz._id)} className="btn-primary" style={{ padding: "0.75rem 1.5rem" }}>Attempt Now</button>
                ) : (
                  <button disabled className="btn-secondary" style={{ padding: "0.75rem 1.5rem", opacity: 0.6, cursor: "not-allowed" }}>
                    Starts at {start.toLocaleTimeString()}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel animate-fade-in" style={{ padding: "0" }}>
          {/* Quiz Header Sticky */}
          <div style={{ position: "sticky", top: "0", background: "var(--bg-color)", padding: "1.5rem 2rem", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 10, borderRadius: "16px 16px 0 0" }}>
            <div>
              <h2 style={{ fontSize: "1.25rem", fontWeight: "600" }}>{activeQuiz.title}</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Closes strictly at {new Date(activeQuiz.scheduledEndTime).toLocaleTimeString()}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", background: timeRemaining < 300 ? "rgba(239, 68, 68, 0.1)" : "rgba(255,255,255,0.05)", padding: "0.75rem 1.25rem", borderRadius: "8px", border: timeRemaining < 300 ? "1px solid var(--error-color)" : "1px solid transparent" }}>
              <Clock size={20} color={timeRemaining < 300 ? "var(--error-color)" : "var(--text-color)"} />
              <span style={{ fontSize: "1.5rem", fontWeight: "700", color: timeRemaining < 300 ? "var(--error-color)" : "var(--text-color)", fontVariantNumeric: "tabular-nums" }}>
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>

          <div style={{ padding: "2rem" }}>
            {activeQuiz.questions.map((q, index) => (
              <div key={q._id} style={{ marginBottom: "2rem", paddingBottom: "2rem", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <p style={{ fontSize: "1.1rem", fontWeight: "500", marginBottom: "1rem" }}>{index + 1}. {q.text}</p>
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {q.options.map((opt, i) => (
                    <label key={i} style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem", background: answers[q._id] === opt ? "rgba(59, 130, 246, 0.1)" : "rgba(0,0,0,0.2)", border: answers[q._id] === opt ? "1px solid var(--accent-color)" : "1px solid transparent", borderRadius: "8px", cursor: "pointer", transition: "all 0.2s" }}>
                      <input 
                        type="radio" 
                        name={`question-${q._id}`} 
                        value={opt} 
                        checked={answers[q._id] === opt} 
                        onChange={() => setAnswers({...answers, [q._id]: opt})}
                        style={{ width: "1.25rem", height: "1.25rem", accentColor: "var(--accent-color)" }}
                      />
                      <span style={{ fontSize: "1rem" }}>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
              <button onClick={() => submitQuiz(activeQuiz._id, answers)} className="btn-primary" style={{ padding: "1rem 3rem", fontSize: "1.1rem" }}>Submit Final Answers</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
