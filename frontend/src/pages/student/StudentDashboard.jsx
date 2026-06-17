import { useEffect, useState } from "react";
import API from "../../api";
import { useNavigate } from "react-router-dom";
import { QRCodeSVG } from 'qrcode.react';

export default function StudentDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("list"); // default to list
  const [docs, setDocs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  const userName = localStorage.getItem("userName") || "Notarix User";
  const userId = localStorage.getItem("userId") || "00000000-0000-0000-0000-000000000000";

  // Editable Profile States
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [institution, setInstitution] = useState(localStorage.getItem('userInstitution') || 'Global Tech University');
  const [studentIdStr, setStudentIdStr] = useState(localStorage.getItem('userStudentId') || `STU-26-${userId.split('-')[0].toUpperCase()}`);
  const [enrollment, setEnrollment] = useState(localStorage.getItem('userEnrollment') || 'Full-Time 🎓');

  // QR Code Modal State
  const [showQR, setShowQR] = useState(false);
  const [activeQRvid, setActiveQRvid] = useState("");
  const [activeQRname, setActiveQRname] = useState("");

  const [file, setFile] = useState(null);
  const [studentName, setStudentName] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [docType, setDocType] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const departments = ["IT", "CS", "ENTC", "Mechanical", "Civil"];
  const years = ["2024", "2025", "2026", "2027"];
  const docTypes = ["Marksheet", "SSC", "HSC", "LC", "Degree", "Diploma"];

  const [studentInvites, setStudentInvites] = useState([]);

  const loadStudentInvites = async () => {
    try {
      const res = await API.get("/student/invites");
      setStudentInvites(res.data || []);
    } catch (err) {
      console.error("Failed to load invites:", err);
    }
  };

  const loadDocs = async () => {
    try {
      const res = await API.get("/student/my-documents");
      setDocs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadNotifications = async () => {
    try {
      const res = await API.get("/student/notifications");
      setNotifications(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    Promise.all([loadDocs(), loadNotifications(), loadStudentInvites()]);
  }, []);


  const upload = async (e) => {
    e.preventDefault();
    if (!file || !studentName || !department || !year || !docType) {
      alert("Please fill all fields");
      return;
    }

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("studentName", studentName.trim());
      fd.append("department", department.trim());
      fd.append("year", year.trim());
      fd.append("docType", docType.trim());

      await API.post("/student/upload", fd);
      alert("Document uploaded successfully!");

      setFile(null);
      setStudentName("");
      setDepartment("");
      setYear("");
      setDocType("");
      setActiveTab("list");
      loadDocs();
      loadStudentInvites();
    } catch (err) {
      alert("Upload failed. Please try again.");
    }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this document?")) return;
    try {
      await API.delete("/student/delete/" + id);
      loadDocs();
      loadStudentInvites();
    } catch {
      alert("Delete failed");
    }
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

  const downloadDoc = async (doc) => {
    try {
      const res = await API.get("/student/download/" + doc.id, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.status === "approved" ? `VERIFIED_${doc.docType}.pdf` : `${doc.docType}.pdf`;
      a.click();
    } catch {
      alert("Download failed");
    }
  };
  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const getStatusBadge = (s) => {
    const cls = s === 'approved' ? 'badge-success' : s === 'rejected' ? 'badge-danger' : 'badge-pending';
    return <span className={`badge ${cls}`}>{s}</span>;
  };

  return (
    <div className="dashboard-container">
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)}></div>

      {/* ===== SIDEBAR ===== */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <img src="/notarix.svg" alt="Notarix Logo" style={{ width: '38px', height: '38px', borderRadius: '10px', boxShadow: '0 0 15px var(--primary-glow)' }} />
          <div>
            <div style={{ fontSize: '20px', fontWeight: '700' }}>Student</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Portal</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === "notifications" ? "active" : ""}`}
            onClick={() => setActiveTab("notifications")}
          >
            📢 Notifications
          </button>
          <button
            className={`nav-item ${activeTab === "invites" ? "active" : ""}`}
            onClick={() => setActiveTab("invites")}
          >
            ✉️ Company Requests
            {studentInvites.filter(i => i.status === 'Pending Upload').length > 0 && (
              <span className="badge" style={{ marginLeft: 'auto', fontSize: '10px', padding: '2px 6px', background: 'var(--warning)', color: 'black' }}>
                {studentInvites.filter(i => i.status === 'Pending Upload').length}
              </span>
            )}
          </button>

          <button
            className={`nav-item ${activeTab === "upload" ? "active" : ""}`}
            onClick={() => setActiveTab("upload")}
          >
            📤 Upload Document
          </button>


          <button
            className={`nav-item ${activeTab === "list" ? "active" : ""}`}
            onClick={() => setActiveTab("list")}
          >
            📄 My Documents
          </button>

          <button
            className={`nav-item ${activeTab === "analysis" ? "active" : ""}`}
            onClick={() => setActiveTab("analysis")}
          >
            🔍 AI Analysis
          </button>
        </nav>


        <div style={{ marginTop: 'auto' }}>
          <button className="nav-item" onClick={logout} style={{ color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            🚪 Logout
          </button>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <main className="main-content animate-fade-in">
        <header style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? '✕' : '☰'}
            </button>
            <div>
              <h1 className="gradient-text" style={{ fontSize: '36px', fontWeight: '700' }}>
                {activeTab === "notifications" ? "Company Announcements" : activeTab === "upload" ? "Submit New Document" : activeTab === "analysis" ? "AI Rejection Analysis" : activeTab === "invites" ? "Company Document Requests" : "Your Documents"}
              </h1>
              <p style={{ color: 'var(--text-muted)' }}>
                {activeTab === "notifications" ? "Important updates and deadlines from Verifying Companies" : activeTab === "analysis" ? "Detailed feedback on document mismatches generated by AI" : activeTab === "invites" ? "View and respond to document upload requests initiated by hiring companies" : "Manage and track your document verification progress"}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div className="glass" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer', transition: 'var(--transition)' }} onClick={() => setShowProfileModal(true)} onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'} onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }} className="hide-on-mobile">
                <span style={{ fontSize: '14px', fontWeight: '600' }}>{userName}</span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{institution}</span>
              </div>
              <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '18px' }}>
                {userName.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {activeTab === "notifications" ? (
          <div className="animate-fade-in" style={{ display: 'grid', gap: '20px' }}>
            {notifications.map(notif => {
              const hasPrefix = notif.title && notif.title.startsWith('[') && notif.title.includes(']');
              const category = hasPrefix ? notif.title.substring(1, notif.title.indexOf(']')) : 'General Update 📢';
              const cleanTitle = hasPrefix ? notif.title.substring(notif.title.indexOf(']') + 1).trim() : notif.title;

              const getCategoryStyle = (cat) => {
                if (cat.includes('Job Openings')) return { background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)' };
                if (cat.includes('Hiring Results')) return { background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6', border: '1px solid rgba(139, 92, 246, 0.2)' };
                if (cat.includes('Interview')) return { background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.2)' };
                return { background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.2)' };
              };

              return (
                <div key={notif.id} className="glass" style={{ padding: '24px', borderLeft: '4px solid var(--primary)', borderRadius: 'var(--radius)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <span className="badge" style={{ ...getCategoryStyle(category), width: 'fit-content', fontSize: '11px', padding: '4px 10px' }}>
                        {category}
                      </span>
                      <h3 style={{ margin: 0, fontSize: '20px', color: 'var(--text-main)', fontWeight: '700' }}>{cleanTitle}</h3>
                    </div>
                    <span className="badge" style={{ background: 'var(--surface)', border: '1px solid var(--border)', fontSize: '11px' }}>{new Date(notif.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--primary)', marginBottom: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>🏢</span> <span>Posted by {notif.companyName}</span>
                  </div>
                  <p style={{ margin: 0, lineHeight: '1.6', fontSize: '15px', color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>
                    {notif.message}
                  </p>
                </div>
              );
            })}
            {notifications.length === 0 && (
              <div className="glass" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '48px', marginBottom: '20px' }}>📭</div>
                <p>No new announcements from companies right now.</p>
              </div>
            )}
          </div>
        ) : activeTab === "upload" ? (

          <div className="glass" style={{ padding: '40px', maxWidth: '800px' }}>
            <form onSubmit={upload} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Full Name</label>
                <input className="input-premium" required value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Enter your full name" />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Department</label>
                <select className="input-premium" required value={department} onChange={(e) => setDepartment(e.target.value)}>
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Year of Study</label>
                <select className="input-premium" required value={year} onChange={(e) => setYear(e.target.value)}>
                  <option value="">Select Year</option>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Document Category</label>
                <select className="input-premium" required value={docType} onChange={(e) => setDocType(e.target.value)}>
                  <option value="">Select Category</option>
                  {docTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Upload PDF Document</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  style={{
                    border: `2px dashed ${isDragging ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)',
                    padding: '40px',
                    textAlign: 'center',
                    background: isDragging ? 'var(--primary-glow)' : 'var(--surface-hover)',
                    transition: 'var(--transition)',
                    cursor: 'pointer',
                    transform: isDragging ? 'scale(1.02)' : 'scale(1)'
                  }} onMouseOver={e => !isDragging && (e.currentTarget.style.borderColor = 'var(--primary)')} onMouseOut={e => !isDragging && (e.currentTarget.style.borderColor = 'var(--border)')}>
                  <input type="file" required accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} style={{ display: 'none' }} id="file-upload" />
                  <label htmlFor="file-upload" style={{ cursor: 'pointer', display: 'block', width: '100%' }}>
                    <div style={{ fontSize: '40px', marginBottom: '10px' }}>{isDragging ? '📥' : '📄'}</div>
                    <div style={{ fontWeight: '600' }}>{file ? file.name : isDragging ? "Drop PDF here!" : "Click to select or drag and drop"}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '5px' }}>Only PDF files are supported</div>
                  </label>
                </div>
              </div>

              <div style={{ gridColumn: 'span 2', marginTop: '10px' }}>
                <button type="submit" className="btn-premium" style={{ width: '100%', padding: '16px' }}>Upload & Verify Document</button>
              </div>
            </form>
          </div>
        ) : activeTab === "analysis" ? (
          <div style={{ display: 'grid', gap: '20px' }}>
            {docs.filter(d => d.status === 'rejected').map(d => (
              <div key={d.id} className="glass animate-fade-in" style={{ padding: '24px', borderLeft: '4px solid var(--danger)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                  <h3 style={{ margin: 0, maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <a href={d.filename} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>View Document</a>
                  </h3>
                  <span className="badge badge-danger">REJECTED</span>
                </div>
                <div className="glass" style={{ background: 'rgba(239, 68, 68, 0.05)', padding: '20px', borderRadius: 'var(--radius)' }}>
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <span style={{ fontSize: '20px' }}>🤖</span>
                    <strong style={{ color: 'var(--warning)' }}>AI Feedback:</strong>
                  </div>
                  <p style={{ margin: 0, lineHeight: '1.6', fontSize: '15px', color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>
                    {d.rejectionReason || "No detailed reason was provided for this rejection. Please contact the administrator for manual review."}
                  </p>

                </div>
                <div style={{ marginTop: '20px', display: 'flex', gap: '15px', fontSize: '13px', color: 'var(--text-muted)' }}>
                  <span>📅 Rejected on: {new Date(d.updatedAt).toLocaleDateString()}</span>
                  <span>📊 Similarity: {Math.round(d.similarity)}%</span>
                </div>
              </div>
            ))}
            {docs.filter(d => d.status === 'rejected').length === 0 && (
              <div className="glass" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '48px', marginBottom: '20px' }}>🎉</div>
                <p>Great! No rejected documents found.</p>
              </div>
            )}
          </div>
        ) : activeTab === "invites" ? (
          <div className="animate-fade-in">
            <div className="glass" style={{ padding: '0', overflow: 'hidden' }}>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Company Name</th>
                      <th>Required Document</th>
                      <th>Requested Department</th>
                      <th>Date Requested</th>
                      <th>Upload Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentInvites.map(invite => (
                      <tr key={invite.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ fontWeight: '600', color: 'var(--text-main)' }}>{invite.companyName}</td>
                        <td><span style={{ fontWeight: '500' }}>{invite.docType}</span></td>
                        <td>
                          <span className="badge" style={{ fontSize: '11px', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                            {invite.department}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                            {new Date(invite.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </td>
                        <td>
                          {invite.status === 'Pending Upload' ? (
                            <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                              Pending Upload ⌛
                            </span>
                          ) : invite.status === 'pending' ? (
                            <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                              Uploaded (Review Pending) 🔍
                            </span>
                          ) : invite.status === 'approved' ? (
                            <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                              Verified & Approved ✅
                            </span>
                          ) : (
                            <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                              Rejected ❌
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {invite.status === 'Pending Upload' ? (
                            <button
                              className="btn-premium"
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={() => {
                                setDocType(invite.docType);
                                setDepartment(invite.department);
                                setStudentName(userName);
                                setActiveTab("upload");
                              }}
                            >
                              Upload Now 📤
                            </button>
                          ) : (
                            <span style={{ color: 'var(--success)', fontSize: '13px', fontWeight: '500' }}>Completed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {studentInvites.length === 0 && (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                          No document requests received from companies yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass" style={{ padding: '0', overflow: 'hidden' }}>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Filename</th>
                    <th>Type</th>
                    <th>Department</th>
                    <th>Similarity Score</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {docs.map((d) => (
                    <tr key={d.id}>
                      <td style={{ fontWeight: '600', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <button onClick={() => downloadDoc(d)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: 0, fontSize: '14px', textDecoration: 'underline' }}>
                          Download Document
                        </button>
                      </td>
                      <td><span className="badge" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>{d.docType}</span></td>
                      <td>{d.department}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ flex: 1, height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{
                              width: d.status === 'pending' ? '0%' : `${d.similarity || 0}%`,
                              height: '100%',
                              background: d.status === 'pending' ? 'var(--border)' : (d.similarity || 0) > 80 ? 'var(--success)' : (d.similarity || 0) > 50 ? 'var(--warning)' : 'var(--danger)',
                              boxShadow: d.status === 'pending' ? 'none' : '0 0 10px currentColor'
                            }}></div>
                          </div>
                          <span style={{ fontWeight: '700', minWidth: '50px', color: d.status === 'pending' ? 'var(--text-muted)' : 'inherit' }}>
                            {d.status === 'pending' ? 'Pending' : `${Math.round(d.similarity || 0)}%`}
                          </span>
                        </div>
                      </td>
                      <td>
                        {d.status === 'approved' ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span className="badge badge-success">{d.status}</span>
                            <a
                              href={`/verify/${d.verificationId}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{ fontSize: '10px', color: 'var(--primary)', textDecoration: 'none' }}
                            >
                              🔗 Share Link
                            </a>
                            <button
                              onClick={() => { setActiveQRvid(d.verificationId); setActiveQRname(d.filename); setShowQR(true); }}
                              style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '10px', cursor: 'pointer', textAlign: 'left', padding: 0 }}
                            >
                              📱 Get QR Code
                            </button>
                          </div>
                        ) : getStatusBadge(d.status)}
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          {d.status === 'rejected' && d.rejectionReason && (
                            <button
                              className="btn-premium"
                              style={{ padding: '6px 12px', background: 'var(--warning)', fontSize: '11px' }}
                              onClick={() => alert(`AI Feedback:\n\n${d.rejectionReason}`)}
                            >
                              💡 Why?
                            </button>
                          )}
                          <button className="nav-item" onClick={() => del(d.id)} style={{ padding: '6px 12px', color: 'var(--danger)', width: 'auto', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                            Delete
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}
                  {docs.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '48px', marginBottom: '20px' }}>📭</div>
                        <p>No documents found. Start by uploading one!</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* QR CODE MODAL */}
      {showQR && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '20px', backdropFilter: 'blur(8px)'
        }}>
          <div className="glass animate-fade-in" style={{ maxWidth: '400px', width: '100%', padding: '40px', textAlign: 'center', border: '1px solid var(--primary)' }}>
            <h2 className="gradient-text" style={{ marginBottom: '10px' }}>Verification QR</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '30px' }}>{activeQRname}</p>

            <div style={{ background: 'white', padding: '20px', borderRadius: '8px', display: 'inline-block', marginBottom: '20px' }}>
              <QRCodeSVG
                value={`${window.location.origin}/verify/${activeQRvid}`}
                size={200}
                level={"H"}
                includeMargin={true}
              />
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-main)', marginBottom: '30px', lineHeight: '1.6' }}>
              Download this QR code and print it on your physical document. Anyone scanning it will instantly see your blockchain-verified proof!
            </p>

            <button className="btn-premium" style={{ width: '100%' }} onClick={() => setShowQR(false)}>Close Decoder</button>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {showProfileModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '20px', backdropFilter: 'blur(8px)'
        }}>
          <div className="glass animate-fade-in" style={{ maxWidth: '400px', width: '100%', padding: '40px' }}>
            <h2 style={{ marginBottom: '24px', textAlign: 'center' }}>Edit Identity Info</h2>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'left' }}>Institution Name</label>
              <input className="input-premium" style={{ width: '100%', padding: '12px' }} value={institution} onChange={(e) => setInstitution(e.target.value)} />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'left' }}>Student ID</label>
              <input className="input-premium" style={{ width: '100%', padding: '12px' }} value={studentIdStr} onChange={(e) => setStudentIdStr(e.target.value)} />
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'left' }}>Enrollment Status</label>
              <select className="input-premium" style={{ width: '100%', padding: '12px' }} value={enrollment} onChange={(e) => setEnrollment(e.target.value)}>
                <option value="Full-Time 🎓">Full-Time 🎓</option>
                <option value="Part-Time 📚">Part-Time 📚</option>
                <option value="Alumni 🌟">Alumni 🌟</option>
              </select>
            </div>

            <button className="btn-premium" style={{ width: '100%', padding: '12px' }} onClick={() => {
              localStorage.setItem('userInstitution', institution);
              localStorage.setItem('userStudentId', studentIdStr);
              localStorage.setItem('userEnrollment', enrollment);
              setShowProfileModal(false);
            }}>Save Profile</button>
            <button className="btn-premium" style={{ width: '100%', padding: '12px', marginTop: '10px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-main)', boxShadow: 'none' }} onClick={() => setShowProfileModal(false)}>Cancel</button>
          </div>
        </div>
      )}

    </div>
  );
}
