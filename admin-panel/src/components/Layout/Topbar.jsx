import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, Crown, Shield, ArrowUpRight, CheckCircle2, AlertTriangle, ClipboardCheck, Ticket, Menu } from 'lucide-react';

const MODULE_ROUTES = [
  { label: 'Dashboard Overview', path: '/overview', tag: 'Overview' },
  { label: 'All Partner Schools', path: '/schools', tag: 'Directory' },
  { label: 'All Parents & Student Vaults', path: '/parents', tag: 'Directory' },
  { label: 'School Verification Queue', path: '/verification', tag: 'Onboarding' },
  { label: 'ICICI Escrow & Fee Payment Control', path: '/escrow', tag: 'Treasury' },
  { label: 'Discontinue Cases & TC Verification', path: '/discontinue', tag: 'Policy' },
  { label: '₹99 Monthly Subscription & Coins', path: '/subscription', tag: 'Super Admin' },
  { label: 'Support Tickets & 7–9 PM Nudges', path: '/support', tag: 'Support' },
  { label: 'Reports & Financial Exports', path: '/reports', tag: 'Super Admin' },
  { label: 'Immutable Audit Trail', path: '/audit', tag: 'Compliance' },
  { label: 'Team & RBAC Access', path: '/team', tag: 'Governance' },
  { label: 'System Settings', path: '/settings', tag: 'Config' },
];

export default function Topbar({ title, subtitle, user, queues = {}, quickItems = [], onMenu }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [openSearch, setOpenSearch] = useState(false);
  const [openBell, setOpenBell] = useState(false);
  const searchRef = useRef(null);
  const bellRef = useRef(null);
  const inputRef = useRef(null);

  const isSuper = user?.role === 'SUPER_ADMIN';
  const [dateStr] = useState(() => new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }));

  useEffect(() => {
    const onDoc = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setOpenSearch(false);
      if (bellRef.current && !bellRef.current.contains(e.target)) setOpenBell(false);
    };
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpenSearch(true);
        inputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDoc);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // Build alerts strictly from live DB counts
  const liveAlerts = [];
  if (queues.pendingVerifications > 0) {
    liveAlerts.push({
      id: 'ver',
      title: `${queues.pendingVerifications} School Request(s) Pending Verification`,
      sub: 'Awaiting Admin Team call or Super Admin Unique Code creation',
      path: '/verification',
      tone: '#34d399',
      Icon: ClipboardCheck,
    });
  }
  if (queues.pendingDiscontinue > 0) {
    liveAlerts.push({
      id: 'dis',
      title: `${queues.pendingDiscontinue} Discontinue Case(s) Active`,
      sub: 'Verify TC or approve refund back to parent main bank account',
      path: '/discontinue',
      tone: '#38bdf8',
      Icon: CheckCircle2,
    });
  }
  if (queues.failedSubs > 0) {
    liveAlerts.push({
      id: 'sub',
      title: `${queues.failedSubs} Failed ₹99 Auto-Debit(s)`,
      sub: 'Pending automated smart-retry or mandate update',
      path: isSuper ? '/subscription' : '/support',
      tone: '#fbbf24',
      Icon: AlertTriangle,
    });
  }
  if (queues.openTickets > 0) {
    liveAlerts.push({
      id: 'tkt',
      title: `${queues.openTickets} Open Support Ticket(s)`,
      sub: 'Parent queries awaiting Admin Team resolution',
      path: '/support',
      tone: '#a78bfa',
      Icon: Ticket,
    });
  }

  const allJump = [...MODULE_ROUTES, ...quickItems];
  const matches = allJump.filter(x => x.label.toLowerCase().includes(q.toLowerCase())).slice(0, 8);

  return (
    <header className="topbar-wrap">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
        <button type="button" className="mobile-menu-btn" onClick={onMenu} aria-label="Open navigation">
          <Menu size={18} />
        </button>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5, color: '#7e9ba8', display: 'flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <span className="topbar-sub">FeeVault Console</span>
            <span className="topbar-sub" style={{ color: '#3c5560' }}>/</span>
            <b style={{ color: '#f1faf6', fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</b>
          </div>
          {subtitle && (
            <div className="topbar-sub" style={{ fontSize: 11.5, color: '#56727f', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <div ref={searchRef} style={{ position: 'relative' }}>
          <div className="topbar-search-box">
            <Search size={14} color="#6c8895" style={{ flexShrink: 0 }} />
            <input
              ref={inputRef}
              value={q}
              onFocus={() => setOpenSearch(true)}
              onChange={e => { setQ(e.target.value); setOpenSearch(true); }}
              placeholder="Search…"
              style={{
                background: 'transparent', border: 'none', outline: 'none',
                color: '#f1faf6', fontSize: 12, fontFamily: 'inherit', width: '100%',
              }}
            />
            <span className="mono topbar-kbd" style={{
              fontSize: 10, color: '#5c7885', padding: '1px 5px', borderRadius: 5,
              border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)',
            }}>⌘K</span>
          </div>

          {openSearch && (
            <div className="topbar-dropdown">
              <div style={{ fontSize: 10, fontWeight: 800, color: '#5e7b88', padding: '6px 10px', letterSpacing: 0.8 }}>
                LIVE DIRECTORY &amp; NAVIGATION
              </div>
              {matches.length ? matches.map((m, i) => (
                <button
                  key={i}
                  onClick={() => { navigate(m.path); setOpenSearch(false); setQ(''); }}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
                    padding: '9px 10px', borderRadius: 9, border: 'none', background: 'transparent',
                    color: '#e5f6ef', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(16,185,129,0.12)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.label}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, color: '#34d399', flexShrink: 0 }}>
                    {m.tag} <ArrowUpRight size={12} />
                  </span>
                </button>
              )) : (
                <div style={{ padding: '12px 10px', fontSize: 12, color: '#6c8895' }}>No matching pages or records</div>
              )}
            </div>
          )}
        </div>

        {/* Authenticated Session Role Pill */}
        <div className="topbar-role-pill" style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '6px 12px', borderRadius: 99,
          background: isSuper ? 'rgba(16,185,129,0.12)' : 'rgba(56,189,248,0.12)',
          border: `1px solid ${isSuper ? 'rgba(52,211,153,0.35)' : 'rgba(56,189,248,0.35)'}`,
          color: isSuper ? '#34d399' : '#38bdf8',
          fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap',
        }}>
          {isSuper ? <Crown size={13} /> : <Shield size={13} />}
          {isSuper ? 'SUPER ADMIN' : 'ADMIN TEAM'}
        </div>

        <div className="topbar-live-pill" style={{
          display: 'flex', alignItems: 'center', gap: 7, padding: '6px 12px',
          borderRadius: 99, background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)', color: '#34d399',
          fontSize: 10.5, fontWeight: 800, letterSpacing: 0.4, whiteSpace: 'nowrap',
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%', background: '#34d399',
            boxShadow: '0 0 8px #34d399', animation: 'fvPulse 2s infinite',
          }} />
          RENDER API · LIVE
        </div>

        <div className="mono topbar-date" style={{ fontSize: 11.5, color: '#7e9ba8', fontWeight: 700, whiteSpace: 'nowrap' }}>
          {dateStr}
        </div>

        <div ref={bellRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setOpenBell(v => !v)}
            style={{
              width: 38, height: 38, borderRadius: 10,
              background: openBell ? 'rgba(16,185,129,0.16)' : 'rgba(14,28,36,0.8)',
              border: '1px solid rgba(52,211,153,0.24)',
              display: 'grid', placeItems: 'center', cursor: 'pointer', color: '#e5f6ef',
            }}
            aria-label="Notifications"
          >
            <Bell size={17} />
          </button>
          {liveAlerts.length > 0 && (
            <span style={{
              position: 'absolute', top: -4, right: -4,
              width: 17, height: 17, borderRadius: '50%',
              background: '#f43f5e', border: '2px solid #04090c',
              fontSize: 9.5, fontWeight: 800, color: '#fff',
              display: 'grid', placeItems: 'center', pointerEvents: 'none',
            }}>
              {liveAlerts.length}
            </span>
          )}

          {openBell && (
            <div className="topbar-dropdown" style={{ top: 46, padding: 12, borderRadius: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 6px 10px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize: 12.5, fontWeight: 800 }}>Live Action Queue Alerts</span>
                <span className="badge badge-emerald">{liveAlerts.length} Active</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {liveAlerts.length ? liveAlerts.map(a => {
                  const Icon = a.Icon;
                  return (
                    <button
                      key={a.id}
                      onClick={() => { navigate(a.path); setOpenBell(false); }}
                      style={{
                        display: 'flex', gap: 11, alignItems: 'flex-start', textAlign: 'left',
                        padding: '10px 10px', borderRadius: 11, border: '1px solid rgba(255,255,255,0.05)',
                        background: 'rgba(255,255,255,0.02)', cursor: 'pointer', color: 'inherit', fontFamily: 'inherit',
                      }}
                    >
                      <div style={{
                        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                        display: 'grid', placeItems: 'center',
                        background: `${a.tone}1c`, color: a.tone, border: `1px solid ${a.tone}40`,
                      }}>
                        <Icon size={15} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#f1faf6' }}>{a.title}</div>
                        <div style={{ fontSize: 11, color: '#829fab', marginTop: 2 }}>{a.sub}</div>
                      </div>
                    </button>
                  );
                }) : (
                  <div style={{ padding: '16px 10px', textAlign: 'center', fontSize: 12, color: '#829fab' }}>
                    All queues are clear! No pending items.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes fvPulse { 0%,100%{transform:scale(1);opacity:1;} 50%{transform:scale(1.35);opacity:0.65;} }`}</style>
    </header>
  );
}
