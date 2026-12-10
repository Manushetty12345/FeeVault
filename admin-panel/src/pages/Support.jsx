import { useEffect, useState } from 'react';
import {
  Headphones, Ticket, BellRing, Inbox, Wrench, CheckCircle2,
  Flame, Send, AlertTriangle, Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, KpiCard, Tabs, Modal, InfoGrid, useToast } from '../components/ui/Kit';
import { adminApi } from '../api/adminApi';

const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];
const prio = { HIGH: 'badge-danger', MEDIUM: 'badge-warning', LOW: 'badge-dim' };
const stat = { OPEN: 'badge-info', IN_PROGRESS: 'badge-warning', RESOLVED: 'badge-emerald' };
const dstat = { DELIVERED: 'badge-emerald', FAILED: 'badge-danger' };

export default function Support() {
  const { user } = useAuth();
  const [tab, setTab] = useState('tickets');
  const [toast, setToast] = useToast();
  const [tickets, setTickets] = useState([]);
  const [notifLogs, setNotifLogs] = useState([]);
  const [teamNames, setTeamNames] = useState([]);
  const [nudgeConfig, setNudgeConfig] = useState({ n7: true, n8: true, n9: true });
  const [filter, setFilter] = useState('ALL');
  const [openId, setOpenId] = useState(null);
  const [reply, setReply] = useState('');
  const [nf, setNf] = useState('ALL');

  const load = async () => {
    try {
      const [tRes, nRes, tmRes, cfgRes] = await Promise.all([
        adminApi.getTickets(),
        adminApi.getNotifications(),
        adminApi.getTeam(),
        adminApi.getSettings().catch(() => ({ settings: null })),
      ]);
      setTickets(tRes.tickets || []);
      setNotifLogs(nRes.logs || []);
      setTeamNames((tmRes.staff || []).filter(s => s.role === 'ADMIN_TEAM').map(s => s.name));
      if (cfgRes?.settings) setNudgeConfig(cfgRes.settings);
    } catch (err) {
      setToast(err.message || 'Failed to load support data');
    }
  };

  useEffect(() => { load(); }, [user?.role]);

  const open = tickets.find(t => t.id === openId);
  const replaceTicket = (updated) => setTickets(prev => prev.map(t => (t.id === updated.id ? updated : t)));
  const shown = filter === 'ALL' ? tickets : tickets.filter(t => t.status === filter);
  const count = (s) => tickets.filter(t => t.status === s).length;

  const updateMeta = async (id, patch, msg) => {
    try {
      const res = await adminApi.updateTicket(id, patch);
      replaceTicket(res.ticket);
      setToast(msg);
    } catch (err) { setToast(err.message); }
  };

  const send = async () => {
    if (!reply.trim()) return;
    try {
      const res = await adminApi.replyTicket(open.id, reply.trim());
      replaceTicket(res.ticket);
      setReply('');
      setToast('Reply saved to Neon DB & dispatched');
    } catch (err) { setToast(err.message); }
  };

  const logs = nf === 'ALL' ? notifLogs : notifLogs.filter(n => n.type === nf);
  const delivered = notifLogs.filter(n => n.status === 'DELIVERED').length;
  const failedN = notifLogs.filter(n => n.status === 'FAILED').length;
  const nudgesCount = notifLogs.filter(n => n.type === 'NUDGE').length;

  return (
    <div>
      {toast}
      <PageHeader
        title="Support Desk & Notification Logs"
        subtitle="Full access for 10-member Admin Team — live parent support tickets, 7–9 PM savings nudges, DLT SMS & email logs"
        icon={<Headphones size={21} />}
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'tickets', label: 'Parent Support Tickets', icon: <Ticket size={14} />, count: tickets.length },
          { key: 'logs', label: '7–9 PM Nudge, SMS & Email Logs', icon: <BellRing size={14} />, count: notifLogs.length },
        ]}
      />

      {tab === 'tickets' && (
        <div>
          <div className="grid-4">
            <KpiCard label="Open Tickets" value={count('OPEN')} sub="Awaiting first response" icon={<Inbox size={17} />} color="#38bdf8" />
            <KpiCard label="In Progress" value={count('IN_PROGRESS')} sub="Assigned to Admin Team" icon={<Wrench size={17} />} color="#f59e0b" />
            <KpiCard label="Resolved" value={count('RESOLVED')} sub="Closed with confirmation" icon={<CheckCircle2 size={17} />} />
            <KpiCard label="High Priority" value={tickets.filter(t => t.priority === 'HIGH' && t.status !== 'RESOLVED').length} sub="SLA < 4 hours" icon={<Flame size={17} />} color="#f43f5e" />
          </div>

          <div className="panel" style={{ marginTop: 22 }}>
            <div className="panel-head" style={{ flexWrap: 'wrap' }}>
              <h2>Active Support Queue (Admin Team Full Access)</h2>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['ALL', ...STATUSES].map(s => (
                  <button
                    key={s}
                    onClick={() => setFilter(s)}
                    className={filter === s ? 'badge badge-emerald' : 'badge badge-dim'}
                    style={{ cursor: 'pointer', padding: '6px 13px', fontFamily: 'inherit' }}
                  >
                    {s.replace('_', ' ')} ({s === 'ALL' ? tickets.length : count(s)})
                  </button>
                ))}
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Ticket ID</th><th>Parent</th><th>Subject</th><th>Category</th><th>Priority</th><th>Status</th><th>Assignee</th><th>Created</th><th style={{ textAlign: 'right' }}>Action</th></tr>
                </thead>
                <tbody>
                  {shown.map(t => (
                    <tr key={t.id} style={{ cursor: 'pointer' }} onClick={() => { setOpenId(t.id); setReply(''); }}>
                      <td className="mono" style={{ color: '#34d399', fontWeight: 700 }}>{t.id}</td>
                      <td style={{ fontWeight: 700 }}>{t.parent}</td>
                      <td><b>{t.subject}</b></td>
                      <td><span className="badge badge-dim">{t.category}</span></td>
                      <td><span className={`badge ${prio[t.priority]}`}>{t.priority}</span></td>
                      <td><span className={`badge ${stat[t.status]}`}>● {t.status.replace('_', ' ')}</span></td>
                      <td>{t.assignee}</td>
                      <td className="mono" style={{ fontSize: 12 }}>{t.created}</td>
                      <td style={{ textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                        <button className="btn-glass btn-sm" onClick={() => { setOpenId(t.id); setReply(''); }}>Open Thread</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {open && (
            <Modal
              title={`${open.id} · ${open.subject}`}
              onClose={() => setOpenId(null)}
              width={680}
              footer={<button className="btn-glass" onClick={() => setOpenId(null)}>Close Ticket</button>}
            >
              <InfoGrid cols={3} items={[
                { l: 'Parent', v: open.parent },
                { l: 'Category', v: open.category },
                { l: 'Raised At', v: open.created, mono: true },
              ]} />
              <div className="grid-2" style={{ margin: '18px 0' }}>
                <div>
                  <div className="form-label">Assigned Support Member</div>
                  <select
                    className="form-input"
                    value={open.assignee}
                    onChange={e => updateMeta(open.id, { assignee: e.target.value }, `Assigned to ${e.target.value}`)}
                  >
                    <option>Unassigned</option>
                    {teamNames.map(n => <option key={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <div className="form-label">Resolution Status</div>
                  <select
                    className="form-input"
                    value={open.status}
                    onChange={e => updateMeta(open.id, { status: e.target.value }, `Ticket marked ${e.target.value.replace('_', ' ')}`)}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 260, overflowY: 'auto', marginBottom: 14, padding: 12, borderRadius: 12, background: 'rgba(0,0,0,0.26)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {open.msgs.map((m, i) => {
                  const isParent = m.who === 'Parent';
                  return (
                    <div
                      key={i}
                      style={{
                        alignSelf: isParent ? 'flex-start' : 'flex-end',
                        maxWidth: '82%',
                        padding: '10px 14px',
                        borderRadius: 12,
                        background: isParent ? 'rgba(255,255,255,0.06)' : 'rgba(16,185,129,0.16)',
                        border: `1px solid ${isParent ? 'rgba(255,255,255,0.1)' : 'rgba(52,211,153,0.35)'}`,
                      }}
                    >
                      <div className="info-l" style={{ color: isParent ? '#94aeb9' : '#34d399' }}>{m.who}</div>
                      <div style={{ fontSize: 13 }}>{m.t}</div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  className="form-input"
                  placeholder="Type support reply to parent…"
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && send()}
                />
                <button className="btn-primary" onClick={send}><Send size={14} /> Reply</button>
              </div>
            </Modal>
          )}
        </div>
      )}

      {tab === 'logs' && (
        <div>
          <div className="grid-4">
            <KpiCard label="7–9 PM Nudges Logged" value={nudgesCount} sub="Evening parent reminders" icon={<Clock size={17} />} color="#f59e0b" />
            <KpiCard label="Delivery Rate" value={notifLogs.length ? `${Math.round((delivered / notifLogs.length) * 100)}%` : '100%'} sub={`${delivered} of ${notifLogs.length} delivered`} icon={<CheckCircle2 size={17} />} />
            <KpiCard label="Failed Deliveries" value={failedN} sub="Auto-queued for SMS fallback" icon={<AlertTriangle size={17} />} color="#f43f5e" />
            <KpiCard label="Active Nudge Window" value="7–9 PM IST" sub="7:00 · 8:00 · 9:00 PM slots" icon={<BellRing size={17} />} color="#38bdf8" />
          </div>

          <div className="panel" style={{ marginTop: 22 }}>
            <div className="panel-head">
              <h2>Automated 7–9 PM Evening Savings Nudge Engine</h2>
              <span className="badge badge-emerald">Synced with System Settings</span>
            </div>
            <div className="panel-body grid-3">
              {[
                ['7:00 PM IST', 'Primary Evening Savings Nudge — 1-tap UPI vault deposit prompt', nudgeConfig.n7],
                ['8:00 PM IST', 'Goal Progress Nudge — milestone tracker toward annual school fee', nudgeConfig.n8],
                ['9:00 PM IST', 'Action / Mandate Nudge — pending KYC or ₹99 AutoPay renewal alert', nudgeConfig.n9],
              ].map(([t, d, on]) => (
                <div key={t} style={{ padding: 16, borderRadius: 13, border: '1px solid var(--border)', background: on ? 'rgba(16,185,129,0.06)' : 'rgba(255,255,255,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="mono" style={{ fontSize: 20, fontWeight: 900, color: on ? '#34d399' : 'var(--muted)' }}>{t}</div>
                    <span className={`badge ${on ? 'badge-emerald' : 'badge-dim'}`}>{on ? 'ENABLED' : 'PAUSED'}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 6, lineHeight: 1.5 }}>{d}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel" style={{ marginTop: 22 }}>
            <div className="panel-head" style={{ flexWrap: 'wrap' }}>
              <h2>Notification Delivery Logs (Nudge / SMS / Email)</h2>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[['ALL', 'All Channels'], ['NUDGE', '7–9 PM Nudges'], ['SMS', 'DLT SMS'], ['EMAIL', 'SMTP Email']].map(([k, l]) => (
                  <button
                    key={k}
                    onClick={() => setNf(k)}
                    className={nf === k ? 'badge badge-emerald' : 'badge badge-dim'}
                    style={{ cursor: 'pointer', padding: '6px 13px', fontFamily: 'inherit' }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Log ID</th><th>Category</th><th>Channel</th><th>Recipient</th><th>Payload Preview</th><th>Timestamp</th><th>Delivery</th></tr>
                </thead>
                <tbody>
                  {logs.map(n => (
                    <tr key={n.id}>
                      <td className="mono" style={{ fontWeight: 700 }}>{n.id}</td>
                      <td><span className={`badge ${n.type === 'NUDGE' ? 'badge-warning' : 'badge-dim'}`}>{n.type}</span></td>
                      <td><span className="badge badge-info">{n.channel}</span></td>
                      <td style={{ fontWeight: 600 }}>{n.to}</td>
                      <td style={{ maxWidth: 360, color: 'var(--muted)' }}>{n.msg}</td>
                      <td className="mono" style={{ fontSize: 12 }}>{n.at}</td>
                      <td><span className={`badge ${dstat[n.status]}`}>● {n.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
