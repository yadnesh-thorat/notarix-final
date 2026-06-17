import { useEffect, useState } from "react";
import API from "../../api";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [originals, setOriginals] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [active, setActive] = useState("upload");
  const [loadingAction, setLoadingAction] = useState(null); // Track which doc is being processed

  // AI Insights State
  const [showInsights, setShowInsights] = useState(false);
  const [activeInsight, setActiveInsight] = useState("");
  const [analyzingId, setAnalyzingId] = useState(null);

  const [stats, setStats] = useState({
    totalSecured: 0,
    fraudRate: 0,
    avgRiskScore: 0,
    pendingQueue: 0,
    registryCount: 0
  });


  const navigate = useNavigate();



  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ department: "", year: "", docType: "" });
  const [isDragging, setIsDragging] = useState(false);

  const departments = ["IT", "CS", "ENTC", "Mechanical", "Civil"];
  const years = ["2024", "2025", "2026", "2027"];
  const docTypes = ["Marksheet", "SSC", "HSC", "LC", "Degree", "Diploma"];

  const loadAll = async () => {
    try {
      const [o, c, s] = await Promise.all([
        API.get("/admin/original-list"),
        API.get("/admin/companies"),
        API.get("/admin/stats")
      ]);
      setOriginals(o.data || []);
      setCompanies(c.data || []);
      setStats(s.data || stats);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const uploadOriginal = async (e) => {
    e.preventDefault();
    if (!file || !form.department || !form.year || !form.docType) {
      alert("Please fill all fields");
      return;
    }

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("department", form.department.trim());
      fd.append("year", form.year.trim());
      fd.append("docType", form.docType.trim());

      await API.post("/admin/upload-original", fd);
      alert("Original uploaded successfully");
      setForm({ department: "", year: "", docType: "" });
      setFile(null);
      loadAll();
      setActive("originals");
    } catch (err) {
      alert("Upload failed");
    }
  };

  const deleteOriginal = async (id) => {
    if (!window.confirm("Delete original document?")) return;
    await API.delete("/admin/original/" + id);
    loadAll();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
      } else {
        alert("Please upload a valid PDF document.");
      }
    }
  };

  const exportTableToCSV = () => {
    if (originals.length === 0) return alert("No documents to export.");
    const headers = ["Original Filename", "Department", "Academic Year"];
    const rows = originals.map(o => [`"${o.filename}"`, `"${o.department}"`, `"${o.year}"`]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    link.download = `Notarix_Master_Registry_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadStudent = async (filename) => {
    try {
      const res = await API.get("/admin/download/" + filename, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
    } catch {
      alert("Download failed");
    }
  };

  const approve = async (id) => {
    setLoadingAction(id);
    await API.post("/admin/approve/" + id);
    loadAll();
    setLoadingAction(null);
  };

  const reject = async (id) => {
    if (!window.confirm("Reject this document? AI analysis will be generated.")) return;
    setLoadingAction(id);
    try {
      await API.post("/admin/reject/" + id);
      alert("Rejected with AI analysis");
    } catch {
      alert("Rejection failed");
    }
    loadAll();
    setLoadingAction(null);
  };

  const deleteStudentDoc = async (id) => {
    if (!window.confirm("Delete this student document?")) return;
    await API.delete("/admin/delete-student/" + id);
    loadAll();
  };

  const fetchInsights = async (id) => {
    try {
      setAnalyzingId(id);
      const res = await API.get("/admin/insights/" + id);
      setActiveInsight(res.data.insights);
      setShowInsights(true);
    } catch {
      alert("AI Analysis failed");
    } finally {
      setAnalyzingId(null);
    }
  };



  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="dashboard-container">
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)}></div>

      {/* ===== SIDEBAR ===== */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <img src="/notarix.svg" alt="Notarix Logo" style={{ width: '38px', height: '38px', borderRadius: '8px', boxShadow: '0 0 15px var(--primary-glow)' }} />
          <div>
            <div style={{ fontSize: '20px', fontWeight: '700' }}>Admin</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Authority</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button className={`nav-item ${active === "upload" ? "active" : ""}`} onClick={() => setActive("upload")}>
            📤 Upload Original
          </button>
          <button className={`nav-item ${active === "originals" ? "active" : ""}`} onClick={() => setActive("originals")}>
            📚 Registry
          </button>
          <button className={`nav-item ${active === "companies" ? "active" : ""}`} onClick={() => setActive("companies")}>
            🏢 Corporate Partners
          </button>

        </nav>

        <div style={{ marginTop: 'auto' }}>
          <button className="nav-item" onClick={logout} style={{ color: 'var(--danger)' }}>
            🚪 Exit Panel
          </button>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <main className="main-content animate-fade-in">
        <header style={{ marginBottom: '40px', display: 'flex', alignItems: 'flex-start' }}>
          <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? '✕' : '☰'}
          </button>
          <div>
            <h1 className="gradient-text" style={{ fontSize: '36px', fontWeight: '700' }}>Admin Command Center</h1>
            <p style={{ color: 'var(--text-muted)' }}>Manage master records and verify student submissions</p>
          </div>
        </header>

        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '40px' }}>

          <div className="glass stat-card" style={{ borderTop: '4px solid var(--primary)' }}>
            <span className="stat-label">Total Verified Assets</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
              <span className="stat-value">{stats.totalSecured}</span>
              <span style={{ fontSize: '12px', color: 'var(--success)', marginBottom: '8px' }}>🔐 Secured</span>
            </div>
            <div style={{ marginTop: '10px', height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: '100%', height: '100%', background: 'var(--primary)' }}></div>
            </div>
          </div>

          <div className="glass stat-card" style={{ borderTop: '4px solid var(--danger)' }}>
            <span className="stat-label">Fraud Attempt Rate</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
              <span className="stat-value" style={{ color: 'var(--danger)' }}>{stats.fraudRate}%</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Rejected</span>
            </div>
            <div style={{ marginTop: '10px', height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${stats.fraudRate}%`, height: '100%', background: 'var(--danger)' }}></div>
            </div>
          </div>

          <div className="glass stat-card" style={{ borderTop: '4px solid var(--warning)' }}>
            <span className="stat-label">Average AI Risk</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
              <span className="stat-value" style={{ color: 'var(--warning)' }}>{stats.avgRiskScore}%</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Risk Score</span>
            </div>
            <div style={{ marginTop: '10px', height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${stats.avgRiskScore}%`, height: '100%', background: 'var(--warning)', boxShadow: '0 0 10px var(--warning)' }}></div>
            </div>
          </div>

        </div>

        {active === "upload" && (
          <div className="glass" style={{ padding: '40px', maxWidth: '800px' }}>
            <h3 style={{ marginBottom: '24px' }}>Register Master Document</h3>
            <form onSubmit={uploadOriginal} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="stat-label" style={{ marginBottom: '8px', display: 'block' }}>Department</label>
                <select className="input-premium" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                  <option value="">Select Department</option>
                  {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="stat-label" style={{ marginBottom: '8px', display: 'block' }}>Academic Year</label>
                <select className="input-premium" required value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                  <option value="">Select Year</option>
                  {years.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="stat-label" style={{ marginBottom: '8px', display: 'block' }}>Document Type</label>
                <select className="input-premium" required value={form.docType} onChange={(e) => setForm({ ...form, docType: e.target.value })}>
                  <option value="">Select Type</option>
                  {docTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="stat-label" style={{ marginBottom: '8px', display: 'block' }}>Upload Master Document (PDF)</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  style={{
                    border: `2px dashed ${isDragging ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)',
                    padding: '30px',
                    textAlign: 'center',
                    background: isDragging ? 'var(--primary-glow)' : 'var(--surface-hover)',
                    transition: 'var(--transition)',
                    cursor: 'pointer',
                    transform: isDragging ? 'scale(1.02)' : 'scale(1)'
                  }} onMouseOver={e => !isDragging && (e.currentTarget.style.borderColor = 'var(--primary)')} onMouseOut={e => !isDragging && (e.currentTarget.style.borderColor = 'var(--border)')}>
                  <input type="file" required accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} style={{ display: 'none' }} id="admin-file-upload" />
                  <label htmlFor="admin-file-upload" style={{ cursor: 'pointer', display: 'block', width: '100%' }}>
                    <div style={{ fontSize: '32px', marginBottom: '10px' }}>{isDragging ? '📥' : '📄'}</div>
                    <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{file ? file.name : isDragging ? "Drop PDF Master here!" : "Click to select or drag master document"}</div>
                  </label>
                </div>
              </div>
              <button className="btn-premium" style={{ gridColumn: 'span 2', padding: '16px' }}>Secure Document Upload</button>
            </form>
          </div>
        )}

        {active === "originals" && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '15px' }}>
              <button className="nav-item" style={{ border: '1px solid var(--border)', background: 'var(--surface)', padding: '8px 16px', width: 'auto', gap: '8px' }} onClick={exportTableToCSV}>
                <span>📊</span> Export Registry to CSV
              </button>
            </div>
            <div className="glass table-container">
              <table>
                <thead>
                  <tr>
                    <th>Filename</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {originals.map((o) => (
                    <tr key={o.id}>
                      <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <a href={o.filename} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>View PDF</a>
                      </td>
                      <td>{o.department}</td>
                      <td>{o.year}</td>
                      <td>
                        <button className="nav-item" onClick={() => deleteOriginal(o.id)} style={{ color: 'var(--danger)', width: 'auto', padding: '4px 8px' }}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {active === "companies" && (
          <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
            {companies.map((c) => (
              <div key={c.id} className="glass" style={{ padding: '24px', borderLeft: '4px solid var(--primary)', borderRadius: 'var(--radius)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                  <div>
                    <h3 style={{ margin: '0 0 5px 0', fontSize: '20px' }}>{c.name || "Corporate Account"}</h3>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Verified Hiring Partner</div>
                  </div>
                  <span className="badge badge-success">Active</span>
                </div>

                <div style={{ marginBottom: '10px', fontSize: '14px', color: 'var(--text-main)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Contact Email:</span><br />
                  <b>{c.email}</b>
                </div>

                <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                  <button className="btn-premium" style={{ flex: 1, padding: '8px', fontSize: '12px' }} onClick={() => alert("Partner details overview would show here.")}>View Profile</button>
                </div>
              </div>
            ))}
            {companies.length === 0 && (
              <div className="glass" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                No active companies registered.
              </div>
            )}
          </div>
        )}
      </main>

      {/* AI SMART AUDIT MODAL */}
      {showInsights && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '20px', backdropFilter: 'blur(8px)'
        }}>
          <div className="glass animate-fade-in" style={{ maxWidth: '650px', width: '100%', padding: '40px', border: '1px solid var(--primary)' }}>
            <h2 className="gradient-text" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span>🤖</span> AI Smart Audit Insights
            </h2>
            <div className="glass" style={{ background: 'var(--surface-hover)', padding: '24px', borderRadius: 'var(--radius)', whiteSpace: 'pre-wrap', lineHeight: '1.7', fontSize: '15px' }}>
              {activeInsight}
            </div>
            <div style={{ marginTop: '20px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
              ⚠️ AI findings are for review assistance only. Final decision rests with the administrator.
            </div>
            <button className="btn-premium" style={{ marginTop: '30px', width: '100%' }} onClick={() => setShowInsights(false)}>Close Analysis</button>
          </div>
        </div>
      )}
    </div>
  );
}

