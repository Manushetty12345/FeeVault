import { useEffect, useState } from 'react';
import { ShieldCheck, Download, Search, Lock } from 'lucide-react';
import { PageHeader, useToast } from '../components/ui/Kit';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api/adminApi';

export default function AuditLogs() {
  const { user } = useAuth();
  const [toast, setToast] = useToast();
  const [logs, setLogs] = useState([]);
  const [actor, setActor] = useState('ALL');
  const [role, setRole] = useState('ALL');
  const [result, setResult] = useState('ALL');
  const [q, setQ] = useState('');

  useEffect(() => {
    adminApi.getAuditLogs()
      .then(res => setLogs(res.logs || []))
      .catch(err => setToast(err.message || 'Failed to load audit logs'));
  }, [user?.role]);

  const actors = [...new Set(logs.map(l => l.actor))];
  const rows = logs.filter(l =>
    (actor === 'ALL' || l.actor === actor) &&
    (role === 'ALL' || l.role === role) &&
    (result === 'ALL' || l.result === result) &&
    (!q || `${l.id} ${l.actor} ${l.action} ${l.entity} ${l.ip}`.toLowerCase().includes(q.toLowerCase()))
  );
  const denied = logs.filter(l => l.result === 'DENIED').length;

  const exportCsv = () => {
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [['Log ID', 'Actor', 'Role', 'Action', 'Entity', 'IP Address', 'Timestamp', 'Result'], ...rows.map(l => [l.id, l.actor, l.role, l.action, l.entity, l.ip, l.ts, l.result])]
      .map(r => r.map(esc).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'FeeVault_Audit_Trail.csv';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    setToast(`Exported ${rows.length} immutable audit records`);
  };

  const sel = { width: 'auto', minWidth: 155 };

  return (
    <div>
      {toast}
      <PageHeader title="Immutable Audit Trail" subtitle="Live Neon PostgreSQL audit ledger — who did what, when & from which IP" icon={<ShieldCheck size={21} />}>
        <button className="btn-primary" onClick={exportCsv}><Download size={15} /> Export Audit CSV</button>
      </PageHeader>

      <div className="panel" style={{ padding: '15px 22px', marginBottom: 22, background: 'rgba(16,185,129,0.07)', borderColor: 'rgba(52,211,153,0.3)', display: 'flex', gap: 13, alignItems: 'center' }}>
        <Lock size={19} color="#34d399" />
        <div style={{ fontSize: 13.5 }}>
          <b>Append-Only Database Trail:</b>{' '}
          <span style={{ color: 'var(--muted)' }}>
            Every Super Admin &amp; Admin Team action (including logins, approvals, and blocked attempts) is written live to Neon PostgreSQL. {denied} unauthorized attempt(s) flagged.
          </span>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="search-bar" style={{ minWidth: 280 }}>
            <Search size={15} color="#6c8895" />
            <input placeholder="Search user, action, school code, IP…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select className="form-input" style={sel} value={actor} onChange={e => setActor(e.target.value)}>
              <option value="ALL">All Staff Users</option>
              {actors.map(a => <option key={a}>{a}</option>)}
            </select>
            <select className="form-input" style={sel} value={role} onChange={e => setRole(e.target.value)}>
              <option value="ALL">All Roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="ADMIN_TEAM">Admin Team</option>
            </select>
            <select className="form-input" style={sel} value={result} onChange={e => setResult(e.target.value)}>
              <option value="ALL">All Outcomes</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="DENIED">DENIED</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Audit ID</th><th>Operator</th><th>Role Tier</th><th>Action Executed</th><th>Target Entity</th><th>Source IP</th><th>Timestamp</th><th>Outcome</th></tr>
            </thead>
            <tbody>
              {rows.map((l, idx) => {
                const d = l.result === 'DENIED';
                return (
                  <tr key={`${l.id}-${idx}`} style={d ? { background: 'rgba(244,63,94,0.08)', boxShadow: 'inset 3px 0 0 #f43f5e' } : undefined}>
                    <td className="mono" style={{ fontWeight: 700, color: d ? '#fb7185' : '#34d399' }}>{l.id}</td>
                    <td style={{ fontWeight: 700 }}>{l.actor}</td>
                    <td><span className={`badge ${l.role === 'SUPER_ADMIN' ? 'badge-emerald' : 'badge-info'}`}>{l.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin Team'}</span></td>
                    <td className="mono" style={{ fontSize: 12 }}>{l.action}</td>
                    <td className="mono" style={{ fontSize: 12.5 }}>{l.entity}</td>
                    <td className="mono" style={{ color: 'var(--muted)', fontSize: 12 }}>{l.ip}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{l.ts}</td>
                    <td><span className={`badge ${d ? 'badge-danger' : 'badge-emerald'}`}>● {l.result}</span></td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--muted)', padding: 36 }}>No audit entries match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
