import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

export default function ForgotPassword() {
  const navigate = useNavigate();

  // State
  const [step, setStep] = useState(1); // 1 = Email, 2 = Verify OTP & Reset
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await axios.post(
        "http://localhost:5000/api/auth/forgot-password",
        { email },
        { withCredentials: true }
      );
      setSuccessMsg("OTP sent! Please check your email.");
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp || typeof otp !== "string" || otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      await axios.post(
        "http://localhost:5000/api/auth/reset-password",
        { email, otp, newPassword },
        { withCredentials: true }
      );
      alert("Password reset successfully! You can now log in.");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password. OTP may be invalid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section style={s.page}>
      <div style={s.glow1} />
      <div style={s.glow2} />

      <div style={s.card}>
        <div style={s.cardHead}>
          <h2 style={s.title}>Reset Password</h2>
          <p style={s.sub}>
            {step === 1 
              ? "Enter your email to receive a reset OTP" 
              : `We sent a 6-digit OTP to ${email}`}
          </p>
        </div>

        {error && <div style={s.errorBanner}>{error}</div>}
        {successMsg && <div style={s.successBanner}>{successMsg}</div>}

        {step === 1 ? (
          <form style={s.form} onSubmit={handleSendOtp} noValidate>
            <div style={s.field}>
              <label style={s.label}>Email Address</label>
              <input type="email" placeholder="your@email.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                style={{ ...s.input, ...(error ? s.inputErr : {}) }}
                disabled={loading}
              />
            </div>

            <button type="submit" disabled={loading} style={s.submitBtn}>
              {loading ? "Sending..." : "Send Reset OTP"}
            </button>
          </form>
        ) : (
          <form style={s.form} onSubmit={handleResetPassword} noValidate>
            <div style={s.field}>
              <label style={s.label}>6-Digit OTP</label>
              <input type="text" placeholder="123456" maxLength={6}
                value={otp}
                onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '')); setError(""); }}
                style={s.input}
                disabled={loading}
              />
            </div>

            <div style={s.field}>
              <label style={s.label}>New Password</label>
              <input type="password" placeholder="••••••••"
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setError(""); }}
                style={s.input}
                disabled={loading}
              />
            </div>

            <button type="submit" disabled={loading} style={s.submitBtn}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>
            
            <p style={{...s.footer, marginTop: '1rem'}}>
              Didn't receive the code?{" "}
              <button 
                type="button" 
                onClick={handleSendOtp} 
                className="hover:underline"
                style={{...s.footerLink, background: 'none', border: 'none', cursor: 'pointer', padding: 0}}
              >
                Resend OTP
              </button>
            </p>
          </form>
        )}

        <p style={s.footer}>
          Remember your password?{" "}
          <Link to="/login" style={s.footerLink}>Login →</Link>
        </p>
      </div>
    </section>
  );
}

const s = {
  page: {
    minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
    background: "var(--bg, #0A0A0A)", padding: "2rem 1rem", position: "relative", overflow: "hidden"
  },
  glow1: {
    position: "absolute", top: "-10%", right: "-5%", width: 500, height: 500, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(34,211,238,0.05) 0%, transparent 70%)", pointerEvents: "none",
  },
  glow2: {
    position: "absolute", bottom: "-10%", left: "-5%", width: 400, height: 400, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)", pointerEvents: "none",
  },
  card: {
    position: "relative", zIndex: 1, width: "100%", maxWidth: 420,
    background: "var(--surface, #1A1A1A)", border: "1px solid var(--border, #333)",
    borderTop: "2px solid var(--accent, #38bdf8)", borderRadius: 16,
    padding: "2.5rem 2rem", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", margin: "2rem auto",
  },
  cardHead: { textAlign: "center", marginBottom: "1.8rem" },
  title: { fontSize: "1.6rem", fontWeight: 900, color: "var(--text, #FFF)", margin: "0 0 0.3rem" },
  sub:   { fontSize: "0.85rem", color: "var(--text-muted, #A3A3A3)", margin: 0 },
  errorBanner: {
    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
    color: "#f87171", borderRadius: 8, padding: "0.75rem 1rem",
    fontSize: "0.85rem", textAlign: "center", marginBottom: "1.2rem",
  },
  successBanner: {
    background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)",
    color: "#4ade80", borderRadius: 8, padding: "0.75rem 1rem",
    fontSize: "0.85rem", textAlign: "center", marginBottom: "1.2rem",
  },
  form:  { display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted, #A3A3A3)", textTransform: "uppercase" },
  input: {
    width: "100%", padding: "0.75rem 1rem", boxSizing: "border-box",
    background: "var(--input-bg, #2A2A2A)", border: "1px solid var(--border, #444)", borderRadius: 10,
    color: "var(--text, #FFF)", fontSize: "0.95rem", outline: "none",
  },
  inputErr: { borderColor: "rgba(239,68,68,0.6)", boxShadow: "0 0 0 3px rgba(239,68,68,0.1)" },
  submitBtn: {
    width: "100%", padding: "0.85rem", background: "var(--primary, #3b82f6)", color: "#ffffff",
    fontWeight: 800, fontSize: "0.95rem", border: "none", borderRadius: 10, cursor: "pointer", marginTop: 4,
  },
  footer: { textAlign: "center", fontSize: "0.85rem", color: "var(--text-muted, #A3A3A3)", marginTop: "1.2rem" },
  footerLink: { color: "var(--accent, #38bdf8)", fontWeight: 700, textDecoration: "none" },
};
