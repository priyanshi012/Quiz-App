import { useState, useEffect } from "react";
import { FileText, Calendar, Clock, BarChart2 } from "lucide-react";

export default function TeacherDashboard() {
  const [classes, setClasses] = useState([]);
  const [quizzes, setQuizzes] = useState({});
  const [summaries, setSummaries] = useState({});
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState('quizzes'); // 'quizzes' or 'summaries'

  // Schedule Quiz Form State
  const [showScheduleForm, setShowScheduleForm] = useState(null); // subjectId
  const [newQuiz, setNewQuiz] = useState({ title: '', scheduledStartTime: '', scheduledEndTime: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { "Authorization": `Bearer ${token}` };
      
      const res = await fetch("http://localhost:5000/api/teacher/classes", { headers });
      if (res.ok) {
        const data = await res.json();
        setClasses(data);
        // Load summaries for all classes
        data.forEach(cls => loadClassSummary(cls._id));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadQuizzes = async (classId, subjectId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/teacher/quizzes?classId=${classId}&subjectId=${subjectId}`, { 
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setQuizzes(prev => ({ ...prev, [`${classId}-${subjectId}`]: data }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const loadClassSummary = async (classId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/teacher/classes/${classId}/summary`, { 
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSummaries(prev => ({ ...prev, [classId]: data }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleScheduleQuiz = async (e, classId, subjectId) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const payload = {
        classId,
        subjectId,
        title: newQuiz.title,
        scheduledStartTime: new Date(newQuiz.scheduledStartTime).toISOString(),
        scheduledEndTime: new Date(newQuiz.scheduledEndTime).toISOString()
      };

      const res = await fetch(`http://localhost:5000/api/teacher/quizzes/schedule`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setNewQuiz({ title: '', scheduledStartTime: '', scheduledEndTime: '' });
        setShowScheduleForm(null);
        loadQuizzes(classId, subjectId); // Refresh list
        alert("Quiz scheduled successfully! 10 questions were pulled from the question bank.");
      } else {
        const data = await res.json();
        alert(data.message || "Failed to schedule quiz");
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div>Loading assigned classes...</div>;

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "0.5rem" }}>Teacher Dashboard</h1>
        <p style={{ color: "var(--text-secondary)" }}>Manage your classes, schedule predefined quizzes, and view summaries.</p>
      </header>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "1rem" }}>
        <button onClick={() => setActiveTab('quizzes')} className={activeTab === 'quizzes' ? 'btn-primary' : 'btn-secondary'} style={{ padding: "0.5rem 1.5rem", borderRadius: "8px" }}>Manage Quizzes</button>
        <button onClick={() => setActiveTab('summaries')} className={activeTab === 'summaries' ? 'btn-primary' : 'btn-secondary'} style={{ padding: "0.5rem 1.5rem", borderRadius: "8px" }}>Class Summaries</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem" }}>
        {classes.length === 0 && (
          <div className="glass-panel" style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>
            You have no assigned classes.
          </div>
        )}

        {/* QUIZZES TAB */}
        {activeTab === 'quizzes' && classes.map(cls => (
          <section key={cls._id} className="glass-panel animate-fade-in" style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem", color: "var(--accent-color)" }}>{cls.name}</h2>
            
            <div style={{ display: "grid", gap: "1.5rem" }}>
              {cls.subjects.map(sub => {
                const quizKey = `${cls._id}-${sub._id}`;
                const subjectQuizzes = quizzes[quizKey] || [];

                return (
                  <div key={sub._id} style={{ background: "rgba(255,255,255,0.02)", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                      <h3 style={{ fontSize: "1.1rem", fontWeight: "500" }}>{sub.name} ({sub.code})</h3>
                      <div style={{ display: "flex", gap: "1rem" }}>
                        <button onClick={() => loadQuizzes(cls._id, sub._id)} className="btn-secondary" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
                          Load Scheduled Quizzes
                        </button>
                        <button onClick={() => setShowScheduleForm(showScheduleForm === sub._id ? null : sub._id)} className="btn-primary" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <Calendar size={14} /> Schedule Quiz
                        </button>
                      </div>
                    </div>

                    {showScheduleForm === sub._id && (
                      <form onSubmit={e => handleScheduleQuiz(e, cls._id, sub._id)} style={{ background: "rgba(0,0,0,0.2)", padding: "1.5rem", borderRadius: "8px", marginBottom: "1.5rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.25rem" }}>
                          <FileText size={16} /> 10 questions will automatically be pulled from the {sub.name} question bank.
                        </div>

                        {/* Quiz Title */}
                        <div style={{ marginBottom: "1.25rem" }}>
                          <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.3rem", display: "block" }}>Quiz Title</label>
                          <input type="text" required value={newQuiz.title} onChange={e => setNewQuiz({...newQuiz, title: e.target.value})} placeholder="e.g. Midterm 1, Unit Test 2" style={{ width: "100%" }} />
                        </div>

                        {/* Quick Duration Presets */}
                        <div style={{ marginBottom: "1.25rem" }}>
                          <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.5rem", display: "block" }}>Quick Schedule (starts now)</label>
                          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                            {[
                              { label: "15 min", mins: 15 },
                              { label: "30 min", mins: 30 },
                              { label: "45 min", mins: 45 },
                              { label: "1 hour", mins: 60 },
                              { label: "2 hours", mins: 120 },
                              { label: "3 hours", mins: 180 }
                            ].map(preset => (
                              <button key={preset.label} type="button" onClick={() => {
                                const now = new Date();
                                const end = new Date(now.getTime() + preset.mins * 60 * 1000);
                                const toLocal = (d) => {
                                  const offset = d.getTimezoneOffset() * 60000;
                                  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
                                };
                                setNewQuiz({...newQuiz, scheduledStartTime: toLocal(now), scheduledEndTime: toLocal(end)});
                              }} style={{ padding: "0.4rem 1rem", borderRadius: "20px", background: "rgba(59, 130, 246, 0.1)", border: "1px solid rgba(59, 130, 246, 0.3)", color: "var(--accent-color)", cursor: "pointer", fontSize: "0.85rem", fontWeight: "500", transition: "all 0.2s" }}
                              onMouseEnter={e => e.target.style.background = "rgba(59, 130, 246, 0.25)"}
                              onMouseLeave={e => e.target.style.background = "rgba(59, 130, 246, 0.1)"}>
                                <Clock size={12} style={{ display: "inline", verticalAlign: "middle", marginRight: "4px" }} />{preset.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Manual Date/Time Inputs */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
                          <div>
                            <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.3rem", display: "block" }}>
                              <Calendar size={12} style={{ display: "inline", verticalAlign: "middle", marginRight: "4px" }} />Start Date & Time
                            </label>
                            <input type="datetime-local" required value={newQuiz.scheduledStartTime} onChange={e => setNewQuiz({...newQuiz, scheduledStartTime: e.target.value})} style={{ width: "100%" }} />
                          </div>
                          <div>
                            <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.3rem", display: "block" }}>
                              <Calendar size={12} style={{ display: "inline", verticalAlign: "middle", marginRight: "4px" }} />End Date & Time
                            </label>
                            <input type="datetime-local" required value={newQuiz.scheduledEndTime} onChange={e => setNewQuiz({...newQuiz, scheduledEndTime: e.target.value})} style={{ width: "100%" }} />
                          </div>
                        </div>

                        {/* Preview */}
                        {newQuiz.scheduledStartTime && newQuiz.scheduledEndTime && (
                          <div style={{ background: "rgba(59, 130, 246, 0.05)", border: "1px solid rgba(59, 130, 246, 0.2)", padding: "0.75rem 1rem", borderRadius: "6px", marginBottom: "1.25rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                            <strong style={{ color: "var(--text-color)" }}>Preview: </strong>
                            {new Date(newQuiz.scheduledStartTime).toLocaleString()} → {new Date(newQuiz.scheduledEndTime).toLocaleString()}
                            {" "}({Math.round((new Date(newQuiz.scheduledEndTime) - new Date(newQuiz.scheduledStartTime)) / 60000)} min duration)
                          </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                          <button type="button" onClick={() => setShowScheduleForm(null)} className="btn-secondary" style={{ padding: "0.6rem 1.25rem" }}>Cancel</button>
                          <button type="submit" className="btn-primary" style={{ padding: "0.6rem 1.5rem" }}>Schedule Quiz</button>
                        </div>
                      </form>
                    )}

                    {subjectQuizzes.length > 0 && (
                      <div style={{ display: "grid", gap: "1rem" }}>
                        {subjectQuizzes.map(quiz => {
                          const now = new Date();
                          const start = new Date(quiz.scheduledStartTime);
                          const end = new Date(quiz.scheduledEndTime);
                          let statusLabel = "";
                          let statusColor = "";
                          
                          if (now < start) { statusLabel = "UPCOMING"; statusColor = "var(--text-secondary)"; }
                          else if (now > end) { statusLabel = "ENDED"; statusColor = "var(--error-color)"; }
                          else { statusLabel = "ACTIVE"; statusColor = "var(--success-color)"; }

                          return (
                            <div key={quiz._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(0,0,0,0.2)", padding: "1rem", borderRadius: "6px" }}>
                              <div>
                                <h4 style={{ fontWeight: "600", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                  <FileText size={16} color="var(--accent-color)" /> {quiz.title}
                                </h4>
                                <div style={{ display: "flex", gap: "1.5rem", marginTop: "0.5rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                                  <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}><Calendar size={14} /> {start.toLocaleString()} - {end.toLocaleTimeString()}</span>
                                  <span style={{ 
                                    color: statusColor,
                                    fontWeight: "600"
                                  }}>
                                    • {statusLabel}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {/* SUMMARIES TAB */}
        {activeTab === 'summaries' && classes.map(cls => {
          const summaryData = summaries[cls._id] || [];
          
          return (
          <section key={cls._id} className="glass-panel animate-fade-in" style={{ padding: "2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: "600", color: "var(--accent-color)" }}><BarChart2 size={20} style={{ display: "inline", verticalAlign: "bottom", marginRight: "0.5rem" }}/> {cls.name} Summary</h2>
              <button onClick={() => loadClassSummary(cls._id)} className="btn-secondary" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>Refresh Summary</button>
            </div>
            
            {summaryData.length === 0 ? (
              <p style={{ color: "var(--text-secondary)" }}>No student submissions found for this class.</p>
            ) : (
              <div style={{ width: "100%", overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>
                      <th style={{ padding: "1rem 0" }}>Student Name</th>
                      <th style={{ padding: "1rem 0" }}>Email</th>
                      <th style={{ padding: "1rem 0", textAlign: "center" }}>Quizzes Attempted</th>
                      <th style={{ padding: "1rem 0", textAlign: "center" }}>Total Score</th>
                      <th style={{ padding: "1rem 0" }}>Performance Breakdown</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaryData.map(data => (
                      <tr key={data.student._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <td style={{ padding: "1rem 0", fontWeight: "500" }}>{data.student.name}</td>
                        <td style={{ padding: "1rem 0", color: "var(--text-secondary)", fontSize: "0.9rem" }}>{data.student.email}</td>
                        <td style={{ padding: "1rem 0", textAlign: "center", fontWeight: "600" }}>{data.totalQuizzesAttempted}</td>
                        <td style={{ padding: "1rem 0", textAlign: "center", fontWeight: "600", color: "var(--accent-color)" }}>{data.totalScore}</td>
                        <td style={{ padding: "1rem 0" }}>
                          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                            {data.quizzes.map(q => (
                              <span key={q.quizId} title={`${q.title}: ${q.score}`} style={{ 
                                padding: "0.25rem 0.5rem", 
                                borderRadius: "4px", 
                                fontSize: "0.75rem", 
                                background: q.isPassed ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
                                color: q.isPassed ? "var(--success-color)" : "var(--error-color)",
                                border: `1px solid ${q.isPassed ? "rgba(16, 185, 129, 0.3)" : "rgba(239, 68, 68, 0.3)"}`
                              }}>
                                {q.score}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )})}

      </div>
    </div>
  );
}
