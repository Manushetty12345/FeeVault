import { useEffect, useState } from 'react';
import { Lock, CheckCircle2, X, Inbox } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function PageHeader({ title, subtitle, children, icon }) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">
          {icon && <span className="page-title-icon">{icon}</span>}
          <span>{title}</span>
        </h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}

export function KpiCard({ label, value, sub, icon, color = '#10b981', badge, locked }) {
  return (
    <div className="kpi" style={{ '--kc': color }}>
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        <span className="kpi-icon">{icon}</span>
      </div>
      {locked ? (
        <div style={{ marginBottom: 10 }}>
          <span className="kpi-locked"><Lock size={14} /> Masked · Super Admin</span>
        </div>
      ) : (
        <div className="kpi-value mono">{value}</div>
      )}
      <div className="kpi-sub">
        {!locked && badge && <span className="badge-pill">{badge}</span>}
        <span>{locked ? 'Hidden for Admin Team role' : sub}</span>
      </div>
    </div>
  );
}

// Shows children only to Super Admin; Admin Team sees a locked placeholder.
export function SuperOnly({ children, label = 'Super Admin only', inline = true }) {
  const { isSuper } = useAuth();
  if (isSuper) return <>{children}</>;
  return (
    <span className={`locked-chip ${inline ? '' : 'block'}`} title={label}>
      <Lock size={12} /> {label}
    </span>
  );
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs">
      {tabs.map(t => (
        <button key={t.key} className={`tab ${active === t.key ? 'on' : ''}`} onClick={() => onChange(t.key)}>
          {t.icon && <span style={{ display: 'inline-flex', alignItems: 'center' }}>{t.icon}</span>}
          {t.label}
          {t.count !== undefined && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children, footer, width = 580 }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: width }}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (<div className="form-group"><label className="form-label">{label}</label>{children}</div>);
}

export function InfoGrid({ items, cols = 2 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 15 }}>
      {items.map(i => (
        <div key={i.l}>
          <div className="info-l">{i.l}</div>
          <div className="info-v" style={i.mono ? { fontFamily: 'JetBrains Mono, monospace' } : undefined}>{i.v}</div>
        </div>
      ))}
    </div>
  );
}

export function Avatar({ name, color = '#10b981', size = 36 }) {
  const initials = String(name || 'FV').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="avatar" style={{ width: size, height: size, background: `${color}1f`, border: `1px solid ${color}4d`, color, fontSize: size * 0.37 }}>
      {initials}
    </div>
  );
}

export function EmptyState({ icon, title, sub }) {
  return (
    <div style={{ padding: '56px 24px', textAlign: 'center' }}>
      <div style={{
        width: 56, height: 56, borderRadius: 16, margin: '0 auto 14px',
        display: 'grid', placeItems: 'center',
        background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)',
        color: '#34d399', fontSize: 24,
      }}>
        {icon || <Inbox size={26} />}
      </div>
      <div style={{ fontWeight: 800, fontSize: 15.5, marginBottom: 5 }}>{title}</div>
      <div style={{ color: 'var(--muted)', fontSize: 13, maxWidth: 420, margin: '0 auto' }}>{sub}</div>
    </div>
  );
}

export function useToast() {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3000);
    return () => clearTimeout(t);
  }, [msg]);
  const toast = msg ? (
    <div className="toast">
      <CheckCircle2 size={17} />
      <span>{msg}</span>
    </div>
  ) : null;
  return [toast, setMsg];
}

export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
export const inrCompact = (n) => {
  const v = Number(n || 0);
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)} Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(2)} L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1)}K`;
  return `₹${v.toLocaleString('en-IN')}`;
};
