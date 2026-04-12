"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const Page = () => {
  const [user, setUser] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    confirmpassword: "",
  });
  const [berror, bsetError] = useState("");
  const [errors, setErrors] = useState<any>({});
  const router = useRouter();
  const [buttonDisable, setButtonDisable] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  useEffect(() => {
    if (berror) {
      const t = setTimeout(() => bsetError(""), 3000);
      return () => clearTimeout(t);
    }
  }, [berror]);

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(""), 3000);
      return () => clearTimeout(t);
    }
  }, [success]);

  // Password strength meter
  useEffect(() => {
    const p = user.password;
    let score = 0;
    if (p.length >= 6) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[a-z]/.test(p)) score++;
    if (/[^a-zA-Z0-9]/.test(p)) score++;
    if (p.length >= 12) score++;
    setPasswordStrength(score);
  }, [user.password]);

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][passwordStrength];
  const strengthColor = ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#16a34a'][passwordStrength];

  const validateForm = () => {
    const newErrors: any = {};
    const nameRegex = /^[A-Za-z]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{6,}$/;

    if (!nameRegex.test(user.firstname)) newErrors.firstname = "First name must contain only letters.";
    if (!nameRegex.test(user.lastname)) newErrors.lastname = "Last name must contain only letters.";
    if (!emailRegex.test(user.email)) newErrors.email = "Invalid email address.";
    if (!passwordRegex.test(user.password)) newErrors.password = "Min 6 chars, 1 uppercase, 1 lowercase, 1 special character.";
    if (user.password !== user.confirmpassword) newErrors.confirmpassword = "Passwords do not match.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) { toast.error("Please fix the errors in the form."); return; }
    try {
      setLoading(true);
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          password: user.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Signup failed: " + (data.error || "Unknown error"));
        bsetError(data.error);
        setSuccess("");
      } else {
        setSuccess(data.message);
        bsetError("");
        toast.success("Signed up successfully!");
        router.push("/login");
      }
    } catch (err: any) {
      toast.error("Signup failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setButtonDisable(!(user.firstname && user.lastname && user.email && user.password && user.confirmpassword));
  }, [user]);

  const EyeIcon = ({ show }: { show: boolean }) => show ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap');
        @keyframes grid-drift { to { background-position: 0 60px; } }
        @keyframes orb-pulse { 0%,100%{opacity:.6;transform:scale(1)} 50%{opacity:1;transform:scale(1.08)} }
        @keyframes fade-up { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.2} }
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-5px)} 40%,80%{transform:translateX(5px)} }
        @keyframes strength-grow { from{width:0} to{width:100%} }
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
          padding: 13px 16px;
          color: #fff;
          font-family: 'Barlow', sans-serif;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
          box-sizing: border-box;
        }
        .input-field::placeholder { color: rgba(255,255,255,0.2); }
        .input-field:focus { border-color: rgba(255,69,0,0.5); background: rgba(255,255,255,0.06); }
        .input-field:hover:not(:focus) { border-color: rgba(255,255,255,0.15); }
        .input-error { border-color: rgba(239,68,68,0.5) !important; }
        .input-success { border-color: rgba(34,197,94,0.4) !important; }
        .corner { position:absolute; width:55px; height:55px; border-color:#ff4500; border-style:solid; opacity:0.3; }
        .strength-bar { transition: width 0.4s ease, background-color 0.3s ease; }
      `}</style>

      <div
        className="min-h-screen flex bg-[#080808] relative overflow-hidden"
        style={{ fontFamily: "'Barlow', sans-serif" }}
      >
        {/* Animated grid */}
        <div
          className="grid-bg absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(rgba(255,69,0,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,69,0,0.05) 1px,transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Glow orbs */}
        <div className="orb1 absolute -top-40 -right-20 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(255,69,0,0.22) 0%,transparent 65%)", filter: "blur(70px)" }} />
        <div className="orb2 absolute -bottom-40 -left-20 w-[400px] h-[400px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(255,140,0,0.12) 0%,transparent 65%)", filter: "blur(60px)" }} />

        {/* ── LEFT PANEL ── */}
        <div className="hidden lg:flex w-[42%] relative flex-col justify-between p-12 border-r border-[rgba(255,69,0,0.1)] flex-shrink-0">

          {/* Logo */}
          <Link
            href="/"
            style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "3px" }}
            className="text-white text-[28px] no-underline hover:text-[#ff4500] transition-colors z-10"
          >
            Wear<span className="text-[#ff4500]">X</span>
          </Link>

          {/* Center content */}
          <div className="z-10">
            <div className="flex items-center gap-2 mb-6">
              <span className="live-dot w-1.5 h-1.5 rounded-full bg-[#ff4500]" />
              <span className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase">Join The Team</span>
            </div>

            <h1
              className="text-white mb-6"
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(48px,5.5vw,72px)", lineHeight: 0.92, letterSpacing: "1px" }}
            >
              Start Your
              <span className="block text-[#ff4500]">Journey.</span>
              <span className="block" style={{ WebkitTextStroke: "1.5px #ff4500", color: "transparent" }}>Train Elite.</span>
            </h1>

            <p className="text-white/30 text-[13px] leading-relaxed mb-10 max-w-[280px]">
              Join 50,000+ athletes already training with IronX. Get exclusive member deals, early access drops, and personalized recommendations.
            </p>

            {/* Perks list */}
            <div className="space-y-3">
              {[
                "Early access to new product drops",
                "Member-exclusive discounts up to 40%",
                "Free shipping on every order",
                "Personalized gear recommendations",
                "30-day hassle-free returns",
              ].map((perk) => (
                <div key={perk} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-sm bg-[rgba(255,69,0,0.12)] border border-[rgba(255,69,0,0.3)] flex items-center justify-center flex-shrink-0">
                    <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                      <path d="M1.5 4.5l2 2 4-4" stroke="#ff4500" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="text-white/35 text-[13px]">{perk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom */}
          <div className="z-10 border-l-2 border-[rgba(255,69,0,0.35)] pl-4">
            <p className="text-white/25 text-[12px] italic leading-relaxed">
              "Success isn't given. It's earned in the gym, one rep at a time."
            </p>
          </div>

          {/* Corner accents */}
          <div className="corner" style={{ top: 20, left: 20, borderWidth: "2px 0 0 2px" }} />
          <div className="corner" style={{ bottom: 20, right: 20, borderWidth: "0 2px 2px 0" }} />
        </div>

        {/* ── RIGHT PANEL: FORM ── */}
        <div className="flex flex-1 items-center justify-center px-6 py-10 relative z-10 overflow-y-auto">
          <div className="w-full max-w-[440px] fade-up">

            {/* Mobile logo */}
            <div className="flex lg:hidden justify-center mb-8">
              <Link
                href="/"
                style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "3px" }}
                className="text-white text-[32px] no-underline"
              >
                WEAR<span className="text-[#ff4500]">X</span>
              </Link>
            </div>

            {/* Header */}
            <div className="mb-7">
              <p className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase mb-2">New Member</p>
              <h2
                className="text-white"
                style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "40px", letterSpacing: "1px", lineHeight: 1 }}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </h2>
              <p className="text-white/25 text-[13px] mt-2">Fill in your details to get started.</p>
            </div>

            {/* Global error / success */}
            {berror && (
              <div className="shake flex items-center gap-2 bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.25)] rounded-md px-4 py-3 mb-5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0">
                  <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
                <p className="text-red-400 text-[12px] font-semibold">{berror}</p>
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2 bg-[rgba(34,197,94,0.08)] border border-[rgba(34,197,94,0.25)] rounded-md px-4 py-3 mb-5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <p className="text-green-400 text-[12px] font-semibold">{success}</p>
              </div>
            )}

            <form onSubmit={handle} className="space-y-4">

              {/* Name row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/35 text-[10px] font-bold tracking-[1.5px] uppercase mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    placeholder="John"
                    value={user.firstname}
                    onChange={(e) => setUser({ ...user, firstname: e.target.value })}
                    className={`input-field ${errors.firstname ? 'input-error' : user.firstname && !errors.firstname ? 'input-success' : ''}`}
                  />
                  {errors.firstname && (
                    <p className="text-red-400 text-[10px] mt-1 leading-snug">{errors.firstname}</p>
                  )}
                </div>
                <div>
                  <label className="block text-white/35 text-[10px] font-bold tracking-[1.5px] uppercase mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    placeholder="Doe"
                    value={user.lastname}
                    onChange={(e) => setUser({ ...user, lastname: e.target.value })}
                    className={`input-field ${errors.lastname ? 'input-error' : user.lastname && !errors.lastname ? 'input-success' : ''}`}
                  />
                  {errors.lastname && (
                    <p className="text-red-400 text-[10px] mt-1 leading-snug">{errors.lastname}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-white/35 text-[10px] font-bold tracking-[1.5px] uppercase mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={user.email}
                    onChange={(e) => setUser({ ...user, email: e.target.value })}
                    className={`input-field pr-10 ${errors.email ? 'input-error' : user.email && !errors.email ? 'input-success' : ''}`}
                  />
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 text-white/15 pointer-events-none" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </div>
                {errors.email && <p className="text-red-400 text-[10px] mt-1">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-white/35 text-[10px] font-bold tracking-[1.5px] uppercase mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Min 6 chars, 1 upper, 1 special"
                    value={user.password}
                    onChange={(e) => setUser({ ...user, password: e.target.value })}
                    className={`input-field pr-10 ${errors.password ? 'input-error' : user.password && !errors.password ? 'input-success' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors bg-transparent border-none cursor-pointer p-0"
                  >
                    <EyeIcon show={showPassword} />
                  </button>
                </div>

                {/* Password strength bar */}
                {user.password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className="h-1 flex-1 rounded-full transition-all duration-300"
                          style={{
                            background: level <= passwordStrength ? strengthColor : 'rgba(255,255,255,0.07)',
                          }}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] font-semibold" style={{ color: strengthColor }}>
                      {strengthLabel}
                    </p>
                  </div>
                )}
                {errors.password && <p className="text-red-400 text-[10px] mt-1 leading-snug">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-white/35 text-[10px] font-bold tracking-[1.5px] uppercase mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={user.confirmpassword}
                    onChange={(e) => setUser({ ...user, confirmpassword: e.target.value })}
                    className={`input-field pr-10 ${
                      errors.confirmpassword
                        ? 'input-error'
                        : user.confirmpassword && user.confirmpassword === user.password
                          ? 'input-success'
                          : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors bg-transparent border-none cursor-pointer p-0"
                  >
                    <EyeIcon show={showConfirm} />
                  </button>
                </div>

                {/* Password match indicator */}
                {user.confirmpassword && (
                  <div className="flex items-center gap-1.5 mt-1.5">
                    {user.confirmpassword === user.password ? (
                      <>
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 5l2 2 4-4" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span className="text-green-400 text-[10px] font-semibold">Passwords match</span>
                      </>
                    ) : (
                      <>
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 2l6 6M8 2L2 8" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                        <span className="text-red-400 text-[10px] font-semibold">Passwords don't match</span>
                      </>
                    )}
                  </div>
                )}
                {errors.confirmpassword && !user.confirmpassword && (
                  <p className="text-red-400 text-[10px] mt-1">{errors.confirmpassword}</p>
                )}
              </div>

              {/* Terms note */}
              <p className="text-white/20 text-[11px] leading-relaxed">
                By creating an account, you agree to our{" "}
                <Link href="/terms" className="text-white/40 hover:text-[#ff4500] transition-colors no-underline">Terms of Service</Link>
                {" "}and{" "}
                <Link href="/privacy" className="text-white/40 hover:text-[#ff4500] transition-colors no-underline">Privacy Policy</Link>.
              </p>

              {/* Submit */}
              <button
                type="submit"
                disabled={buttonDisable || loading}
                className={`w-full py-4 text-[13px] font-bold tracking-[1.5px] uppercase rounded-sm border-none transition-all mt-1
                  ${buttonDisable || loading
                    ? "bg-white/[0.05] text-white/20 cursor-not-allowed"
                    : "bg-[#ff4500] hover:bg-[#e03d00] text-white cursor-pointer hover:-translate-y-0.5 active:scale-[0.98]"
                  }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                    </svg>
                    Creating Account...
                  </span>
                ) : "Create Account"}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-white/20 text-[11px] font-semibold tracking-[1px] uppercase">or</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>

            {/* Login link */}
            <p className="text-center text-white/30 text-[13px]">
              Already have an account?{" "}
              <Link href="/login" className="text-[#ff4500] font-bold hover:text-[#e03d00] transition-colors no-underline">
                Sign In
              </Link>
            </p>

            {/* Trust microcopy */}
            <div className="flex items-center justify-center gap-5 mt-5">
              {[
                { icon: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>, text: "SSL Secured" },
                { icon: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, text: "Data Protected" },
                { icon: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>, text: "Free to Join" },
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
};

export default Page;