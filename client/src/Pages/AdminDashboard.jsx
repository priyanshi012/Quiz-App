import { useState, useEffect } from "react";
import { Users, BookOpen, Layers } from "lucide-react";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('classes');

  // Forms
  const [showClassForm, setShowClassForm] = useState(false);
  const [newClass, setNewClass] = useState({ name: '' });
  
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: '', code: '', description: '' });

  const [showUserForm, setShowUserForm] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'teacher', classId: '' });

  // Assignment Forms
  const [assignStudent, setAssignStudent] = useState({ studentId: '', classId: '' });
  const [assignTeacher, setAssignTeacher] = useState({ teacherId: '', subjectId: '', classId: '' });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { "Authorization": `Bearer ${token}` };
      
      const [usersRes, subjectsRes, classesRes] = await Promise.all([
        fetch("http://localhost:5000/api/admin/users", { headers }),
        fetch("http://localhost:5000/api/admin/subjects", { headers }),
        fetch("http://localhost:5000/api/admin/classes", { headers })
      ]);

      if (usersRes.ok && subjectsRes.ok && classesRes.ok) {
        setUsers(await usersRes.json());
        setSubjects(await subjectsRes.json());
        setClasses(await classesRes.json());
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePost = async (endpoint, payload, resetFn) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/admin/${endpoint}`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        resetFn();
        fetchData();
      } else {
        const data = await res.json();
        alert(data.message || "Operation failed");
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  const teachers = users.filter(u => u.role === 'teacher');
  const students = users.filter(u => u.role === 'student');

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "0.5rem" }}>Admin Dashboard</h1>
        <p style={{ color: "var(--text-secondary)" }}>Manage classes, subjects, and users.</p>
      </header>

      {/* Stats Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
        <div className="glass-panel" style={{ padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(168, 85, 247, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#a855f7" }}>
            <Layers size={24} />
          </div>
          <div>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>Total Classes</p>
            <h3 style={{ fontSize: "1.5rem", fontWeight: "700" }}>{classes.length}</h3>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(59, 130, 246, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent-color)" }}>
            <BookOpen size={24} />
          </div>
          <div>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>Total Subjects</p>
            <h3 style={{ fontSize: "1.5rem", fontWeight: "700" }}>{subjects.length}</h3>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(16, 185, 129, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--success-color)" }}>
            <Users size={24} />
          </div>
          <div>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>Total Students</p>
            <h3 style={{ fontSize: "1.5rem", fontWeight: "700" }}>{students.length}</h3>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "1rem" }}>
        <button onClick={() => setActiveTab('classes')} className={activeTab === 'classes' ? 'btn-primary' : 'btn-secondary'} style={{ padding: "0.5rem 1.5rem", borderRadius: "8px" }}>Classes</button>
        <button onClick={() => setActiveTab('subjects')} className={activeTab === 'subjects' ? 'btn-primary' : 'btn-secondary'} style={{ padding: "0.5rem 1.5rem", borderRadius: "8px" }}>Subjects</button>
        <button onClick={() => setActiveTab('users')} className={activeTab === 'users' ? 'btn-primary' : 'btn-secondary'} style={{ padding: "0.5rem 1.5rem", borderRadius: "8px" }}>System Users</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem" }}>
        
        {/* Subjects Section */}
        {activeTab === 'subjects' && (
        <section className="glass-panel animate-fade-in" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "600" }}>Subjects</h2>
            <button onClick={() => setShowSubjectForm(!showSubjectForm)} className="btn-primary" style={{ padding: "0.5rem 1rem", fontSize: "0.9rem" }}>
              {showSubjectForm ? "Cancel" : "Add Subject"}
            </button>
          </div>
          
          {showSubjectForm && (
            <form onSubmit={e => { e.preventDefault(); handlePost('subjects', newSubject, () => { setShowSubjectForm(false); setNewSubject({name: '', code: '', description: ''}); }); }} style={{ background: "rgba(255,255,255,0.02)", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)", marginBottom: "2rem", display: "grid", gap: "1rem", gridTemplateColumns: "1fr 1fr" }}>
              <input type="text" required value={newSubject.name} onChange={e => setNewSubject({...newSubject, name: e.target.value})} placeholder="Subject Name (e.g., Mathematics)" />
              <input type="text" required value={newSubject.code} onChange={e => setNewSubject({...newSubject, code: e.target.value})} placeholder="Subject Code (e.g., MATH101)" />
              <div style={{ gridColumn: "1 / -1" }}>
                <textarea rows="2" value={newSubject.description} onChange={e => setNewSubject({...newSubject, description: e.target.value})} placeholder="Brief description..." style={{ width: "100%" }} />
              </div>
              <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" className="btn-primary" style={{ padding: "0.5rem 1.5rem" }}>Create Subject</button>
              </div>
            </form>
          )}

          <div style={{ width: "100%", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>
                  <th style={{ padding: "1rem 0" }}>Code</th>
                  <th style={{ padding: "1rem 0" }}>Name</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map(sub => (
                  <tr key={sub._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <td style={{ padding: "1rem 0", fontWeight: "500" }}>{sub.code}</td>
                    <td style={{ padding: "1rem 0" }}>{sub.name}</td>
                  </tr>
                ))}
                {subjects.length === 0 && <tr><td colSpan="2" style={{ padding: "1rem 0", color: "var(--text-secondary)" }}>No subjects found.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        )}
        
        {/* Classes Section */}
        {activeTab === 'classes' && (
        <section className="glass-panel animate-fade-in" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "600" }}>Classes</h2>
            <button onClick={() => setShowClassForm(!showClassForm)} className="btn-primary" style={{ padding: "0.5rem 1rem", fontSize: "0.9rem" }}>
              {showClassForm ? "Cancel" : "Add Class"}
            </button>
          </div>
          
          {showClassForm && (
            <form onSubmit={e => { e.preventDefault(); handlePost('classes', newClass, () => { setShowClassForm(false); setNewClass({name: ''}); }); }} style={{ background: "rgba(255,255,255,0.02)", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)", marginBottom: "2rem", display: "grid", gap: "1rem", gridTemplateColumns: "1fr auto" }}>
              <input type="text" required value={newClass.name} onChange={e => setNewClass({name: e.target.value})} placeholder="e.g. BCA Semester 3 - Section A" />
              <button type="submit" className="btn-primary" style={{ padding: "0.5rem 1.5rem" }}>Create Class</button>
            </form>
          )}

          {/* Teacher Assignment Form */}
          <form onSubmit={e => { 
            e.preventDefault(); 
            handlePost(`classes/${assignTeacher.classId}/assign-teacher`, assignTeacher, () => setAssignTeacher({ teacherId: '', subjectId: '', classId: '' })); 
          }} style={{ background: "rgba(255,255,255,0.02)", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)", marginBottom: "2rem", display: "grid", gap: "1rem", gridTemplateColumns: "1fr 1fr 1fr auto" }}>
            <select required value={assignTeacher.teacherId} onChange={e => setAssignTeacher({...assignTeacher, teacherId: e.target.value})} style={{ background: "var(--bg-color)" }}>
              <option value="">Select Teacher...</option>
              {teachers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
            <select required value={assignTeacher.subjectId} onChange={e => setAssignTeacher({...assignTeacher, subjectId: e.target.value})} style={{ background: "var(--bg-color)" }}>
              <option value="">Select Subject...</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            <select required value={assignTeacher.classId} onChange={e => setAssignTeacher({...assignTeacher, classId: e.target.value})} style={{ background: "var(--bg-color)" }}>
              <option value="">Select Class...</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <button type="submit" className="btn-primary" style={{ padding: "0.5rem 1.5rem" }}>Assign Teacher</button>
          </form>

          <div style={{ width: "100%", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>
                  <th style={{ padding: "1rem 0" }}>Class Name</th>
                  <th style={{ padding: "1rem 0" }}>Teacher Assignments</th>
                </tr>
              </thead>
              <tbody>
                {classes.map(cls => (
                  <tr key={cls._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <td style={{ padding: "1rem 0", fontWeight: "500", verticalAlign: "top" }}>{cls.name}</td>
                    <td style={{ padding: "1rem 0" }}>
                      {cls.assignments.map((a, i) => (
                        <div key={i} style={{ fontSize: "0.85rem", background: "rgba(255,255,255,0.05)", padding: "0.5rem", borderRadius: "4px", marginBottom: "0.5rem", display: "inline-block", marginRight: "0.5rem" }}>
                          <strong style={{ color: "var(--accent-color)" }}>{a.subjectId?.name}</strong><br/>
                          <span style={{ color: "var(--text-secondary)" }}>{a.teacherId?.name}</span>
                        </div>
                      ))}
                      {cls.assignments.length === 0 && <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>No assignments</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        )}

        {/* System Users Section */}
        {activeTab === 'users' && (
        <section className="glass-panel animate-fade-in" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "600" }}>System Users</h2>
            <div style={{ display: "flex", gap: "1rem" }}>
              <button onClick={() => { setShowUserForm(true); setNewUser({...newUser, role: 'teacher'}); }} className="btn-primary" style={{ padding: "0.5rem 1rem", fontSize: "0.9rem" }}>Add Teacher</button>
              <button onClick={() => { setShowUserForm(true); setNewUser({...newUser, role: 'student'}); }} className="btn-secondary" style={{ padding: "0.5rem 1rem", fontSize: "0.9rem" }}>Add Student</button>
              {showUserForm && <button onClick={() => setShowUserForm(false)} className="btn-danger" style={{ padding: "0.5rem 1rem", fontSize: "0.9rem" }}>Cancel</button>}
            </div>
          </div>

          {showUserForm && (
            <form onSubmit={e => { e.preventDefault(); handlePost('users', newUser, () => { setShowUserForm(false); setNewUser({ name: '', email: '', password: '', role: 'teacher', classId: '' }); }); }} style={{ background: "rgba(255,255,255,0.02)", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)", marginBottom: "2rem", display: "grid", gap: "1rem", gridTemplateColumns: "1fr 1fr" }}>
              <input type="text" required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} placeholder="Name" />
              <input type="email" required value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} placeholder="Email" />
              <input type="password" required value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder="Password" />
              <input type="text" disabled value={newUser.role.toUpperCase()} style={{ background: "var(--bg-color)", cursor: "not-allowed", opacity: "0.7" }} />
              
              {newUser.role === 'student' && (
                <div style={{ gridColumn: "1 / -1" }}>
                  <select required value={newUser.classId} onChange={e => setNewUser({...newUser, classId: e.target.value})} style={{ background: "var(--bg-color)" }}>
                    <option value="">Select Class Assignment...</option>
                    {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              )}

              <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" className="btn-primary" style={{ padding: "0.5rem 1.5rem" }}>Create {newUser.role.toUpperCase()}</button>
              </div>
            </form>
          )}

          {/* We can keep the standalone student assignment form as an extra utility, but it's now primarily handled during creation */}
          <details style={{ background: "rgba(255,255,255,0.02)", padding: "1rem", borderRadius: "8px", border: "1px solid var(--border-color)", marginBottom: "2rem" }}>
            <summary style={{ cursor: "pointer", fontWeight: "500", color: "var(--text-secondary)" }}>Move Existing Student to Class</summary>
            <form onSubmit={e => { 
              e.preventDefault(); 
              handlePost(`students/${assignStudent.studentId}/assign-class`, assignStudent, () => setAssignStudent({ studentId: '', classId: '' })); 
            }} style={{ display: "grid", gap: "1rem", gridTemplateColumns: "1fr 1fr auto", marginTop: "1rem" }}>
              <select required value={assignStudent.studentId} onChange={e => setAssignStudent({...assignStudent, studentId: e.target.value})} style={{ background: "var(--bg-color)" }}>
                <option value="">Select Student...</option>
                {students.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
              <select required value={assignStudent.classId} onChange={e => setAssignStudent({...assignStudent, classId: e.target.value})} style={{ background: "var(--bg-color)" }}>
                <option value="">Select Class...</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
              <button type="submit" className="btn-primary" style={{ padding: "0.5rem 1.5rem" }}>Assign Student to Class</button>
            </form>
          </details>
          
          <div style={{ width: "100%", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>
                  <th style={{ padding: "1rem 0" }}>Name</th>
                  <th style={{ padding: "1rem 0" }}>Email</th>
                  <th style={{ padding: "1rem 0" }}>Role</th>
                  <th style={{ padding: "1rem 0" }}>Class</th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 15).map(u => (
                  <tr key={u._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <td style={{ padding: "1rem 0", fontWeight: "500" }}>{u.name}</td>
                    <td style={{ padding: "1rem 0", color: "var(--text-secondary)" }}>{u.email}</td>
                    <td style={{ padding: "1rem 0" }}><span style={{ padding: "0.25rem 0.5rem", borderRadius: "4px", fontSize: "0.8rem", textTransform: "uppercase", fontWeight: "600", background: 'rgba(255,255,255,0.1)' }}>{u.role}</span></td>
                    <td style={{ padding: "1rem 0", color: "var(--text-secondary)" }}>{u.classId?.name || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        )}
      </div>
    </div>
  );
}
