import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api";

export default function PublicVerify() {
    const { vid } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const res = await API.get(`/verify/status/${vid}`);
                setData(res.data);
            } catch (err) {
                setError(err.response?.data?.error || "Verification failed");
            } finally {
                setLoading(false);
            }
        };
        fetchStatus();
    }, [vid]);

    if (loading) return (
        <div className="dashboard-container" style={{ justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <div className="glass" style={{ padding: '40px', textAlign: 'center' }}>
                <div className="spinner"></div>
                <p style={{ marginTop: '20px' }}>Connecting to Blockchain Ledger...</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="dashboard-container" style={{ justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <div className="glass" style={{ padding: '40px', textAlign: 'center', borderTop: '4px solid var(--danger)' }}>
                <div style={{ fontSize: '48px' }}>❌</div>
                <h2 style={{ color: 'var(--danger)', marginBottom: '10px' }}>Verification Refused</h2>
                <p>{error}</p>
                <button className="btn-premium" style={{ marginTop: '20px' }} onClick={() => navigate('/')}>Go Home</button>
            </div>
        </div>
    );

    return (
        <div className="dashboard-container" style={{ padding: '40px', justifyContent: 'center' }}>
            <div className="main-content" style={{ maxWidth: '900px', margin: '0 auto', padding: '0' }}>
                <header style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <div style={{ fontSize: '60px', marginBottom: '10px' }}>🛡️</div>
                    <h1 className="gradient-text" style={{ fontSize: '42px', fontWeight: '800' }}>Notarix Certified</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Digital Credential Verification Service</p>
                </header>

                <div className="glass animate-fade-in" style={{ padding: '40px', position: 'relative', overflow: 'hidden' }}>
                    {/* Watermark */}
                    <div style={{ position: 'absolute', top: '-50px', right: '-50px', fontSize: '200px', opacity: 0.03, transform: 'rotate(-20deg)', pointerEvents: 'none' }}>VERIFIED</div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                        <div style={{ borderRight: '1px solid var(--border)', paddingRight: '30px' }}>
                            <h4 className="stat-label" style={{ marginBottom: '20px' }}>HOLDER INFORMATION</h4>
                            <div style={{ marginBottom: '15px' }}>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Student Name</div>
                                <div style={{ fontSize: '18px', fontWeight: '700' }}>{data.student}</div>
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Department</div>
                                <div style={{ fontSize: '16px' }}>{data.department}</div>
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Year of Passing</div>
                                <div style={{ fontSize: '16px' }}>{data.year}</div>
                            </div>
                        </div>

                        <div>
                            <h4 className="stat-label" style={{ marginBottom: '20px' }}>DOCUMENT STATUS</h4>
                            <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div className={`badge ${data.isAuthentic ? 'badge-success' : 'badge-danger'}`} style={{ padding: '10px 20px', fontSize: '14px' }}>
                                    {data.isAuthentic ? "✅ AUTHENTIC" : "⚠️ TAMPERED / REJECTED"}
                                </div>
                                <div style={{ fontWeight: '700', fontSize: '20px' }}>{data.similarity}% Match</div>
                            </div>

                            <div style={{ marginBottom: '15px' }}>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Document Type</div>
                                <div style={{ fontSize: '16px', fontWeight: '600' }}>{data.docType}</div>
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Verification ID</div>
                                <div style={{ fontSize: '16px', color: 'var(--primary)', fontFamily: 'monospace' }}>{vid}</div>
                            </div>
                        </div>
                    </div>

                    <div className="glass" style={{ marginTop: '30px', background: 'rgba(0,0,0,0.2)', padding: '20px', border: '1px solid var(--primary)' }}>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
                            <span style={{ fontSize: '20px' }}>⛓️</span>
                            <strong style={{ fontSize: '14px', letterSpacing: '1px' }}>BLOCKCHAIN AUDIT TRAIL</strong>
                        </div>
                        <div style={{ fontSize: '12px', fontFamily: 'monospace', color: 'var(--text-muted)', wordBreak: 'break-all' }}>
                            TX_HASH: {data.blockchainTx}
                        </div>
                        <div style={{ fontSize: '11px', marginTop: '10px', color: 'var(--success)' }}>
                            Verified via Smart Contract at {new Date(data.verifiedDate).toLocaleString()}
                        </div>
                    </div>
                </div>

                <footer style={{ textAlign: 'center', marginTop: '40px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    This is a cryptographically signed verification receipt. The original document hash is stored permanently on the blockchain ledger.
                </footer>
            </div>
        </div>
    );
}
