import { useState, useEffect } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Persistent session enabled: no longer clearing storage on mount

  const login = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await API.post("/auth/login", { email, password });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("userName", res.data.user.name || "Student");
      localStorage.setItem("userId", res.data.user.id || "0000-0000");
      localStorage.setItem("userInstitution", res.data.user.institution || "Global Tech University");
      localStorage.setItem("userStudentId", res.data.user.studentIdStr || `STU-26-${(res.data.user.id || "0000").split('-')[0].toUpperCase()}`);
      localStorage.setItem("userEnrollment", res.data.user.enrollment || "Full-Time 🎓");

      if (res.data.user.role === "admin") navigate("/admin");
      else if (res.data.user.role === "student") navigate("/student");
      else navigate("/company");
    } catch (err) {
      alert("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <div style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        padding: '40px 20px',
        gap: '60px',
        flexWrap: 'wrap',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>

        {/* HERO INFORMATION SECTION */}
        <div className="hide-on-mobile animate-fade-in" style={{
          flex: '1 1 400px',
          maxWidth: '550px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          margin: 'auto 0'
        }}>
          <h1 className="gradient-text" style={{ fontSize: '48px', fontWeight: '800', lineHeight: '1.2', margin: 0 }}>
            The Future of Credential Trust
          </h1>
          <p style={{ fontSize: '18px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
            Notarix blends <strong>Artificial Intelligence</strong> with <strong>Ethereum Blockchain</strong> technology to instantly verify the authenticity of academic and professional documents.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
            <div className="glass" style={{ padding: '20px', borderRadius: '12px', borderLeft: '4px solid var(--primary)' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: 'var(--text-main)' }}>⏱️ Instant Verification</h3>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.5' }}>Cut standard background checks from weeks down to seconds using immutable cryptographic hashes.</p>
            </div>

            <div className="glass" style={{ padding: '20px', borderRadius: '12px', borderLeft: '4px solid var(--accent)' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: 'var(--text-main)' }}>🛡️ Zero Fraud Guarantee</h3>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.5' }}>AI-powered semantic analysis detects forged text natively, while the Blockchain definitively anchors the ultimate truth.</p>
            </div>
          </div>
        </div>

        {/* LOGIN FORM SECTION */}
        <div className="glass animate-fade-in" style={{
          width: '100%',
          maxWidth: '450px',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          margin: 'auto 0'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
              <img src="/notarix.svg" alt="Notarix Logo" style={{ width: '64px', height: '64px', borderRadius: '16px', boxShadow: '0 10px 25px var(--primary-glow)' }} />
            </div>
            <h1 className="gradient-text" style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>Welcome Back</h1>
            <p style={{ color: 'var(--text-muted)' }}>Secure Blockchain Document Verification</p>
          </div>

          <form onSubmit={login} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Email Address</label>
              <input
                type="email"
                className="input-premium"
                placeholder="name@company.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Password</label>
              <input
                type={showPassword ? "text" : "password"}
                className="input-premium"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '40px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '18px',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0'
                }}
              >
                {showPassword ? "👁️‍🗨️" : "👁️"}
              </button>
            </div>

            <button type="submit" className="btn-premium" disabled={loading} style={{ marginTop: '10px' }}>
              {loading ? (
                <>
                  <span className="spinner"></span> Authenticating...
                </>
              ) : "Login Securely"}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Create one here</Link>
          </p>

          <div style={{ marginTop: '20px', borderTop: '1px solid var(--border)', paddingTop: '20px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>External Employer or Institution?</p>
            <button
              className="nav-item"
              style={{ width: '100%', border: '1px solid rgba(59, 130, 246, 0.3)', color: 'var(--primary)', fontSize: '12px', padding: '10px' }}
              onClick={() => {
                const vid = prompt("Enter Verification ID (e.g., VR...)");
                if (vid) navigate(`/verify/${vid}`);
              }}
            >
              🛡️ Verify Student Credential
            </button>
          </div>
        </div>

      </div>

      <footer style={{
        padding: '30px',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '14px'
      }}>
        © 2026 Notarix – A Digital Solution | Pune, Maharashtra, India
      </footer>
    </div>
  );
}
