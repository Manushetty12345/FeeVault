import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { adminApi } from '../../api/adminApi';

export default function Layout({ user, onLogout, title, subtitle, children }) {
  const location = useLocation();
  const [queues, setQueues] = useState({});
  const [quickItems, setQuickItems] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    adminApi.getDashboard()
      .then(res => {
        if (active && res.dashboard?.queues) setQueues(res.dashboard.queues);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [user?.role, location.pathname]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.getSchools().catch(() => ({ schools: [] })),
      adminApi.getParents().catch(() => ({ parents: [] })),
    ]).then(([sRes, pRes]) => {
      if (!active) return;
      const items = [
        ...(sRes.schools || []).map(s => ({ label: `${s.name} (${s.code})`, path: '/schools', tag: 'School' })),
        ...(pRes.parents || []).map(p => ({ label: `${p.name} · ${p.mobile}`, path: '/parents', tag: 'Parent' })),
      ];
      setQuickItems(items);
    });
    return () => { active = false; };
  }, [user?.role]);

  return (
    <div className="app-shell">
      <Sidebar user={user} onLogout={onLogout} queues={queues} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="app-main-col">
        <Topbar title={title} subtitle={subtitle} user={user} queues={queues} quickItems={quickItems} onMenu={() => setMobileOpen(v => !v)} />
        <main className="app-main">
          <div style={{ maxWidth: 1440, margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
