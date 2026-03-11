import React, { useState, useEffect } from 'react';

export default function UpgradeFormModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isUpgrading,
  initialEmail = "",
  initialManagerName = "",
}) {
  const [formData, setFormData] = useState({
    esportsName: "",
    fullName: initialManagerName,
    email: initialEmail,
    phone: "",
    hostedGame: "",
  });

  const [error, setError] = useState("");

  // Prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      // Reset form on open
      setFormData({
        esportsName: "",
        fullName: initialManagerName,
        email: initialEmail,
        phone: "",
        hostedGame: "",
      });
      setError("");
    } else {
      document.body.style.overflow = "unset";
    }
    return () => { document.body.style.overflow = "unset"; };
  }, [isOpen, initialEmail, initialManagerName]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.esportsName || !formData.fullName || !formData.phone || !formData.hostedGame) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to upgrade role"
      );
    }
  };

  if (!isOpen) return null;

  return (
    <div style={s.overlay}>
      <div style={s.backdrop} onClick={!isUpgrading ? onClose : undefined} />
      <div style={s.modal} role="dialog" aria-modal="true">
        <div style={s.header}>
          <h3 style={s.title}>Upgrade to Event Manager</h3>
          <button 
            style={s.closeBtn} 
            onClick={!isUpgrading ? onClose : undefined} 
            aria-label="Close modal"
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit} style={s.body}>
          <p style={s.message}>
            To host tournaments, we need a few more details about your organization. 
            Once upgraded, your account will permanently become an Event Manager.
          </p>

          {error && <div style={s.errorBox}>{error}</div>}

          <div style={s.fieldGroup}>
            <label style={s.label}>Hosted Game <span style={s.req}>*</span></label>
            <select
              style={{ ...s.input, backgroundColor: 'var(--input-bg)', color: 'var(--text)', appearance: 'none' }}
              name="hostedGame"
              value={formData.hostedGame}
              onChange={handleChange}
              required
            >
              <option value="" disabled style={{ color: 'var(--text-muted)' }}>Select the game you host</option>
              <option value="BGMI">BGMI</option>
              <option value="Valorant">Valorant</option>
              <option value="eFootball">eFootball</option>
            </select>
          </div>

          <div style={s.fieldGroup}>
            <label style={s.label}>Esports Name (Org Name) <span style={s.req}>*</span></label>
            <input 
              style={s.input} 
              name="esportsName"
              value={formData.esportsName} 
              onChange={handleChange}
              placeholder="e.g. Team Liquid / Velocity Gaming"
              required 
            />
          </div>

          <div style={s.fieldGroup}>
            <label style={s.label}>Manager Name <span style={s.req}>*</span></label>
            <input 
              style={s.input} 
              name="fullName"
              value={formData.fullName} 
              onChange={handleChange}
              placeholder="Your full name"
              required 
            />
          </div>

          <div style={s.fieldGroup}>
            <label style={s.label}>Email Address <span style={{color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal'}}>(Optional)</span></label>
            <input 
              style={s.input} 
              type="email"
              name="email"
              value={formData.email} 
              onChange={handleChange}
              placeholder="Contact email"
            />
          </div>

          <div style={s.fieldGroup}>
            <label style={s.label}>Phone Number <span style={s.req}>*</span></label>
            <input 
              style={s.input} 
              type="tel"
              name="phone"
              value={formData.phone} 
              onChange={handleChange}
              placeholder="Your contact number"
              required 
            />
          </div>

          <div style={s.footer}>
            <button type="button" style={s.btnCancel} onClick={onClose} disabled={isUpgrading}>
              Cancel
            </button>
            <button 
              type="submit" 
              style={isUpgrading ? s.btnConfirmDisabled : s.btnConfirm} 
              disabled={isUpgrading}
            >
              {isUpgrading ? "Upgrading..." : "Confirm Upgrade"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const s = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1rem"
  },
  backdrop: {
    position: "absolute",
    inset: 0,
    background: "rgba(0, 0, 0, 0.6)",
    backdropFilter: "blur(6px)",
    animation: "fadeIn 0.2s ease-out"
  },
  modal: {
    position: "relative",
    background: "var(--surface)",
    border: "1px solid var(--accent-border)",
    borderRadius: 20,
    width: "100%",
    maxWidth: 450,
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.4)",
    animation: "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    transition: "background 0.3s",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1.5rem",
    borderBottom: "1px solid var(--border)",
    background: "rgba(34,211,238,0.04)"
  },
  title: {
    margin: 0,
    fontSize: "1.25rem",
    fontWeight: 800,
    color: "var(--text)"
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "var(--text-muted)",
    fontSize: "1.5rem",
    cursor: "pointer",
    lineHeight: 1,
    padding: "0.25rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "color 0.2s"
  },
  body: {
    padding: "0",
    display: "flex",
    flexDirection: "column"
  },
  message: {
    margin: "0",
    padding: "1.5rem 1.5rem 0",
    color: "var(--text-muted)",
    fontSize: "0.95rem",
    lineHeight: 1.5
  },
  errorBox: {
    margin: "1rem 1.5rem 0",
    padding: "0.75rem",
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.3)",
    borderRadius: 8,
    color: "#fca5a5",
    fontSize: "0.9rem",
  },
  fieldGroup: {
    padding: "1rem 1.5rem 0",
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem"
  },
  label: {
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "var(--text-muted)"
  },
  req: {
    color: "#ef4444"
  },
  input: {
    width: "100%",
    padding: "0.75rem 1rem",
    background: "var(--input-bg)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    color: "var(--text)",
    fontSize: "0.95rem",
    boxSizing: "border-box",
    transition: "all 0.2s"
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "1rem",
    padding: "1.5rem",
    marginTop: "1rem",
    borderTop: "1px solid var(--border)",
    background: "var(--surface-2)"
  },
  btnCancel: {
    padding: "0.6rem 1.25rem",
    borderRadius: 8,
    border: "1px solid var(--border)",
    background: "transparent",
    color: "var(--text-muted)",
    fontSize: "0.95rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s"
  },
  btnConfirm: {
    padding: "0.6rem 1.5rem",
    borderRadius: 8,
    border: "none",
    background: "var(--primary)",
    color: "#ffffff",
    fontSize: "0.95rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "transform 0.1s, filter 0.2s"
  },
  btnConfirmDisabled: {
    padding: "0.6rem 1.5rem",
    borderRadius: 8,
    border: "none",
    background: "var(--surface-2)",
    color: "var(--text-muted)",
    fontSize: "0.95rem",
    fontWeight: 700,
    cursor: "not-allowed",
  }
};
