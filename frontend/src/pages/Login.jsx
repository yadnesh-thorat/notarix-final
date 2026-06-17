import { useState } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-main">
      <Navbar />

      <div className="flex-1 flex justify-center items-center px-4 py-10 lg:py-20 gap-16 flex-wrap max-w-6xl mx-auto w-full">
        {/* HERO INFORMATION SECTION */}
        <div className="hidden lg:flex flex-col gap-6 max-w-lg">
          <h1 className="text-5xl font-extrabold leading-tight tracking-tight bg-gradient-to-r from-white via-slate-100 to-blue-500 bg-clip-text text-transparent">
            The Future of Credential Trust
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed">
            Notarix blends <strong className="text-white">Artificial Intelligence</strong> with <strong className="text-white">Ethereum Blockchain</strong> technology to instantly verify the authenticity of academic and professional documents.
          </p>

          <div className="flex flex-col gap-4 mt-4">
            <div className="p-5 rounded-xl bg-white/5 border border-white/10 border-l-4 border-l-blue-500 shadow-md">
              <h3 className="text-base font-semibold text-white mb-2 flex items-center gap-2">⏱️ Instant Verification</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Cut standard background checks from weeks down to seconds using immutable cryptographic hashes.</p>
            </div>

            <div className="p-5 rounded-xl bg-white/5 border border-white/10 border-l-4 border-l-cyan-500 shadow-md">
              <h3 className="text-base font-semibold text-white mb-2 flex items-center gap-2">🛡️ Zero Fraud Guarantee</h3>
              <p className="text-sm text-slate-400 leading-relaxed">AI-powered semantic analysis detects forged text natively, while the Blockchain definitively anchors the ultimate truth.</p>
            </div>
          </div>
        </div>

        {/* LOGIN FORM SECTION */}
        <div className="w-full max-w-md p-8 rounded-2xl bg-white/5 border border-white/10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] backdrop-blur-md flex flex-col gap-6">
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <img src="/notarix.svg" alt="Notarix Logo" className="w-16 h-16 rounded-xl shadow-[0_10px_25px_rgba(37,99,235,0.4)]" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-blue-400 bg-clip-text text-transparent">Welcome Back</h2>
            <p className="text-slate-400 text-sm mt-1">Secure Blockchain Document Verification</p>
          </div>

          <form onSubmit={login} className="flex flex-col gap-5">
            <div>
              <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-md text-white font-medium placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                placeholder="name@company.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="relative">
              <label className="block mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
              <input
                type={showPassword ? "text" : "password"}
                className="w-full pl-4 pr-12 py-3 bg-slate-900/60 border border-white/10 rounded-md text-white font-medium placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-[38px] text-slate-400 hover:text-white transition-colors duration-300 focus:outline-none"
              >
                {showPassword ? "👁️‍🗨️" : "👁️"}
              </button>
            </div>

            <button type="submit" className="w-full px-6 py-3.5 mt-2 rounded-md bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold shadow-[0_4px_15px_rgba(37,99,235,0.4)] hover:shadow-[0_8px_25px_rgba(37,99,235,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none flex justify-center items-center gap-2" disabled={loading}>
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Authenticating...
                </>
              ) : "Login Securely"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400">
            Don't have an account? <Link to="/register" className="text-blue-400 hover:text-blue-300 transition-colors font-semibold no-underline ml-1">Create one here</Link>
          </p>

          <div className="border-t border-white/10 pt-5 text-center">
            <p className="text-xs text-slate-400 mb-3 font-medium">External Employer or Institution?</p>
            <button
              className="w-full bg-transparent border border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/10 text-blue-400 hover:text-blue-300 px-4 py-2.5 rounded-md cursor-pointer text-xs font-semibold tracking-wide transition-all duration-300"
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

      <footer className="py-6 text-center text-slate-500 text-xs border-t border-white/5">
        © 2026 Notarix – A Digital Solution | Pune, Maharashtra, India
      </footer>
    </div>
  );
}
