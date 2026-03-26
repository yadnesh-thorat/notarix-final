import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    const logout = () => {
        localStorage.clear();
        navigate("/login");
    };

    return (
        <nav className="glass" style={{
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            padding: '16px 40px',
            margin: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 20px var(--primary-glow)',
                    overflow: 'hidden'
                }}>
                    <img src="/notarix.svg" alt="Notarix Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <span style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '-0.5px' }}>Notarix</span>
            </div>

            <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                {!token ? (
                    <>
                        <Link to="/login" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: '500' }}>Login</Link>
                        <Link to="/register" className="btn-premium">Get Started</Link>
                    </>
                ) : (
                    <>
                        <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Logged in as <b style={{ color: 'white' }}>{role}</b></span>
                        <button onClick={logout} style={{
                            background: 'transparent',
                            border: '1px solid var(--danger)',
                            color: 'var(--danger)',
                            padding: '8px 16px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '500'
                        }}>Logout</button>
                    </>
                )}
            </div>
        </nav>
    );
}
