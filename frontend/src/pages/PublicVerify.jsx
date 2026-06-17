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
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 font-main">
            <div className="p-8 rounded-2xl bg-white/5 border border-white/10 shadow-lg text-center backdrop-blur-md">
                <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="mt-4 text-slate-400 font-medium">Connecting to Blockchain Ledger...</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 font-main">
            <div className="p-8 rounded-2xl bg-white/5 border border-red-500/20 border-t-4 border-t-red-500 shadow-lg text-center backdrop-blur-md max-w-md w-full">
                <div className="text-5xl mb-4">❌</div>
                <h2 className="text-2xl font-bold text-red-500 mb-2">Verification Refused</h2>
                <p className="text-slate-400">{error}</p>
                <button className="mt-6 px-6 py-2.5 rounded-md bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0" onClick={() => navigate('/')}>Go Home</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col justify-center bg-slate-950 text-slate-100 py-10 px-4 font-main">
            <div className="max-w-4xl mx-auto w-full">
                <header className="text-center mb-10">
                    <div className="text-6xl mb-3">🛡️</div>
                    <h1 className="text-4xl font-extrabold bg-gradient-to-r from-white via-slate-100 to-blue-500 bg-clip-text text-transparent">Notarix Certified</h1>
                    <p className="text-slate-400 mt-1">Digital Credential Verification Service</p>
                </header>

                <div className="p-8 md:p-12 rounded-2xl bg-white/5 border border-white/10 shadow-2xl backdrop-blur-md relative overflow-hidden">
                    {/* Watermark */}
                    <div className="absolute top-[-50px] right-[-50px] text-[200px] font-extrabold opacity-[0.02] rotate-[-20deg] select-none pointer-events-none text-white">
                        VERIFIED
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                        <div className="md:border-r md:border-white/10 md:pr-8">
                            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-6">HOLDER INFORMATION</h4>
                            <div className="mb-5">
                                <div className="text-xs text-slate-400 font-medium">Student Name</div>
                                <div className="text-xl font-bold text-white mt-1">{data.student}</div>
                            </div>
                            <div className="mb-5">
                                <div className="text-xs text-slate-400 font-medium">Department</div>
                                <div className="text-lg text-slate-200 mt-1">{data.department}</div>
                            </div>
                            <div className="mb-5">
                                <div className="text-xs text-slate-400 font-medium">Year of Passing</div>
                                <div className="text-lg text-slate-200 mt-1">{data.year}</div>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-6">DOCUMENT STATUS</h4>
                            <div className="mb-6 flex flex-wrap items-center gap-4">
                                <div className={`px-4 py-2 rounded-md font-bold text-xs tracking-wider border ${
                                    data.isAuthentic 
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                                        : 'bg-red-500/10 text-red-400 border-red-500/30'
                                }`}>
                                    {data.isAuthentic ? "✅ AUTHENTIC" : "⚠️ TAMPERED / REJECTED"}
                                </div>
                                <div className="text-2xl font-black text-white">{data.similarity}% Match</div>
                            </div>

                            <div className="mb-5">
                                <div className="text-xs text-slate-400 font-medium">Document Type</div>
                                <div className="text-lg font-semibold text-slate-200 mt-1">{data.docType}</div>
                            </div>
                            <div className="mb-5">
                                <div className="text-xs text-slate-400 font-medium">Verification ID</div>
                                <div className="text-lg font-bold text-blue-400 font-mono mt-1">{vid}</div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 p-6 rounded-xl bg-slate-900/60 border border-blue-500/20 shadow-md">
                        <div className="flex gap-2 items-center mb-3">
                            <span className="text-xl">⛓️</span>
                            <strong className="text-xs font-bold uppercase tracking-widest text-slate-200">BLOCKCHAIN AUDIT TRAIL</strong>
                        </div>
                        <div className="text-xs font-mono text-slate-400 break-all bg-black/30 p-3 rounded-md border border-white/5">
                            TX_HASH: {data.blockchainTx}
                        </div>
                        <div className="text-xs mt-3 text-emerald-400 font-medium flex items-center gap-1.5">
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            Verified via Smart Contract at {new Date(data.verifiedDate).toLocaleString()}
                        </div>
                    </div>
                </div>

                <footer className="text-center mt-10 text-slate-500 text-xs max-w-lg mx-auto leading-relaxed">
                    This is a cryptographically signed verification receipt. The original document hash is stored permanently on the blockchain ledger.
                </footer>
            </div>
        </div>
    );
}
