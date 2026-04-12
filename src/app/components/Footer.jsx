import Link from "next/link";
import { FaInstagram, FaYoutube, FaFacebookF } from "react-icons/fa";

export default function Footer() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;600;700&family=Barlow+Condensed:wght@700&display=swap');
        @keyframes ticker { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.2} }
        .footer-ticker { animation: ticker 20s linear infinite; }
        .footer-link { position:relative; transition: color 0.2s; }
        .footer-link::after {
          content:''; position:absolute; left:0; bottom:-2px;
          width:0; height:1px; background:#ff4500;
          transition: width 0.25s ease;
        }
        .footer-link:hover::after { width:100%; }
        .newsletter-input::placeholder { color: rgba(255,255,255,0.2); }
        .newsletter-input:focus { outline:none; border-color: rgba(255,69,0,0.5); }
        .social-btn { transition: background 0.2s, color 0.2s, border-color 0.2s; }
        .social-btn:hover { background: #ff4500 !important; border-color: #ff4500 !important; color: #fff !important; }
      `}</style>

      <footer style={{ fontFamily: "'Barlow', sans-serif" }} className="bg-[#080808] border-t border-[rgba(255,69,0,0.15)] mt-20">

        {/* ── TICKER STRIP ── */}
        <div className="overflow-hidden bg-[#0f0f0f] border-b border-[rgba(255,69,0,0.1)] py-3">
          <div className="footer-ticker flex whitespace-nowrap">
            {[
              "Free Shipping Over $75", "30-Day Returns", "Pro Athlete Approved",
              "New Season Drop", "2-Year Warranty", "Premium Gym Gear",
              "Free Shipping Over $75", "30-Day Returns", "Pro Athlete Approved",
              "New Season Drop", "2-Year Warranty", "Premium Gym Gear",
            ].map((item, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-4 px-6 text-white/30 text-[11px] font-bold tracking-[2px] uppercase"
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              >
                {item}
                <span className="text-[#ff4500] opacity-60">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* ── MAIN FOOTER CONTENT ── */}
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">

            {/* ── BRAND ── */}
            <div className="md:col-span-1">
              <Link
                href="/"
                style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '3px' }}
                className="text-white text-[28px] no-underline hover:text-[#ff4500] transition-colors"
              >
                WEAR<span className="text-[#ff4500]">X</span>
              </Link>

              <p className="text-white/35 text-[13px] leading-relaxed mt-4 max-w-[220px]">
                Premium gym gear engineered for athletes who don't accept second place. Built tough. Built for you.
              </p>

              {/* Live badge */}
              <div className="flex items-center gap-2 mt-5">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#ff4500]"
                  style={{ animation: 'blink 1.2s infinite' }}
                />
                <span className="text-[#ff6a2f] text-[10px] font-bold tracking-[2px] uppercase">New Season Drop Live</span>
              </div>

              {/* Social icons */}
              <div className="flex gap-3 mt-6">
                {[
                  { icon: <FaInstagram size={15} />, href: "#" },
                  { icon: <FaYoutube size={15} />, href: "#" },
                  { icon: <FaFacebookF size={15} />, href: "#" },
                ].map(({ icon, href }, i) => (
                  <a
                    key={i}
                    href={href}
                    className="social-btn p-2.5 rounded-md bg-white/[0.05] border border-white/[0.08] text-white/40 no-underline flex items-center justify-center"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            </div>

            {/* ── QUICK LINKS ── */}
            <div>
              <h3 className="text-white text-[11px] font-bold tracking-[2px] uppercase mb-5">
                Shop
              </h3>
              <ul className="space-y-3">
                {[
                  { label: "New Arrivals", href: "/" },
                  { label: "Men's Gear", href: "/?category=men" },
                  { label: "Women's Gear", href: "/?category=women" },
                  { label: "Accessories", href: "/?category=accessories" },
                  { label: "Sale", href: "/sale" },
                ].map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="footer-link text-white/40 hover:text-white text-[13px] font-medium no-underline inline-block"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── SUPPORT ── */}
            <div>
              <h3 className="text-white text-[11px] font-bold tracking-[2px] uppercase mb-5">
                Support
              </h3>
              <ul className="space-y-3">
                {[
                  { label: "About Us", href: "/" },
                  { label: "Contact", href: "/" },
                  { label: "FAQ", href: "/" },
                  { label: "Shipping Policy", href: "/" },
                  { label: "Returns", href: "/" },
                ].map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="footer-link text-white/40 hover:text-white text-[13px] font-medium no-underline inline-block"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── NEWSLETTER ── */}
            <div>
              <h3 className="text-white text-[11px] font-bold tracking-[2px] uppercase mb-5">
                Stay In The Game
              </h3>
              <p className="text-white/35 text-[13px] leading-relaxed mb-5">
                Drop your email. Get early access to new gear, exclusive drops, and training tips.
              </p>

              <div className="flex flex-col gap-2">
                <div className="flex">
                  <input
                    type="email"
                    placeholder="your@email.com"
                    className="newsletter-input flex-1 min-w-0 bg-white/[0.05] border border-white/[0.08] border-r-0 rounded-l-sm px-4 py-3 text-white text-[13px] transition-all"
                  />
                  <button className="bg-[#ff4500] hover:bg-[#e03d00] text-white text-[11px] font-bold tracking-[1.5px] uppercase px-4 py-3 rounded-r-sm transition-colors flex-shrink-0 border-none cursor-pointer">
                    Join
                  </button>
                </div>
                <p className="text-white/20 text-[11px]">No spam. Unsubscribe anytime.</p>
              </div>

              {/* Trust signals */}
              <div className="mt-6 flex flex-col gap-2">
                {[
                  { icon: "✓", text: "Free shipping over $75" },
                  { icon: "✓", text: "30-day easy returns" },
                  { icon: "✓", text: "2-year product warranty" },
                ].map(({ icon, text }) => (
                  <div key={text} className="flex items-center gap-2">
                    <span className="text-[#ff4500] text-[12px] font-bold">{icon}</span>
                    <span className="text-white/30 text-[12px]">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── BOTTOM BAR ── */}
{/* ── BOTTOM BAR ── */}
<div className="mt-14 pt-6 border-t border-[rgba(255,69,0,0.1)] flex flex-col items-center gap-4">

  {/* Top row */}
  <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4">
    <p className="text-white/25 text-[12px] tracking-[0.5px]">
      © {new Date().getFullYear()} WearX. All rights reserved.
    </p>
    <div className="flex items-center gap-6">
      {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((item) => (
        <Link
          key={item}
          href="/"
          className="text-white/25 hover:text-white/60 text-[11px] tracking-[0.5px] no-underline transition-colors"
        >
          {item}
        </Link>
      ))}
    </div>
    <div className="flex items-center gap-2">
      <span className="text-white/20 text-[11px] tracking-[1px] uppercase">Secured by</span>
      <span className="text-white/40 text-[11px] font-bold tracking-[1px] uppercase border border-white/10 px-2 py-0.5 rounded-sm">SSL</span>
    </div>
  </div>

  {/* Disclaimer */}
  <div className="w-full flex items-start gap-2.5 bg-white/[0.02] border border-white/[0.06] rounded-md px-4 py-3">
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,69,0,0.5)" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0 mt-0.5">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    <p className="text-white/20 text-[11px] leading-relaxed">
      <span className="text-white/35 font-semibold">Disclaimer:</span> All product images and data displayed on this platform are sourced from{" "}
      <a
        href="https://gymarmour.co/"
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#ff4500] hover:text-[#e03d00] transition-colors no-underline font-semibold"
      >
        gymarmour.co
      </a>{" "}
      and are used solely for development and testing purposes. We do not claim ownership of any content, images, or trademarks belonging to Gym Armour. This is a non-commercial demo project only.
    </p>
  </div>

</div>
        </div>
      </footer>
    </>
  );
}