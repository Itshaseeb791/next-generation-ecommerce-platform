"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";

// ← Inner component that uses useSearchParams
function LoginForm() {
  const [user, setUser] = useState({ email: "", password: "" });
  const [buttonDisabled, setButtonDisabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Login failed");
      setSuccess(data.message);
      toast.success("Login Successful");
      if (data.role === "admin") router.push("/admin");
      else router.push("/");
    } catch (err: any) {
      const msg = err.message || "Something went wrong";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setButtonDisabled(!(user.email.length > 0 && user.password.length > 0));
  }, [user]);

  useEffect(() => {
    if (error || success) {
      const t = setTimeout(() => { setError(""); setSuccess(""); }, 3000);
      return () => clearTimeout(t);
    }
  }, [error, success]);

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam === "sessionExpired") setMessage("Session expired. Please login again.");
    else if (errorParam === "unauthorized") setMessage("You must be logged in to continue.");
  }, [searchParams]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap');
        @keyframes grid-drift { to { background-position: 0 60px; } }
        @keyframes orb-pulse { 0%,100%{opacity:.6;transform:scale(1)} 50%{opacity:1;transform:scale(1.08)} }
        @keyframes fade-up { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.2} }
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
        .grid-bg { animation: grid-drift 25s linear infinite; }
        .orb1 { animation: orb-pulse 5s ease-in-out infinite; }
        .orb2 { animation: orb-pulse 5s ease-in-out infinite 2.5s; }
        .fade-up { animation: fade-up 0.5s ease forwards; }
        .shake { animation: shake 0.4s ease; }
        .live-dot { animation: blink 1.2s infinite; }
        .input-field {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 4px;
          padding: 14px 16px;
          color: #fff;
          font-family: 'Barlow', sans-serif;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
        }
        .input-field::placeholder { color: rgba(255,255,255,0.2); }
        .input-field:focus { border-color: rgba(255,69,0,0.5); background: rgba(255,255,255,0.06); }
        .input-field:hover:not(:focus) { border-color: rgba(255,255,255,0.15); }
        .corner { position: absolute; width: 60px; height: 60px; border-color: #ff4500; border-style: solid; opacity: 0.3; }
      `}</style>

      <div
        className="min-h-screen flex bg-[#080808] relative overflow-hidden"
        style={{ fontFamily: "'Barlow', sans-serif" }}
      >
        {/* Grid bg */}
        <div
          className="grid-bg absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(rgba(255,69,0,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,69,0,0.05) 1px,transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Glow orbs */}
        <div className="orb1 absolute -top-40 -left-20 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(255,69,0,0.25) 0%,transparent 65%)", filter: "blur(70px)" }} />
        <div className="orb2 absolute -bottom-40 -right-20 w-[400px] h-[400px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(255,140,0,0.15) 0%,transparent 65%)", filter: "blur(60px)" }} />

        {/* ── LEFT PANEL ── */}
        <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-12 border-r border-[rgba(255,69,0,0.12)]">
          <Link
            href="/"
            style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "3px" }}
            className="text-white text-[28px] no-underline hover:text-[#ff4500] transition-colors z-10"
          >
            WEAR<span className="text-[#ff4500]">X</span>
          </Link>

          <div className="z-10 max-w-md">
            <div className="flex items-center gap-2 mb-6">
              <span className="live-dot w-1.5 h-1.5 rounded-full bg-[#ff4500]" />
              <span className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase">Members Portal</span>
            </div>

            <h1
              className="text-white mb-6"
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(52px,6vw,80px)", lineHeight: 0.92, letterSpacing: "1px" }}
            >
              Forge Your
              <span className="block text-[#ff4500]">Legacy.</span>
              <span className="block" style={{ WebkitTextStroke: "1.5px #ff4500", color: "transparent" }}>Train Harder.</span>
            </h1>

            <p className="text-white/35 text-[14px] leading-relaxed mb-8">
              Access exclusive drops, track your orders, and unlock member-only deals. Your IronX journey continues here.
            </p>

            <div className="flex gap-6">
              {[
                { num: "50K+", label: "Athletes" },
                { num: "200+", label: "Products" },
                { num: "4.9★", label: "Rating" },
              ].map(({ num, label }) => (
                <div key={label}>
                  <span className="block text-[#ff4500] text-[28px] leading-none" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{num}</span>
                  <span className="text-white/25 text-[10px] font-bold tracking-[1.5px] uppercase">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="z-10 border-l-2 border-[rgba(255,69,0,0.4)] pl-4">
            <p className="text-white/30 text-[13px] italic leading-relaxed">
              "The only bad workout is the one that didn't happen."
            </p>
          </div>

          <div className="corner" style={{ top: 20, left: 20, borderWidth: "2px 0 0 2px" }} />
          <div className="corner" style={{ bottom: 20, right: 20, borderWidth: "0 2px 2px 0" }} />
        </div>

        {/* ── RIGHT PANEL: FORM ── */}
        <div className="flex w-full lg:w-1/2 items-center justify-center px-6 py-12 relative z-10">
          <div className="w-full max-w-[420px] fade-up">

            <div className="flex lg:hidden justify-center mb-10">
              <Link href="/" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "3px" }} className="text-white text-[32px] no-underline">
                IRON<span className="text-[#ff4500]">X</span>
              </Link>
            </div>

            <div className="mb-8">
              <p className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase mb-2">Welcome back</p>
              <h2 className="text-white" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "42px", letterSpacing: "1px", lineHeight: 1 }}>
                {loading ? "Signing In..." : "Sign In"}
              </h2>
              <p className="text-white/30 text-[13px] mt-2">Enter your credentials to access your account.</p>
            </div>

            {message && (
              <div className="flex items-center gap-2 bg-[rgba(255,69,0,0.08)] border border-[rgba(255,69,0,0.25)] rounded-md px-4 py-3 mb-6">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <p className="text-[#ff6a2f] text-[12px] font-semibold">{message}</p>
              </div>
            )}

            <form onSubmit={handle} className="space-y-5">
              <div>
                <label className="block text-white/40 text-[11px] font-bold tracking-[1.5px] uppercase mb-2">Email Address</label>
                <div className="relative">
                  <input type="email" required placeholder="you@example.com" value={user.email}
                    onChange={(e) => setUser({ ...user, email: e.target.value })} className="input-field pr-10" />
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-white/40 text-[11px] font-bold tracking-[1.5px] uppercase">Password</label>
                  <Link href="/forgotpassword" className="text-[#ff4500] text-[11px] font-semibold hover:text-[#e03d00] transition-colors no-underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} required placeholder="Enter your password" value={user.password}
                    onChange={(e) => setUser({ ...user, password: e.target.value })} className="input-field pr-12" />
                  <button type="button" onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors bg-transparent border-none cursor-pointer p-0">
                    {showPassword ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="shake flex items-center gap-2 bg-[rgba(220,38,38,0.08)] border border-[rgba(220,38,38,0.25)] rounded-md px-4 py-3">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0">
                    <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                  <p className="text-red-400 text-[12px] font-semibold">{error}</p>
                </div>
              )}
              {success && (
                <div className="flex items-center gap-2 bg-[rgba(22,163,74,0.08)] border border-[rgba(22,163,74,0.25)] rounded-md px-4 py-3">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  <p className="text-green-400 text-[12px] font-semibold">{success}</p>
                </div>
              )}

              <button type="submit" disabled={buttonDisabled || loading}
                className={`w-full py-4 text-[13px] font-bold tracking-[1.5px] uppercase rounded-sm border-none transition-all
                  ${buttonDisabled || loading
                    ? "bg-white/[0.05] text-white/20 cursor-not-allowed"
                    : "bg-[#ff4500] hover:bg-[#e03d00] text-white cursor-pointer hover:-translate-y-0.5 active:scale-[0.98]"
                  }`}>
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                    </svg>
                    Signing In...
                  </span>
                ) : "Sign In"}
              </button>
            </form>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-white/20 text-[11px] font-semibold tracking-[1px] uppercase">or</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>

            <p className="text-center text-white/30 text-[13px]">
              Don't have an account?{" "}
              <Link href="/signup" className="text-[#ff4500] font-bold hover:text-[#e03d00] transition-colors no-underline">
                Create Account
              </Link>
            </p>

            <div className="flex items-center justify-center gap-4 mt-6">
              {[
                { icon: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>, text: "SSL Secured" },
                { icon: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, text: "Privacy Protected" },
              ].map(({ icon, text }) => (
                <span key={text} className="flex items-center gap-1.5 text-white/15 text-[10px] font-semibold tracking-[1px] uppercase">
                  <span className="text-white/20">{icon}</span>
                  {text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ← Outer page wraps with Suspense
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080808]" />}>
      <LoginForm />
    </Suspense>
  );
}