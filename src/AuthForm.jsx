import { useState } from "react";

/* ────────────────────────────────────────────────────────────────────────
   Hand-rolled stroke icons — same visual language as App.js's existing
   IconReport / IconDashboard / IconLogout. No new dependency added.
   ──────────────────────────────────────────────────────────────────────── */
const ib = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
const Mail = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" /></svg>);
const Lock = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>);
const Phone = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>);
const ShieldCheck = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>);
const Loader2 = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><path d="M21 12a9 9 0 1 1-6.22-8.56" /></svg>);
const ArrowRight = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>);
const AlertCircle = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>);
const CheckCircle = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>);
const MapPinIcon = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>);
const Sparkle = ({ size = 16, ...p }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...ib} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.1 2.1M15.6 15.6l2.1 2.1M17.7 6.3l-2.1 2.1M8.4 15.6l-2.1 2.1" /></svg>);

/* ── Google "G" brand mark (unchanged) ─────────────────────────────────── */
const GoogleIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.19-2.27H12v4.3h6.47c-.28 1.48-1.12 2.73-2.39 3.57v2.96h3.87c2.26-2.08 3.55-5.16 3.55-8.56z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.87-2.96c-1.07.72-2.44 1.14-4.07 1.14-3.13 0-5.78-2.11-6.73-4.96H1.28v3.05C3.24 21.3 7.31 24 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.32A7.17 7.17 0 0 1 4.86 12c0-.81.14-1.6.41-2.32V6.63H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.37l3.99-3.05z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0 7.31 0 3.24 2.7 1.28 6.63l3.99 3.05C6.22 6.86 8.87 4.75 12 4.75z" />
  </svg>
);

const fontStack = "'Inter', 'Geist', system-ui, -apple-system, sans-serif";

/* ────────────────────────────────────────────────────────────────────────
   Signature element — a floating glass replica of the app's own issue
   card (see IssueCard in Dashboard.jsx), tilted and drifting. Instead of
   an abstract decoration, the hero literally shows the product in use:
   this is what a report looks like the moment it's filed.
   ──────────────────────────────────────────────────────────────────────── */
function FloatingIssueCard() {
  return (
    <div style={{ position: "relative", width: "100%", maxWidth: "300px", height: "190px" }}>
      <div style={{
        position: "absolute", inset: 0,
        transform: "rotate(4deg) translate(18px, 26px)",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "16px",
      }} />
      <div style={{
        position: "absolute", inset: 0,
        animation: "civicFloat 6s ease-in-out infinite",
        transform: "rotate(-3deg)",
        background: "rgba(15,18,34,0.55)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderLeft: "3px solid #38E1FF",
        borderRadius: "16px",
        padding: "18px 20px",
        boxShadow: "0 20px 60px rgba(2,4,20,0.55)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
          <p style={{ margin: 0, fontSize: "13.5px", fontWeight: 600, color: "#F1F2FA", lineHeight: 1.4 }}>
            Pothole near MG Road junction
          </p>
          <span style={{
            fontSize: "9.5px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase",
            color: "#7DD3FC", background: "rgba(56,225,255,0.12)", border: "1px solid rgba(56,225,255,0.3)",
            borderRadius: "999px", padding: "3px 8px", whiteSpace: "nowrap",
          }}>
            In progress
          </span>
        </div>
        <p style={{ margin: "8px 0 0", fontSize: "11.5px", color: "#8B90AC", lineHeight: 1.6 }}>
          Reported near Sector 12 — flagged for road maintenance crew.
        </p>
        <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
          {["Open", "In progress", "Resolved"].map((s, i) => (
            <span key={s} style={{
              fontSize: "9.5px", fontWeight: 600, padding: "4px 9px", borderRadius: "6px",
              color: i === 1 ? "#0B1120" : "#6B7093",
              background: i === 1 ? "#38E1FF" : "rgba(255,255,255,0.05)",
              border: i === 1 ? "none" : "1px solid rgba(255,255,255,0.08)",
            }}>
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Ambient dot-grid backdrop (very quiet, texture only) ──────────────── */
function DotGrid() {
  const dots = [];
  for (let x = 0; x < 12; x++) {
    for (let y = 0; y < 9; y++) {
      dots.push({ x: x * 40 + 10, y: y * 40 + 10 });
    }
  }
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.5 }} aria-hidden="true">
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="1" fill="rgba(255,255,255,0.14)" />
      ))}
    </svg>
  );
}

/* ── Field label + icon-inset input, dark glass styling ─────────────────── */
function Field({ id, label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
      <label htmlFor={id} style={{ fontSize: "12.5px", fontWeight: 600, color: "#A9AEC9", letterSpacing: "0.01em" }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function GlassInput({ id, icon: Icon, value, onChange, type = "text", placeholder, autoComplete, required, disabled }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      {Icon && (
        <Icon size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: focused ? "#7C87FF" : "#565C82", pointerEvents: "none", transition: "color 0.15s ease" }} />
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: Icon ? "12px 14px 12px 40px" : "12px 14px",
          fontSize: "14px",
          fontFamily: fontStack,
          color: "#F1F2FA",
          backgroundColor: focused ? "rgba(124,135,255,0.07)" : "rgba(255,255,255,0.03)",
          border: `1px solid ${focused ? "#6F79E8" : "rgba(255,255,255,0.09)"}`,
          borderRadius: "10px",
          outline: "none",
          boxShadow: focused ? "0 0 0 3.5px rgba(99,102,241,0.18)" : "none",
          transition: "border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease",
          cursor: disabled ? "not-allowed" : "text",
        }}
      />
    </div>
  );
}

/* ── Buttons ─────────────────────────────────────────────────────────────── */
function Button({ children, onClick, type = "button", variant = "primary", loading, disabled, icon: Icon }) {
  const [hovered, setHovered] = useState(false);
  const isDisabled = disabled || loading;

  const base = {
    width: "100%", padding: "12.5px 16px", borderRadius: "11px",
    fontSize: "14.5px", fontWeight: 700, display: "inline-flex", alignItems: "center",
    justifyContent: "center", gap: "8px", cursor: isDisabled ? "not-allowed" : "pointer",
    transition: "transform 0.12s ease, box-shadow 0.18s ease, opacity 0.15s ease, background 0.18s ease",
    fontFamily: fontStack, border: "none",
  };

  const variants = {
    primary: {
      background: isDisabled ? "rgba(99,102,241,0.35)" : "linear-gradient(135deg, #6366F1 0%, #8B5CF6 55%, #38BDF8 120%)",
      color: "#fff",
      boxShadow: isDisabled ? "none" : hovered ? "0 10px 30px rgba(99,102,241,0.45)" : "0 6px 18px rgba(99,102,241,0.32)",
      transform: hovered && !isDisabled ? "translateY(-1px)" : "translateY(0)",
    },
    glass: {
      background: hovered ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.04)",
      color: "#EDEEF8",
      border: "1px solid rgba(255,255,255,0.12)",
    },
    ghost: {
      background: hovered ? "rgba(124,135,255,0.08)" : "transparent",
      color: "#B6BBDA",
      border: "1px solid rgba(255,255,255,0.1)",
    },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ ...base, ...variants[variant] }}
    >
      {loading ? <Loader2 size={16} style={{ animation: "civicSpin 0.8s linear infinite" }} /> : Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  );
}

/* ── Status banner — reads the single existing errorMessage prop ───────── */
function StatusBanner({ message }) {
  if (!message) return null;
  const positive = /success|sent/i.test(message);
  return (
    <div role="alert" aria-live="polite" style={{
      display: "flex", alignItems: "flex-start", gap: "8px",
      backgroundColor: positive ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)",
      border: `1px solid ${positive ? "rgba(74,222,128,0.28)" : "rgba(248,113,113,0.28)"}`,
      color: positive ? "#4ADE80" : "#F87171",
      borderRadius: "10px", fontSize: "13px", padding: "10px 12px", marginBottom: "1rem", lineHeight: 1.5,
    }}>
      {positive ? <CheckCircle size={15} style={{ marginTop: "1px", flexShrink: 0 }} /> : <AlertCircle size={15} style={{ marginTop: "1px", flexShrink: 0 }} />}
      <span>{message}</span>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   AuthForm — identical props, state shape, and handlers to the original.
   Method toggle (Email / Phone) is a purely-cosmetic local UI state that
   decides which existing fields are visible; nothing about what onLogin,
   onSignup, onSendOtp, onVerifyOtp, or onGoogleSignIn do has changed.
   ──────────────────────────────────────────────────────────────────────── */
export default function AuthForm({
  onLogin = async () => {},
  onSignup = async () => {},
  onGoogleSignIn = async () => {},
  onSendOtp = async () => {},
  onVerifyOtp = async () => {},
  errorMessage = "",
}) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");

  const [method, setMethod] = useState("email"); // cosmetic only: "email" | "phone"
  const [submitting, setSubmitting] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isLogin) await onLogin?.(email, password);
      else await onSignup?.(email, password);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async () => {
    setOtpSending(true);
    try {
      // App.js's handleSendOtp catches its own errors and never rethrows,
      // so a resolved promise here does NOT mean the OTP actually sent.
      // The real outcome is communicated through errorMessage below —
      // we don't infer success from promise resolution.
      await onSendOtp?.(phone);
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpVerifying(true);
    try {
      await onVerifyOtp?.(otp);
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await onGoogleSignIn?.();
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: fontStack, background: "#05070F", minHeight: "100vh" }}>
      <style>{`
        @keyframes civicSpin { to { transform: rotate(360deg); } }
        @keyframes civicFadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes civicFloat { 0%, 100% { transform: rotate(-3deg) translateY(0); } 50% { transform: rotate(-2deg) translateY(-10px); } }
        @keyframes civicDrift1 { 0%, 100% { transform: translate(0,0); } 50% { transform: translate(30px,-40px); } }
        @keyframes civicDrift2 { 0%, 100% { transform: translate(0,0); } 50% { transform: translate(-40px,30px); } }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; }
        }
        .civic-shell { min-height: 100vh; display: grid; grid-template-columns: 1fr; position: relative; }
        @media (min-width: 960px) {
          .civic-shell { grid-template-columns: 1.05fr 1fr; }
          .civic-brand { display: flex !important; }
        }
        .civic-input::placeholder { color: #565C82; }
        button:focus-visible, input:focus-visible, [role="tab"]:focus-visible { outline: 2px solid #7C87FF; outline-offset: 2px; }
      `}</style>

      <div className="civic-shell">
        {/* ── LEFT: immersive brand hero ─────────────────────────────────── */}
        <div className="civic-brand" style={{
          display: "none", position: "relative", overflow: "hidden",
          padding: "52px 56px", flexDirection: "column", justifyContent: "space-between",
        }}>
          <div aria-hidden="true" style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(circle at 15% 20%, rgba(99,102,241,0.35), transparent 45%), radial-gradient(circle at 85% 75%, rgba(56,189,248,0.22), transparent 50%), radial-gradient(circle at 50% 100%, rgba(139,92,246,0.25), transparent 55%), #070A16",
          }} />
          <div aria-hidden="true" style={{
            position: "absolute", top: "-10%", left: "-10%", width: "60%", height: "60%",
            background: "radial-gradient(circle, rgba(99,102,241,0.25), transparent 70%)",
            filter: "blur(60px)", animation: "civicDrift1 14s ease-in-out infinite",
          }} />
          <div aria-hidden="true" style={{
            position: "absolute", bottom: "-15%", right: "-10%", width: "55%", height: "55%",
            background: "radial-gradient(circle, rgba(56,189,248,0.2), transparent 70%)",
            filter: "blur(70px)", animation: "civicDrift2 16s ease-in-out infinite",
          }} />
          <DotGrid />

          <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "10px",
              background: "linear-gradient(135deg, #6366F1, #38BDF8)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 24px rgba(99,102,241,0.5)",
            }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 2L3 7v11h5v-5h4v5h5V7L10 2z" fill="white" />
              </svg>
            </div>
            <span style={{ fontSize: "16px", fontWeight: 700, color: "#fff", letterSpacing: "-0.2px" }}>
              CivicFix <span style={{ color: "#8B90FF" }}>AI</span>
            </span>
          </div>

          <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: "36px" }}>
            <div style={{ maxWidth: "440px" }}>
              <span style={{
                display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700,
                letterSpacing: "0.1em", color: "#93C5FD", textTransform: "uppercase",
                background: "rgba(56,189,248,0.1)", border: "1px solid rgba(147,197,253,0.25)",
                borderRadius: "999px", padding: "5px 13px", marginBottom: "22px",
              }}>
                <Sparkle size={11} /> AI-powered civic reporting
              </span>

              <h1 style={{
                margin: "0 0 16px", fontSize: "clamp(34px, 4vw, 46px)", fontWeight: 800,
                lineHeight: 1.08, letterSpacing: "-1.4px", color: "#fff",
              }}>
                Fix your city.<br />
                <span style={{
                  background: "linear-gradient(120deg, #A5B4FC 0%, #7DD3FC 60%, #38E1FF 100%)",
                  WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
                }}>
                  One report at a time.
                </span>
              </h1>

              <p style={{ margin: 0, fontSize: "15.5px", color: "#9A9FC4", lineHeight: 1.75, maxWidth: "400px" }}>
                Report civic problems, track their resolution live, and help
                build cleaner, safer, smarter communities.
              </p>
            </div>

            <FloatingIssueCard />
          </div>

          <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <p style={{ margin: 0, fontSize: "11.5px", color: "#565C82" }}>
              Built for Smart India Hackathon
            </p>
            <p style={{ margin: 0, fontSize: "11.5px", color: "#565C82", display: "flex", alignItems: "center", gap: "5px" }}>
              <ShieldCheck size={12} /> Secured by Firebase
            </p>
          </div>
        </div>

        {/* ── RIGHT: glass authentication panel ──────────────────────────── */}
        <div style={{
          position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
          padding: "36px 20px", overflow: "hidden",
        }}>
          <div aria-hidden="true" style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(circle at 80% 10%, rgba(99,102,241,0.18), transparent 45%), radial-gradient(circle at 10% 90%, rgba(56,189,248,0.12), transparent 45%), #070A16",
          }} />

          <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: "406px", animation: "civicFadeUp 0.5s ease" }}>
            {/* Mobile-only compact brand header */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "22px" }}>
              <div style={{
                width: "34px", height: "34px", borderRadius: "10px",
                background: "linear-gradient(135deg, #6366F1, #38BDF8)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 20px rgba(99,102,241,0.4)",
              }}>
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 2L3 7v11h5v-5h4v5h5V7L10 2z" fill="white" />
                </svg>
              </div>
              <span style={{ fontSize: "16px", fontWeight: 700, color: "#fff" }}>
                CivicFix <span style={{ color: "#8B90FF" }}>AI</span>
              </span>
            </div>

            <div style={{
              background: "rgba(17,20,38,0.6)", backdropFilter: "blur(22px)", WebkitBackdropFilter: "blur(22px)",
              border: "1px solid rgba(255,255,255,0.09)", borderRadius: "20px",
              padding: "30px 28px", boxShadow: "0 24px 70px rgba(2,4,20,0.6)",
            }}>
              <h2 style={{ margin: "0 0 4px", fontSize: "22px", fontWeight: 800, color: "#fff", letterSpacing: "-0.4px" }}>
                {isLogin ? "Welcome back" : "Create your account"}
              </h2>
              <p style={{ margin: "0 0 22px", fontSize: "13.5px", color: "#8B90AC" }}>
                {isLogin ? "Sign in to keep tracking your reports." : "Join CivicFix AI to start reporting."}
              </p>

              {/* Sign in / Create account tabs */}
              <div role="tablist" aria-label="Sign in or create account" style={{
                position: "relative", display: "flex", background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)", borderRadius: "11px", padding: "4px", marginBottom: "16px",
              }}>
                <div aria-hidden="true" style={{
                  position: "absolute", top: "4px", bottom: "4px",
                  left: isLogin ? "4px" : "calc(50% + 2px)", width: "calc(50% - 6px)",
                  borderRadius: "8px", background: "linear-gradient(135deg, #6366F1, #38BDF8)",
                  boxShadow: "0 0 16px rgba(99,102,241,0.5)", transition: "left 0.22s cubic-bezier(0.4,0,0.2,1)",
                }} />
                {[["signin", "Sign in", true], ["signup", "Create account", false]].map(([key, label, val]) => (
                  <button key={key} role="tab" aria-selected={isLogin === val} type="button" onClick={() => setIsLogin(val)} style={{
                    position: "relative", zIndex: 1, flex: 1, padding: "9px 8px", fontSize: "13.5px", fontWeight: 700,
                    border: "none", borderRadius: "8px", background: "transparent",
                    color: isLogin === val ? "#fff" : "#7A7FA3", cursor: "pointer", transition: "color 0.18s ease", fontFamily: fontStack,
                  }}>
                    {label}
                  </button>
                ))}
              </div>

              {/* Email / Phone method toggle */}
              <div role="tablist" aria-label="Sign in method" style={{ display: "flex", gap: "8px", marginBottom: "18px" }}>
                {[["email", "Email", Mail], ["phone", "Phone OTP", Phone]].map(([key, label, Icon]) => (
                  <button key={key} type="button" role="tab" aria-selected={method === key} onClick={() => setMethod(key)} style={{
                    flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px",
                    padding: "8px 10px", fontSize: "12.5px", fontWeight: 600, borderRadius: "9px", cursor: "pointer",
                    fontFamily: fontStack, transition: "all 0.15s ease",
                    color: method === key ? "#C7D2FE" : "#6B7093",
                    background: method === key ? "rgba(124,135,255,0.12)" : "transparent",
                    border: `1px solid ${method === key ? "rgba(124,135,255,0.35)" : "rgba(255,255,255,0.07)"}`,
                  }}>
                    <Icon size={13} /> {label}
                  </button>
                ))}
              </div>

              <StatusBanner message={errorMessage} />

              {method === "email" ? (
                <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <Field id="email" label="Email address">
                    <GlassInput id="email" icon={Mail} type="email" autoComplete="email" required
                      placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </Field>
                  <Field id="password" label="Password">
                    <GlassInput id="password" icon={Lock} type="password"
                      autoComplete={isLogin ? "current-password" : "new-password"} required
                      placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
                  </Field>
                  <div style={{ marginTop: "4px" }}>
                    <Button type="submit" loading={submitting} icon={ArrowRight}>
                      {submitting ? (isLogin ? "Signing in…" : "Creating account…") : isLogin ? "Sign in" : "Create account"}
                    </Button>
                  </div>
                </form>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <Field id="phone" label="Mobile number">
                    <GlassInput id="phone" icon={Phone} placeholder="Enter 10-digit mobile number"
                      value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </Field>
                  <Button variant="glass" loading={otpSending} icon={Phone} onClick={handleSendOtp}>
                    {otpSending ? "Sending OTP…" : "Send OTP"}
                  </Button>

                  <Field id="otp" label="One-time password">
                    <GlassInput id="otp" icon={ShieldCheck} placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
                  </Field>
                  <Button loading={otpVerifying} icon={ShieldCheck} onClick={handleVerifyOtp}>
                    {otpVerifying ? "Verifying…" : "Verify OTP"}
                  </Button>
                </div>
              )}

              {/*
                Firebase's setupRecaptcha() in App.js does
                document.getElementById("recaptcha-container") and may call
                .clear() on an existing verifier. That container must stay
                mounted for the component's whole lifetime — the same way
                it did in the original implementation — so it is rendered
                unconditionally here and only visually hidden on the Email
                tab, never unmounted by the method toggle.
              */}
              <div
                id="recaptcha-container"
                style={{ display: method === "phone" ? "block" : "none" }}
              ></div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "20px 0" }}>
                <hr style={{ flex: 1, border: "none", borderTop: "1px solid rgba(255,255,255,0.08)" }} />
                <span style={{ fontSize: "11px", fontWeight: 600, color: "#565C82", letterSpacing: "0.04em" }}>OR</span>
                <hr style={{ flex: 1, border: "none", borderTop: "1px solid rgba(255,255,255,0.08)" }} />
              </div>

              <Button variant="glass" loading={googleLoading} onClick={handleGoogle}>
                <GoogleIcon /> Continue with Google
              </Button>

              <p style={{ textAlign: "center", fontSize: "13px", color: "#7A7FA3", marginTop: "20px", marginBottom: 0 }}>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button type="button" onClick={() => setIsLogin(!isLogin)} style={{
                  background: "none", border: "none", padding: 0, cursor: "pointer",
                  color: "#8B90FF", fontWeight: 700, fontSize: "13px", fontFamily: fontStack,
                }}>
                  {isLogin ? "Create one" : "Sign in"}
                </button>
              </p>
            </div>

            <p style={{ textAlign: "center", fontSize: "11.5px", color: "#4A4F70", marginTop: "18px" }}>
              <MapPinIcon size={11} style={{ verticalAlign: "-2px", marginRight: "4px" }} />
              Protected by Firebase Authentication
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}