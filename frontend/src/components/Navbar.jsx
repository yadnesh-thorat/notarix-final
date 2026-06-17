import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    const isTokenValid = token && token !== "undefined" && token !== "null";
    const isRoleValid = role && ["student", "admin", "company"].includes(role);
    const isAuthenticated = isTokenValid && isRoleValid;

    const logout = () => {
        localStorage.clear();
        navigate("/login");
    };

    return (
        <nav className="sticky top-0 z-50 flex items-center justify-between px-10 py-4 m-5 rounded-xl bg-white/5 backdrop-blur-md border border-white/10 shadow-lg">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.4)] overflow-hidden">
                    <img src="/notarix.svg" alt="Notarix Logo" className="w-full h-full object-cover" />
                </div>
                <span className="text-2xl font-bold tracking-tight text-white">Notarix</span>
            </div>

            <div className="flex items-center gap-7">
                {!isAuthenticated ? (
                    <>
                        <Link to="/login" className="text-slate-400 hover:text-white transition-colors duration-300 font-medium no-underline">Login</Link>
                        <Link to="/register" className="px-6 py-3 rounded-md bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold shadow-[0_4px_15px_rgba(37,99,235,0.4)] hover:shadow-[0_8px_25px_rgba(37,99,235,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 text-center no-underline">Get Started</Link>
                    </>
                ) : (
                    <>
                        <span className="text-slate-400 text-sm">Logged in as <b className="text-white capitalize">{role}</b></span>
                        <button onClick={logout} className="bg-transparent border border-red-500/30 hover:border-red-500 text-red-500 hover:bg-red-500/10 px-4 py-2 rounded-lg cursor-pointer font-medium transition-all duration-300">Logout</button>
                    </>
                )}
            </div>
        </nav>
    );
}
