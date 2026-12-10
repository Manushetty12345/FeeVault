import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Users, ClipboardCheck, Landmark,
  FileWarning, CreditCard, Headphones, FileSpreadsheet, ShieldCheck,
  UserCog, Settings, Lock, LogOut, Crown, Shield, X,
} from 'lucide-react';

const NAV = [
  {
    group: 'COMMAND',
    items: [
      { path: '/overview', Icon: LayoutDashboard, label: 'Dashboard Overview' },
    ],
  },
  {
    group: 'DIRECTORY & ONBOARDING',
    items: [
      { path: '/schools', Icon: Building2, label: 'All Schools' },
      { path: '/parents', Icon: Users, label: 'All Parents' },
      { path: '/verification', Icon: ClipboardCheck, label: 'Verification Queue', countKey: 'pendingVerifications' },
    ],
  },
  {
    group: 'ESCROW & TREASURY',
    items: [
      { path: '/escrow', Icon: Landmark, label: 'Escrow & Fee Payment' },
      { path: '/discontinue', Icon: FileWarning, label: 'Discontinue Cases', countKey: 'pendingDiscontinue' },
      { path: '/subscription', Icon: CreditCard, label: 'Subscription & Finance', superOnly: true },
    ],
  },
  {
    group: 'SUPPORT & COMPLIANCE',
    items: [
      { path: '/support', Icon: Headphones, label: 'Support & Nudge Logs', countKey: 'openTickets' },
      { path: '/reports', Icon: FileSpreadsheet, label: 'Reports & Exports', superOnly: true },
      { path: '/audit', Icon: ShieldCheck, label: 'Audit Trail' },
    ],
  },
  {
    group: 'GOVERNANCE',
    items: [
      { path: '/team', Icon: UserCog, label: 'Team & RBAC' },
      { path: '/settings', Icon: Settings, label: 'System Settings' },
    ],
  },
];

export default function Sidebar({ user, onLogout, queues = {}, mobileOpen = false, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isSuper = user?.role === 'SUPER_ADMIN';

  const go = (path) => {
    navigate(path);
    onClose?.();
  };

  return (
    <>
      <div className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`app-sidebar ${mobileOpen ? 'open' : ''}`}>
        {/* Official Brandmark */}
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 11,
            padding: '4px 6px 18px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            marginBottom: 6,
          }}
        >
          <div onClick={() => go('/overview')} style={{ display: 'flex', alignItems: 'center', gap: 11, cursor: 'pointer', flex: 1, minWidth: 0 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 11, flexShrink: 0,
              display: 'grid', placeItems: 'center',
              overflow: 'hidden',
              filter: 'drop-shadow(0 6px 16px rgba(16,185,129,0.3))',
            }}>
              <img src="/feevault.png" alt="FeeVault" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div>
              <div style={{ fontSize: 21, fontWeight: 900, letterSpacing: -0.7, lineHeight: 1.05 }}>
                <span style={{ color: '#e2f1ff' }}>Fee</span>
                <span style={{ color: '#34d399' }}>vault</span>
              </div>
              <div style={{ fontSize: 9.5, fontWeight: 800, color: '#6c8a96', letterSpacing: 1.6, marginTop: 3 }}>
                ESCROW ADMIN CONSOLE
              </div>
            </div>
          </div>
          <button type="button" className="sidebar-close-btn" onClick={onClose} aria-label="Close navigation">
            <X size={16} />
          </button>
        </div>

      {/* Navigation */}
      <nav style={{ flex: 1 }}>
        {NAV.map(section => (
          <div key={section.group} style={{ marginTop: 18 }}>
            <div style={{
              fontSize: 9.5, fontWeight: 800, color: '#4c6672',
              letterSpacing: 1.5, padding: '2px 12px 7px',
            }}>
              {section.group}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {section.items.map(item => {
                const locked = item.superOnly && !isSuper;
                const active = location.pathname === item.path;
                const Icon = item.Icon;
                const liveCount = item.countKey ? Number(queues[item.countKey] || 0) : 0;
                return (
                  <button
                    key={item.path}
                    onClick={() => go(item.path)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 11,
                      padding: '9.5px 13px', borderRadius: 10, width: '100%',
                      textAlign: 'left', cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontSize: 13, fontWeight: active ? 800 : 600,
                      color: active ? '#ffffff' : locked ? '#607985' : '#94aeb9',
                      background: active
                        ? 'linear-gradient(90deg, rgba(16,185,129,0.2) 0%, rgba(16,185,129,0.05) 100%)'
                        : 'transparent',
                      border: active
                        ? '1px solid rgba(52,211,153,0.35)'
                        : '1px solid transparent',
                      boxShadow: active ? '0 8px 20px -8px rgba(16,185,129,0.4)' : 'none',
                      transition: 'all 0.16s ease',
                    }}
                  >
                    <Icon size={17} color={active ? '#34d399' : locked ? '#526b77' : '#7c99a6'} strokeWidth={2.1} />
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.label}
                    </span>
                    {locked ? (
                      <Lock size={13} color="#f59e0b" />
                    ) : liveCount > 0 ? (
                      <span className="mono" style={{
                        fontSize: 10, fontWeight: 800, padding: '1px 7px', borderRadius: 99,
                        background: active ? '#10b981' : 'rgba(16,185,129,0.14)',
                        color: active ? '#03120d' : '#34d399',
                        border: '1px solid rgba(52,211,153,0.3)',
                      }}>
                        {liveCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Active Operator Card */}
      <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '11px 12px', borderRadius: 12,
          background: isSuper ? 'rgba(16,185,129,0.08)' : 'rgba(56,189,248,0.08)',
          border: `1px solid ${isSuper ? 'rgba(52,211,153,0.25)' : 'rgba(56,189,248,0.25)'}`,
          marginBottom: 10,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: isSuper
              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
              : 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
            display: 'grid', placeItems: 'center', color: '#fff',
          }}>
            {isSuper ? <Crown size={17} /> : <Shield size={17} />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#f1faf6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name || 'Admin'}
            </div>
            <div style={{
              fontSize: 10, fontWeight: 800, letterSpacing: 0.6,
              color: isSuper ? '#34d399' : '#38bdf8',
            }}>
              {isSuper ? 'SUPER ADMIN · FULL' : 'ADMIN TEAM · MASKED'}
            </div>
          </div>
        </div>
        <button
          onClick={onLogout}
          style={{
            width: '100%', padding: '9px 12px',
            border: '1px solid rgba(244,63,94,0.24)',
            borderRadius: 10, background: 'rgba(244,63,94,0.08)',
            color: '#fb7185', cursor: 'pointer', fontFamily: 'inherit',
            fontSize: 12, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            transition: 'all 0.16s ease',
          }}
        >
          <LogOut size={14} /> Sign Out Securely
        </button>
      </div>
    </aside>
    </>
  );
}
