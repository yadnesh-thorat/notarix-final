import { useEffect, useState } from "react";
import API from "../../api";
import { useNavigate } from "react-router-dom";

export default function CompanyDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewName, setPreviewName] = useState("");
  const [processingAction, setProcessingAction] = useState(null);

  const [activeTab, setActiveTab] = useState("search"); // 'search' or 'announcements'
  const [showSearchFilters, setShowSearchFilters] = useState(false);

  // Notifications State
  const [notifications, setNotifications] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newMessage, setNewMessage] = useState("");

  // AI Insights State
  const [showInsights, setShowInsights] = useState(false);
  const [activeInsight, setActiveInsight] = useState("");
  const [analyzingId, setAnalyzingId] = useState(null);

  const [stats, setStats] = useState({
    totalSecured: 0,
    fraudRate: 0,
    avgRiskScore: 0,
    pendingQueue: 0
  });

  const [filters, setFilters] = useState({
    studentName: "",
    department: "",
    year: "",
    docType: ""
  });

  const departments = ["", "IT", "CS", "ENTC", "Mechanical", "Civil"];
  const years = ["", "2024", "2025", "2026", "2027"];
  const docTypes = ["", "Marksheet", "SSC", "HSC", "LC", "Degree", "Diploma"];

  const loadDocs = async (customFilters = filters, showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const [res, s] = await Promise.all([
        API.get("/company/documents", { params: customFilters }),
        API.get("/company/stats")
      ]);
      setDocs(res.data || []);
      setStats(s.data || stats);
    } catch (err) {
      setDocs([]);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await API.get("/company/notifications");
      setNotifications(res.data || []);
    } catch {
      console.log("Failed to load notifications");
    }
  };

  const postNotification = async (e) => {
    e.preventDefault();
    try {
      if (!newTitle || !newMessage) return alert("Fill all fields");
      await API.post("/company/notification", { title: newTitle, message: newMessage });
      alert("Announcement posted successfully!");
      setNewTitle("");
      setNewMessage("");
      loadNotifications();
    } catch {
      alert("Failed to post");
    }
  };

  const deleteNotification = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      await API.delete("/company/notification/" + id);
      alert("Deleted");
      loadNotifications();
    } catch {
      alert("Delete failed");
    }
  };


  const handleSearch = () => loadDocs(filters);

  const clearSearch = () => {
    const empty = { studentName: "", department: "", year: "", docType: "" };
    setFilters(empty);
    loadDocs(empty);
  };

  const verify = async (id) => {
    try {
      setProcessingAction(id);
      const res = await API.post("/company/verify/" + id);
      alert("Similarity Result: " + res.data.similarity + "%");
      loadDocs(filters, false);
    } catch {
      alert("Verification failed");
    } finally {
      setProcessingAction(null);
    }
  };

  const reject = async (id) => {
    try {
      if (!window.confirm("Reject document and generate AI analysis?")) return;
      setProcessingAction(id);
      await API.post("/company/reject/" + id);
      alert("Rejected with AI analysis");
      loadDocs(filters, false);
    } catch {
      alert("Reject failed");
    } finally {
      setProcessingAction(null);
    }
  };


  const download = async (d) => {
    try {
      const res = await API.get("/company/download/" + d.id, { responseType: "blob" });
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "VERIFIED_Document.pdf";
      link.click();
    } catch {
      alert("Download failed");
    }
  };

  const preview = async (d) => {
    try {
      const res = await API.get("/company/preview/" + d.id, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      setPreviewUrl(url);
      setPreviewName("Document " + d.id);
    } catch {
      alert("Preview failed");
    }
  };

  const deleteDoc = async (id) => {
    if (!window.confirm("Delete this document? This action cannot be undone.")) return;
    try {
      setProcessingAction(id);
      await API.delete("/company/delete/" + id);
      alert("Document deleted successfully");
      loadDocs(filters, false);
    } catch {
      alert("Delete failed");
    } finally {
      setProcessingAction(null);
    }
  };

  const fetchInsights = async (id) => {
    try {
      setAnalyzingId(id);
      const res = await API.get("/company/insights/" + id);
      setActiveInsight(res.data.insights);
      setShowInsights(true);
    } catch {
      alert("AI Analysis failed");
    } finally {
      setAnalyzingId(null);
    }
  };

  const exportToCSV = () => {
    if (docs.length === 0) return alert("No active documents to export.");

    // Headers
    const headers = ["Student Name", "Department", "Document Type", "Similarity Match %", "Verification Status", "Block/Hash ID"];

    // Rows
    const rows = docs.map(d => [
      `"${d.studentName}"`,
      `"${d.department}"`,
      `"${d.docType}"`,
      `"${Math.round(d.similarity || 0)}%"`,
      `"${d.status.toUpperCase()}"`,
      `"${d.verificationId || 'N/A'}"`
    ]);

    // Combine
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);

    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Notarix_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };



  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="dashboard-container">
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)}></div>

      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <img src="/notarix.svg" alt="Notarix Logo" style={{ width: '38px', height: '38px', borderRadius: '8px', boxShadow: '0 0 15px var(--primary-glow)' }} />
          <div>
            <div style={{ fontSize: '20px', fontWeight: '700' }}>Company</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Background Checker</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button className={`nav-item ${activeTab === 'search' ? 'active' : ''}`} onClick={() => setActiveTab('search')}>🔍 Document Search</button>
          <button className={`nav-item ${activeTab === 'announcements' ? 'active' : ''}`} onClick={() => setActiveTab('announcements')}>📢 Announcements</button>

          <div style={{ borderTop: '1px solid var(--border)', margin: '15px 0', opacity: 0.5 }}></div>

          <button className="nav-item" onClick={exportToCSV} style={{ color: 'var(--accent)' }}>
            📊 Export Ledger to CSV
          </button>
        </nav>


        <div style={{ marginTop: 'auto' }}>
          <button className="nav-item" onClick={logout} style={{ color: 'var(--danger)' }}>
            🚪 Logout
          </button>
        </div>
      </div>

      <main className="main-content animate-fade-in">
        <header style={{ marginBottom: '40px', display: 'flex', alignItems: 'flex-start' }}>
          <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? '✕' : '☰'}
          </button>
          <div>
            <h1 className="gradient-text" style={{ fontSize: '36px', fontWeight: '700' }}>
              {activeTab === 'search' ? 'Verification Portal' : 'Student Announcements'}
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
              {activeTab === 'search' ? 'Search and validate student credentials via blockchain records' : 'Broadcast imporant messages and deadlines to all student dashboards'}
            </p>
          </div>
        </header>

        {activeTab === 'announcements' && (
          <div className="animate-fade-in">
            <div className="glass" style={{ padding: '24px', marginBottom: '32px' }}>
              <h3 style={{ marginBottom: '16px', color: 'var(--primary)' }}>Post a New Announcement</h3>
              <form onSubmit={postNotification} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <input
                  className="input-premium"
                  placeholder="Announcement Title (e.g., 2026 Batch Document Upload Deadline)"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  required
                />
                <textarea
                  className="input-premium"
                  placeholder="Detailed message regarding document verification..."
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  rows="4"
                  required
                />
                <button type="submit" className="btn-premium" style={{ alignSelf: 'flex-start' }}>📢 Broadcast Announcement</button>
              </form>
            </div>

            <h3 style={{ marginBottom: '16px' }}>Your Previous Announcements</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {notifications.map(notif => (
                <div key={notif.id} className="glass" style={{ padding: '20px', borderRadius: 'var(--radius)', borderLeft: '4px solid var(--primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h4 style={{ fontSize: '18px', fontWeight: 'bold' }}>{notif.title}</h4>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(notif.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p style={{ color: 'var(--text-main)', fontSize: '14px', lineHeight: '1.6', marginBottom: '12px' }}>{notif.message}</p>
                  <button onClick={() => deleteNotification(notif.id)} className="nav-item" style={{ color: 'var(--danger)', fontSize: '12px', padding: '4px 8px', width: 'auto' }}>🗑 Delete</button>
                </div>
              ))}
              {notifications.length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>No announcements posted yet.</div>}
            </div>
          </div>
        )}

        {/* Existing Search Content... */}
        {activeTab === 'search' && (
          <div className="animate-fade-in">

            {/* Company Analytics */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '32px' }}>

              <div className="glass stat-card" style={{ borderTop: '4px solid var(--primary)' }}>
                <span className="stat-label">Verified by Us</span>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                  <span className="stat-value">{stats.totalSecured}</span>
                  <span style={{ fontSize: '12px', color: 'var(--success)', marginBottom: '8px' }}>🔐 Authentic</span>
                </div>
                <div style={{ marginTop: '10px', height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: '100%', height: '100%', background: 'var(--primary)' }}></div>
                </div>
              </div>

              <div className="glass stat-card" style={{ borderTop: '4px solid var(--danger)' }}>
                <span className="stat-label">Potential Fraud Detected</span>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                  <span className="stat-value" style={{ color: 'var(--danger)' }}>{stats.fraudRate}%</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Action Taken</span>
                </div>
                <div style={{ marginTop: '10px', height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: `${stats.fraudRate}%`, height: '100%', background: 'var(--danger)' }}></div>
                </div>
              </div>

              <div className="glass stat-card" style={{ borderTop: '4px solid var(--warning)' }}>
                <span className="stat-label">AI Risk Monitoring</span>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                  <span className="stat-value" style={{ color: 'var(--warning)' }}>{stats.avgRiskScore}%</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Avg Issue Rate</span>
                </div>
                <div style={{ marginTop: '10px', height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: `${stats.avgRiskScore}%`, height: '100%', background: 'var(--warning)', boxShadow: '0 0 10px var(--warning)' }}></div>
                </div>
              </div>

            </div>



            {/* Filters */}
            <div className="glass" style={{ padding: '24px', marginBottom: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showSearchFilters ? '20px' : '0' }}>
                <h3 style={{ margin: 0 }}>Advanced Document Search</h3>
                <button className="nav-item" style={{ width: 'auto', border: '1px solid var(--border)', padding: '8px 16px' }} onClick={() => setShowSearchFilters(!showSearchFilters)}>
                  {showSearchFilters ? 'Hide Filters ⬆' : 'Show Filters ⬇'}
                </button>
              </div>

              {showSearchFilters && (
                <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', alignItems: 'flex-end' }}>
                  <div>
                    <label className="stat-label" style={{ marginBottom: '8px', display: 'block' }}>Student Name</label>
                    <input className="input-premium" style={{ padding: '10px' }} placeholder="Search name..." value={filters.studentName} onChange={(e) => setFilters({ ...filters, studentName: e.target.value })} />
                  </div>
                  <div>
                    <label className="stat-label" style={{ marginBottom: '8px', display: 'block' }}>Department</label>
                    <select className="input-premium" style={{ padding: '10px' }} value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })}>
                      {departments.map(d => <option key={d} value={d}>{d || "All Departments"}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="stat-label" style={{ marginBottom: '8px', display: 'block' }}>Year</label>
                    <select className="input-premium" style={{ padding: '10px' }} value={filters.year} onChange={(e) => setFilters({ ...filters, year: e.target.value })}>
                      {years.map(y => <option key={y} value={y}>{y || "All Years"}</option>)}
                    </select>
                  </div>
                  <div>
                    <button className="btn-premium" style={{ width: '100%', height: '42px' }} onClick={handleSearch}>Search</button>
                  </div>
                  <div>
                    <button className="nav-item" style={{ height: '42px', border: '1px solid var(--border)' }} onClick={clearSearch}>Reset</button>
                  </div>
                </div>
              )}
            </div>

            {/* Preview Section */}
            {previewUrl && (
              <div className="glass animate-fade-in" style={{ padding: '24px', marginBottom: '32px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3>Viewing: {previewName}</h3>
                  <button className="btn-premium" style={{ background: 'var(--danger)', padding: '4px 12px' }} onClick={() => setPreviewUrl(null)}>Close X</button>
                </div>
                <iframe src={previewUrl} width="100%" height="600px" style={{ border: 'none', borderRadius: 'var(--radius)' }} title="Preview" />
              </div>
            )}

            {/* Data Table */}
            <div className="glass table-container">
              {loading ? (
                <div style={{ padding: '100px', textAlign: 'center', color: 'var(--text-muted)' }}>Scanning Records...</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Department</th>
                      <th>Type</th>
                      <th>Sim Score</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.map((d) => {
                      const sim = Math.round(d.similarity || 0);
                      const isApproved = d.status === "approved" && sim >= 95;
                      return (
                        <tr key={d.id}>
                          <td style={{ fontWeight: '600' }}>{d.studentName}</td>
                          <td>{d.department}</td>
                          <td>{d.docType}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span style={{ fontWeight: '700', color: d.status === 'pending' ? 'var(--text-muted)' : sim > 90 ? 'var(--success)' : 'var(--text-main)' }}>
                                {d.status === 'pending' ? 'Pending' : `${sim}%`}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${d.status === 'approved' ? 'badge-success' : d.status === 'rejected' ? 'badge-danger' : 'badge-pending'}`}>
                              {d.status}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button className="btn-premium" style={{ padding: '4px 8px', fontSize: '11px' }} disabled={processingAction === d.id} onClick={() => preview(d)}>Preview</button>
                              {d.status === 'pending' && (
                                <>
                                  <button className="btn-premium" style={{ padding: '4px 8px', fontSize: '11px', background: 'var(--success)' }} disabled={processingAction === d.id} onClick={() => verify(d.id)}>
                                    {processingAction === d.id ? "..." : "Verify"}
                                  </button>
                                  <button className="btn-premium" style={{ padding: '4px 8px', fontSize: '11px', background: 'var(--danger)' }} disabled={processingAction === d.id} onClick={() => reject(d.id)}>
                                    {processingAction === d.id ? "AI..." : "Reject"}
                                  </button>
                                </>
                              )}
                              {isApproved && (
                                <button className="btn-premium" style={{ padding: '4px 8px', fontSize: '11px', background: 'var(--accent)' }} disabled={processingAction === d.id} onClick={() => download(d)}>Download</button>
                              )}
                              <button
                                className="btn-premium"
                                style={{ padding: '4px 8px', fontSize: '11px', background: 'var(--primary)' }}
                                disabled={analyzingId === d.id}
                                onClick={() => fetchInsights(d.id)}
                              >
                                {analyzingId === d.id ? "Analzying..." : "🔍 AI Audit"}
                              </button>
                              <button
                                className="nav-item"
                                style={{ padding: '4px 10px', fontSize: '11px', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)', width: 'auto' }}
                                disabled={processingAction === d.id}
                                onClick={() => deleteDoc(d.id)}
                              >
                                🗑 Delete
                              </button>

                            </div>


                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )
        }
      </main >


      {/* AI SMART AUDIT MODAL */}
      {
        showInsights && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            padding: '20px', backdropFilter: 'blur(8px)'
          }}>
            <div className="glass animate-fade-in" style={{ maxWidth: '650px', width: '100%', padding: '40px', border: '1px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 className="gradient-text" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}><span>🤖</span> Smart Audit AI</h2>
                <button className="btn-premium" style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-main)', padding: '6px 12px' }} onClick={() => setShowInsights(false)}>Close X</button>
              </div>
              <div className="glass" style={{ background: 'var(--surface-hover)', padding: '24px', borderRadius: 'var(--radius)', whiteSpace: 'pre-wrap', lineHeight: '1.7', fontSize: '15px' }}>
                {activeInsight}
              </div>
              <div style={{ marginTop: '20px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
                💡 This AI report provides high-level summaries and fraud checks for corporate verification purposes.
              </div>
              <button className="btn-premium" style={{ marginTop: '30px', width: '100%' }} onClick={() => setShowInsights(false)}>Dismiss Audit</button>
            </div>
          </div>
        )
      }
    </div >
  );
}

