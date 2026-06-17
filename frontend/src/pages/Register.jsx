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
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-main">
      <Navbar />

      <div className="flex-1 flex justify-center items-center px-4 py-10">
        <div className="w-full max-w-lg p-8 rounded-2xl bg-white/5 border border-white/10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] backdrop-blur-md flex flex-col gap-6 animate-fade-in">
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <img src="/notarix.svg" alt="Notarix Logo" className="w-16 h-16 rounded-xl shadow-[0_10px_25px_rgba(37,99,235,0.4)]" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-blue-400 bg-clip-text text-transparent">Join Notarix</h2>
            <p className="text-slate-400 text-sm mt-1">Secure Document Verification Framework</p>
          </div>

          <form onSubmit={submit} className="flex flex-col gap-5">
            <div>
              <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Name</label>
              <input
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-md text-white font-medium placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                placeholder="John Doe"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-md text-white font-medium placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                placeholder="name@company.com"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="relative">
              <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
              <input
                type={showPassword ? "text" : "password"}
                className="w-full pl-4 pr-12 py-3 bg-slate-900/60 border border-white/10 rounded-md text-white font-medium placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                placeholder="••••••••"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-[38px] text-slate-400 hover:text-white transition-colors duration-300 focus:outline-none"
              >
                {showPassword ? "👁️‍🗨️" : "👁️"}
              </button>
            </div>

            <div>
              <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Account Type</label>
              <select
                className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-md text-white font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 cursor-pointer"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="" className="bg-slate-950 text-slate-100">Select Type</option>
                <option value="student" className="bg-slate-950 text-slate-100">🎓 Student</option>
                <option value="admin" className="bg-slate-950 text-slate-100">🛠️ Admin</option>
                <option value="company" className="bg-slate-950 text-slate-100">🏢 Company</option>
              </select>
            </div>

            {form.role === 'student' && (
              <div className="flex flex-col gap-5 border-t border-white/10 pt-5 mt-2 animate-fade-in">
                <div>
                  <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Institution Name</label>
                  <input
                    className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-md text-white font-medium placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                    placeholder="e.g. Stanford University"
                    required
                    value={form.institution}
                    onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Student ID</label>
                  <input
                    className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-md text-white font-medium placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                    placeholder="e.g. STU-2026-X1Y2"
                    required
                    value={form.studentIdStr}
                    onChange={(e) => setForm({ ...form, studentIdStr: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Enrollment Status</label>
                  <select
                    className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-md text-white font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 cursor-pointer"
                    required
                    value={form.enrollment}
                    onChange={(e) => setForm({ ...form, enrollment: e.target.value })}
                  >
                    <option value="" className="bg-slate-950 text-slate-100">Select Status</option>
                    <option value="Full-Time 🎓" className="bg-slate-950 text-slate-100">Full-Time 🎓</option>
                    <option value="Part-Time 📚" className="bg-slate-950 text-slate-100">Part-Time 📚</option>
                    <option value="Alumni 🌟" className="bg-slate-950 text-slate-100">Alumni 🌟</option>
                  </select>
                </div>
              </div>
            )}

            <button type="submit" className="w-full px-6 py-3.5 mt-2 rounded-md bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold shadow-[0_4px_15px_rgba(37,99,235,0.4)] hover:shadow-[0_8px_25px_rgba(37,99,235,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none flex justify-center items-center gap-2" disabled={loading}>
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Creating Account...
                </>
              ) : "Create Free Account"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400">
            Already have an account? <Link to="/login" className="text-blue-400 hover:text-blue-300 transition-colors font-semibold no-underline ml-1">Log in here</Link>
          </p>
        </div>
      </div>

      <footer className="py-6 text-center text-slate-500 text-xs border-t border-white/5">
        © 2026 Notarix – A Digital Solution | Pune, Maharashtra, India
      </footer>
    </div>
  );
}
