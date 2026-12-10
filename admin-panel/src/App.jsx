import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Lock } from 'lucide-react';

import { AuthCtx } from './context/AuthContext';
import { getStoredAuth, setStoredAuth } from './api/adminApi';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Overview from './pages/Overview';
import Schools from './pages/Schools';
import Parents from './pages/Parents';
import VerificationQueue from './pages/VerificationQueue';
import EscrowPayouts from './pages/EscrowPayouts';
import Discontinue from './pages/Discontinue';
import Subscription from './pages/Subscription';
import Reports from './pages/Reports';
import Support from './pages/Support';
import AuditLogs from './pages/AuditLogs';
import Team from './pages/Team';
import Settings from './pages/Settings';

const ROUTES = [
  { path: '/overview', el: <Overview />, title: 'Dashboard Overview', sub: 'Enrolled schools, parent vaults, ICICI escrow & analytics' },
  { path: '/schools', el: <Schools />, title: 'All Schools Management', sub: 'Unique codes, bank mandates & verification documents' },
  { path: '/parents', el: <Parents />, title: 'All Parents Management', sub: 'Parent vaults, kids list, ledger history & compliance folders' },
  { path: '/verification', el: <VerificationQueue />, title: 'School Verification Queue', sub: 'Parent school requests → Admin call verification → Unique code enrolment' },
  { path: '/escrow', el: <EscrowPayouts />, title: 'Escrow & Fee Payment Control', sub: 'ICICI Escrow Vault & direct school bank account fee disbursement' },
  { path: '/discontinue', el: <Discontinue />, title: 'Withdrawal & Discontinue Cases', sub: 'Strict No-Withdrawal policy — Discontinue with verified TC only' },
  { path: '/subscription', el: <Subscription />, title: 'Subscription & Finance', sub: '₹99 monthly auto-deduct, 18% GST invoices, Refer & Earn coins & retry rules', superOnly: true },
  { path: '/support', el: <Support />, title: 'Support & Notification Logs', sub: 'Parent tickets, 7–9 PM savings nudges, DLT SMS & email logs' },
  { path: '/reports', el: <Reports />, title: 'Reports & Financial Exports', sub: 'School-wise, parent-wise, escrow-wise & yearly collection exports', superOnly: true },
  { path: '/audit', el: <AuditLogs />, title: 'Immutable Audit Trail', sub: 'Tamper-evident user & transaction activity log' },
  { path: '/team', el: <Team />, title: 'Team & RBAC Access', sub: 'Super Admin (2–3 members) vs Admin Team / Support (10 members)' },
  { path: '/settings', el: <Settings />, title: 'System Settings', sub: '₹99 subscription parameters, coin rules, security & nudge schedule' },
];

export default function App() {
  const [user, setUser] = useState(() => getStoredAuth()?.user || null);

  const handleLogin = (loggedUser) => {
    window.history.replaceState(null, '', '/overview');
    setUser(loggedUser);
  };

  const handleLogout = () => {
    setStoredAuth(null, null);
    window.history.replaceState(null, '', '/overview');
    setUser(null);
  };

  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <AuthCtx.Provider value={user}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/overview" replace />} />
          {ROUTES.map(r => (
            <Route key={r.path} path={r.path} element={
              <Layout
                user={user}
                onLogout={handleLogout}
                title={r.title}
                subtitle={r.sub}
              >
                {r.superOnly && user.role !== 'SUPER_ADMIN' ? (
                  <div className="panel" style={{ padding: '80px 28px', textAlign: 'center', maxWidth: 580, margin: '40px auto' }}>
                    <div style={{
                      width: 64, height: 64, borderRadius: 18, margin: '0 auto 18px',
                      display: 'grid', placeItems: 'center',
                      background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.35)', color: '#fbbf24',
                    }}>
                      <Lock size={28} />
                    </div>
                    <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 8 }}>Restricted to Super Admin</h2>
                    <p style={{ color: 'var(--muted)', fontSize: 14, maxWidth: 420, margin: '0 auto', lineHeight: 1.6 }}>
                      Your <b>Admin Team / Support</b> account does not have permission to access {r.title.toLowerCase()}. Please sign in with a Super Admin account if required.
                    </p>
                  </div>
                ) : r.el}
              </Layout>
            } />
          ))}
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthCtx.Provider>
  );
}
