import { useState } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    institution: "Global Tech University",
    studentIdStr: "",
    enrollment: "Full-Time 🎓"
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!form.role) {
      alert("Please select an account type");
      return;
    }
    try {
      setLoading(true);
      await API.post("/auth/register", form);
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      alert("Registration failed. Email may already exist.");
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
        padding: '40px 20px'
      }}>
        <div className="glass animate-fade-in" style={{
          width: '100%',
          maxWidth: '500px',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          margin: 'auto'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
              <img src="/notarix.svg" alt="Notarix Logo" style={{ width: '64px', height: '64px', borderRadius: '16px', boxShadow: '0 10px 25px var(--primary-glow)' }} />
            </div>
            <h1 className="gradient-text" style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>Join Notarix</h1>
            <p style={{ color: 'var(--text-muted)' }}>Secure Document Verification Framework</p>
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Full Name</label>
              <input
                className="input-premium"
                placeholder="John Doe"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Email Address</label>
              <input
                type="email"
                className="input-premium"
                placeholder="name@company.com"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Password</label>
              <input
                type={showPassword ? "text" : "password"}
                className="input-premium"
                placeholder="••••••••"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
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

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Account Type</label>
              <select
                className="input-premium"
                required
                style={{ appearance: 'none' }}
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="" style={{ background: '#0f172a' }}>Select Type</option>
                <option value="student" style={{ background: '#0f172a' }}>🎓 Student</option>
                <option value="admin" style={{ background: '#0f172a' }}>🛠️ Admin</option>
                <option value="company" style={{ background: '#0f172a' }}>🏢 Company</option>
              </select>
            </div>

            {form.role === 'student' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '8px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Institution Name</label>
                  <input
                    className="input-premium"
                    placeholder="e.g. Stanford University"
                    required
                    value={form.institution}
                    onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Student ID</label>
                  <input
                    className="input-premium"
                    placeholder="e.g. STU-2026-X1Y2"
                    required
                    value={form.studentIdStr}
                    onChange={(e) => setForm({ ...form, studentIdStr: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Enrollment Status</label>
                  <select
                    className="input-premium"
                    required
                    style={{ appearance: 'none' }}
                    value={form.enrollment}
                    onChange={(e) => setForm({ ...form, enrollment: e.target.value })}
                  >
                    <option value="" style={{ background: '#0f172a' }}>Select Status</option>
                    <option value="Full-Time 🎓" style={{ background: '#0f172a' }}>Full-Time 🎓</option>
                    <option value="Part-Time 📚" style={{ background: '#0f172a' }}>Part-Time 📚</option>
                    <option value="Alumni 🌟" style={{ background: '#0f172a' }}>Alumni 🌟</option>
                  </select>
                </div>
              </div>
            )}

            <button type="submit" className="btn-premium" disabled={loading} style={{ marginTop: '10px' }}>
              {loading ? "Creating Account..." : "Create Free Account"}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Log in here</Link>
          </p>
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
