"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";

const TICKER_ITEMS = [
  "Performance Wear", "Free Shipping Over $75", "New Season Drop",
  "Pro-Grade Equipment", "30-Day Returns", "Elite Athletes Trust IronX",
];

export function HeroSectionOne() {
  return (
    <div className="relative overflow-hidden bg-[#0a0a0a] min-h-screen flex flex-col font-[Barlow,sans-serif]">
      {/* Animated grid bg */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,69,0,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,69,0,0.07) 1px,transparent 1px)",
          backgroundSize: "60px 60px",
          animation: "grid-shift 20s linear infinite",
        }}
      />

      {/* Glow orbs */}
      <div className="absolute -top-24 -left-20 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle,rgba(255,69,0,0.3),transparent 70%)", filter: "blur(80px)", animation: "pulse-orb 4s ease-in-out infinite" }} />
      <div className="absolute -bottom-20 right-10 w-[300px] h-[300px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle,rgba(255,140,0,0.2),transparent 70%)", filter: "blur(80px)", animation: "pulse-orb 4s ease-in-out infinite 2s" }} />

      {/* Corner brackets */}
      {[
        "top-5 left-5 border-t-2 border-l-2",
        "top-5 right-5 border-t-2 border-r-2",
        "bottom-5 left-5 border-b-2 border-l-2",
        "bottom-5 right-5 border-b-2 border-r-2",
      ].map((cls, i) => (
        <div key={i} className={`absolute w-16 h-16 border-[#ff4500] opacity-50 ${cls}`} />
      ))}


      {/* Hero body */}
      <div className="flex-1 relative z-10 flex flex-col items-center justify-center px-6 py-16 text-center">
        {/* Label */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="inline-flex items-center gap-2 bg-[rgba(255,69,0,0.12)] border border-[rgba(255,69,0,0.4)] rounded-full px-4 py-1.5 mb-6"
        >
          <span className="w-1.5 h-1.5 bg-[#ff4500] rounded-full animate-pulse" />
          <span className="text-[#ff6a2f] text-[11px] font-bold tracking-[2px] uppercase">
            New Season Drop · 2026
          </span>
        </motion.div>

        {/* Headline */}
        <h1
          className="text-white leading-[0.92] tracking-wide mb-5"
          style={{
            fontFamily: "'Bebas Neue',sans-serif",
            fontSize: "clamp(56px,10vw,96px)",
          }}
        >
          {[
            { text: "Forge Your", delay: 0.3 },
            { text: "Limits.", delay: 0.5, accent: true },
            { text: "Own The Grind.", delay: 0.7 },
          ].map(({ text, delay, accent }) => (
            <span key={text} className="block overflow-hidden">
              <motion.span
                className={`block ${accent ? "text-[#ff4500]" : ""}`}
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
              >
                {text}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1 }}
          className="max-w-md text-white/50 text-base leading-relaxed mb-9"
        >
          Premium gym gear engineered for athletes who don't accept second place.
          Built tough. Built for you.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.1 }}
          className="flex gap-3 flex-wrap justify-center mb-12"
        >
          <button className="bg-[#ff4500] text-white px-8 py-3.5 text-sm font-bold tracking-[1.5px] uppercase rounded hover:bg-[#e03d00] hover:-translate-y-0.5 transition-all">
            Shop New Arrivals
          </button>
          <button className="bg-transparent text-white/70 border border-white/20 px-7 py-3 text-sm font-semibold tracking-wide uppercase rounded hover:border-white/50 hover:text-white hover:-translate-y-0.5 transition-all">
            Explore Collections
          </button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.3 }}
          className="flex border border-[rgba(255,69,0,0.2)] rounded-lg overflow-hidden"
        >
          {[
            { num: "50K+", label: "Athletes" },
            { num: "200+", label: "Products" },
            { num: "4.9★", label: "Rating" },
            { num: "Free", label: "Shipping" },
          ].map(({ num, label }, i) => (
            <div
              key={label}
              className={`px-8 py-4 text-center bg-white/[0.02] hover:bg-[rgba(255,69,0,0.06)] transition-colors ${i < 3 ? "border-r border-[rgba(255,69,0,0.15)]" : ""}`}
            >
              <span
                className="block text-[#ff4500] text-3xl leading-none"
                style={{ fontFamily: "'Bebas Neue',sans-serif" }}
              >
                {num}
              </span>
              <span className="block text-white/35 text-[11px] font-semibold tracking-[1.5px] uppercase mt-1">
                {label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Ticker */}
      <div className="relative z-10 bg-[#ff4500] py-2.5 overflow-hidden flex">
        <div
          className="flex whitespace-nowrap"
          style={{ animation: "ticker 22s linear infinite" }}
        >
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-4 px-6 text-white text-sm font-bold tracking-[2px] uppercase"
              style={{ fontFamily: "'Barlow Condensed',sans-serif" }}
            >
              {item}
              <span className="text-white/40 text-lg">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Global keyframes — add to your globals.css */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@700;900&display=swap');
        @keyframes grid-shift { to { background-position: 0 60px; } }
        @keyframes pulse-orb { 0%,100%{opacity:.6;transform:scale(1)} 50%{opacity:1;transform:scale(1.1)} }
        @keyframes ticker { from{transform:translateX(0)} to{transform:translateX(-50%)} }
      `}</style>
    </div>
  );
}