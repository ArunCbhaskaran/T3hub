import React, { useEffect } from 'react';

export default function ConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirm", 
  cancelText = "Cancel",
  confirmColor = "#ef4444" // Default to red for destructive actions
}) {
  // Prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => { document.body.style.overflow = "unset"; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div style={s.overlay}>
      <div style={s.backdrop} onClick={onClose} />
      <div style={s.modal} role="dialog" aria-modal="true">
        <div style={s.header}>
          <h3 style={s.title}>{title}</h3>
          <button style={s.closeBtn} onClick={onClose} aria-label="Close modal">×</button>
        </div>
        
        <div style={s.body}>
          <p style={s.message}>{message}</p>
        </div>
        
        <div style={s.footer}>
          <button style={s.btnCancel} onClick={onClose}>
            {cancelText}
          </button>
          <button 
            style={{ ...s.btnConfirm, background: confirmColor, boxShadow: `0 4px 15px -3px ${confirmColor}66` }} 
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmText}
          </button>
        </div>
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
    background: "rgba(3, 7, 18, 0.7)",
    backdropFilter: "blur(4px)",
    animation: "fadeIn 0.2s ease-out"
  },
  modal: {
    position: "relative",
    background: "#000000",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 16,
    width: "100%",
    maxWidth: 400,
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
    animation: "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1.5rem 1.5rem 1rem",
    borderBottom: "1px solid rgba(255,255,255,0.05)"
  },
  title: {
    margin: 0,
    fontSize: "1.25rem",
    fontWeight: 700,
    color: "#f8fafc"
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "#94a3b8",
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
    padding: "1.5rem"
  },
  message: {
    margin: 0,
    color: "#cbd5e1",
    fontSize: "0.95rem",
    lineHeight: 1.5
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "0.75rem",
    padding: "1rem 1.5rem 1.5rem",
    background: "rgba(0,0,0,0.2)"
  },
  btnCancel: {
    padding: "0.6rem 1.25rem",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.03)",
    color: "#e2e8f0",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s"
  },
  btnConfirm: {
    padding: "0.6rem 1.25rem",
    borderRadius: 8,
    border: "none",
    color: "#ffffff",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "transform 0.1s, filter 0.2s"
  }
};

// Inject simple keyframes if doc exists
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.innerHTML = `
    @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
    @keyframes slideUp { 
      from { opacity: 0; transform: translateY(20px) scale(0.95) } 
      to { opacity: 1; transform: translateY(0) scale(1) } 
    }
    .modal-btn-hover:hover { filter: brightness(1.1); transform: translateY(-1px); }
    .modal-btn-cancel-hover:hover { background: rgba(255,255,255,0.08) !important; }
  `;
  document.head.appendChild(style);
  
  // Try to append hover classes to styles
  s.btnConfirm.className = "modal-btn-hover";
  s.btnCancel.className = "modal-btn-cancel-hover";
}
