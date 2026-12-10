import { useEffect, useState } from 'react';
import {
  Users, Search, PhoneCall, Lock, ShieldBan, ShieldCheck,
  FolderOpen, FileText, Coins, GraduationCap, Receipt, Eye,
} from 'lucide-react';
import { PageHeader, Tabs, Modal, Field, InfoGrid, Avatar, SuperOnly, EmptyState, useToast, inr } from '../components/ui/Kit';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api/adminApi';

const KYC_BADGE = { VERIFIED: 'badge-emerald', PENDING: 'badge-warning', FAILED: 'badge-danger' };
const SUB_BADGE = { ACTIVE: 'badge-emerald', FAILED: 'badge-danger', CANCELLED: 'badge-dim', PAUSED: 'badge-warning' };
const Locked = ({ children }) => <span className="locked-chip" title="Super Admin only"><Lock size={12} /> {children}</span>;

const FOLDERS = [
  { key: 'prev', label: 'Previous Academic Year Vaults' },
  { key: 'curr', label: 'Current Academic Year Statements' },
  { key: 'schoolId', label: 'Verified Student School ID Card' },
  { key: 'consents', label: 'Signed Escrow & DPDP Consents' },
  { key: 'gst', label: '₹99 Monthly GST Tax Invoices' },
];

export default function Parents() {
  const { isSuper, user } = useAuth();
  const [parents, setParents] = useState([]);
  const [q, setQ] = useState('');
  const [kyc, setKyc] = useState('ALL');
  const [viewId, setViewId] = useState(null);
  const [tab, setTab] = useState('overview');
  const [callFor, setCallFor] = useState(null);
  const [note, setNote] = useState('');
  const [toast, setToast] = useToast();

  const load = async () => {
    try {
      const res = await adminApi.getParents();
      setParents(res.parents || []);
    } catch (err) {
      setToast(err.message || 'Failed to load parents');
    }
  };

  useEffect(() => { load(); }, [user?.role]);

  const view = parents.find(p => p.dbId === viewId);
  const count = (k) => (k === 'ALL' ? parents.length : parents.filter(p => p.kyc === k).length);
  const tabs = ['ALL', 'VERIFIED', 'PENDING', 'FAILED'].map(k => ({
    key: k,
    label: k === 'ALL' ? 'All Parents' : `KYC ${k[0] + k.slice(1).toLowerCase()}`,
    count: count(k),
  }));
  const list = parents.filter(p => (kyc === 'ALL' || p.kyc === kyc) && `${p.name} ${p.mobile} ${p.email} ${p.id}`.toLowerCase().includes(q.toLowerCase()));

  const open = (p, t = 'overview') => { setViewId(p.dbId); setTab(t); };

  const toggleBlock = async (p) => {
    try {
      const res = await adminApi.toggleBlockParent(p.dbId);
      setParents(prev => prev.map(x => (x.dbId === p.dbId ? { ...x, blocked: res.blocked } : x)));
      setToast(`${p.name} ${res.blocked ? 'blocked' : 'unblocked'} in Neon DB`);
    } catch (err) { setToast(err.message); }
  };

  const saveCall = async () => {
    if (!note.trim()) return;
    try {
      const res = await adminApi.logParentCall(callFor.dbId, note.trim());
      setParents(prev => prev.map(x => (x.dbId === callFor.dbId ? { ...x, calls: res.calls } : x)));
      setToast(`Support call saved for ${callFor.name}`);
      setCallFor(null); setNote('');
    } catch (err) { setToast(err.message); }
  };

  const blockBtn = (p, sm) => (
    isSuper ? (
      <button className={`${p.blocked ? 'btn-primary' : 'btn-danger'} ${sm ? 'btn-sm' : ''}`} onClick={() => toggleBlock(p)}>
        {p.blocked ? <><ShieldCheck size={13} /> Unblock</> : <><ShieldBan size={13} /> Block</>}
      </button>
    ) : (
      <Locked>{p.blocked ? 'Unblock' : 'Block'}</Locked>
    )
  );

  return (
    <div>
      <PageHeader
        title="All Parents Management"
        subtitle="Live Neon DB parents directory, kids vaults, ledger history, compliance folders & support call logs"
        icon={<Users size={21} />}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, alignItems: 'flex-start' }}>
        <Tabs tabs={tabs} active={kyc} onChange={setKyc} />
        <div className="search-bar" style={{ minWidth: 300 }}>
          <Search size={15} color="#6c8895" />
          <input placeholder="Search parent name, mobile, email…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Parent</th>
                <th>Mobile</th>
                <th>Kids Count</th>
                <th>Total Saved {isSuper ? '' : '(Hidden)'}</th>
                <th>KYC</th>
                <th>₹99 Plan</th>
                <th>Account</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map(p => (
                <tr key={p.dbId} style={{ cursor: 'pointer' }} onClick={() => open(p)}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Avatar name={p.name} color={p.blocked ? '#f43f5e' : '#10b981'} />
                      <div>
                        <div style={{ fontWeight: 800 }}>{p.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{p.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="mono" style={{ fontSize: 12.5 }}>{p.mobile}</td>
                  <td><span className="badge badge-info">{p.kids.length} {p.kids.length === 1 ? 'Kid' : 'Kids'}</span></td>
                  <td className="mono" style={{ fontWeight: 800 }}>
                    <SuperOnly label="Hidden">{inr(p.totalSaved)}</SuperOnly>
                  </td>
                  <td><span className={`badge ${KYC_BADGE[p.kyc]}`}>● {p.kyc}</span></td>
                  <td><span className={`badge ${SUB_BADGE[p.sub] || 'badge-dim'}`}>{p.sub}</span></td>
                  <td>{p.blocked ? <span className="badge badge-danger">BLOCKED</span> : <span className="badge badge-emerald">ACTIVE</span>}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }} onClick={e => e.stopPropagation()}>
                    <button className="btn-glass btn-sm" onClick={() => open(p)}><Eye size={13} /> View</button>{' '}
                    <button className="btn-glass btn-sm" onClick={() => setCallFor(p)}><PhoneCall size={13} /> Call Log</button>{' '}
                    {blockBtn(p, true)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <EmptyState icon={<Users size={26} />} title="No parents matched" sub="Try clearing your search or switching KYC filter." />}
        </div>
      </div>

      {view && (
        <Modal
          title={`${view.name} · ${view.id}`}
          onClose={() => setViewId(null)}
          width={800}
          footer={
            <>
              <button className="btn-glass" onClick={() => setCallFor(view)}><PhoneCall size={14} /> Log Support Call</button>
              {blockBtn(view)}
            </>
          }
        >
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[
              { key: 'overview', label: 'Profile' },
              { key: 'kids', label: 'Kids List', count: view.kids.length },
              { key: 'ledger', label: 'Payment Ledger', count: view.ledger.length },
              { key: 'folder', label: 'Folder Data (5)' },
              { key: 'calls', label: 'Support Call Log', count: view.calls.length },
            ]}
          />

          {tab === 'overview' && (
            <>
              <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
                <span className={`badge ${KYC_BADGE[view.kyc]}`}>KYC {view.kyc}</span>
                <span className={`badge ${SUB_BADGE[view.sub] || 'badge-dim'}`}>₹99 Plan: {view.sub}</span>
                {view.blocked && <span className="badge badge-danger">ACCOUNT BLOCKED</span>}
              </div>
              <InfoGrid items={[
                { l: 'Mobile Number', v: view.mobile, mono: true },
                { l: 'Email Address', v: view.email },
                { l: 'Registered On', v: view.joined, mono: true },
                { l: 'Enrolled Kids', v: `${view.kids.length} Student(s)` },
                { l: 'Total Locked Savings', v: <SuperOnly label="Hidden for Admin Team">{inr(view.totalSaved)}</SuperOnly> },
                { l: 'Refer & Earn Coins', v: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#fbbf24', fontWeight: 800 }}><Coins size={14} /> {view.coins} Coins (No Expiry)</span> },
              ]} />
            </>
          )}

          {tab === 'kids' && (view.kids.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {view.kids.map(k => (
                <div key={k.id || k.name} style={{ padding: 16, borderRadius: 13, background: 'rgba(0,0,0,0.28)', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 12, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <GraduationCap size={18} color="#34d399" />
                      <div>
                        <b style={{ fontSize: 14 }}>{k.name}</b>
                        <div style={{ color: 'var(--muted)', fontSize: 12 }}>{k.cls} · {k.schoolName || k.school} (<span className="mono" style={{ color: '#34d399' }}>{k.school}</span>)</div>
                      </div>
                    </div>
                    <span className="mono" style={{ fontWeight: 800 }}>
                      <SuperOnly label="Savings Masked">{inr(k.saved)} / {inr(k.fee)}</SuperOnly>
                    </span>
                  </div>
                  {isSuper && k.fee > 0 && <div className="progress"><i style={{ width: `${Math.min(100, ((k.saved || 0) / k.fee) * 100)}%` }} /></div>}
                </div>
              ))}
            </div>
          ) : <EmptyState icon={<GraduationCap size={26} />} title="No student vaults linked" sub="This parent has not linked a child profile yet." />)}

          {tab === 'ledger' && (view.ledger.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Ledger Entry ID</th>
                    <th>Entry Type</th>
                    <th>UPI / Bank Ref</th>
                    <th>Date</th>
                    <th style={{ textAlign: 'right' }}>Amount {isSuper ? '' : '(Masked)'}</th>
                  </tr>
                </thead>
                <tbody>
                  {view.ledger.map(l => (
                    <tr key={l.id}>
                      <td className="mono" style={{ fontWeight: 700 }}>{l.id}</td>
                      <td><span className="badge badge-emerald">{l.type.replace('_', ' ')}</span></td>
                      <td className="mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>{l.ref || '—'}</td>
                      <td className="mono" style={{ fontSize: 12 }}>{l.date}</td>
                      <td className="mono" style={{ textAlign: 'right', fontWeight: 800 }}>
                        {isSuper ? inr(l.amt) : <span className="locked-chip"><Lock size={11} /> Masked</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState icon={<Receipt size={26} />} title="No ledger transactions" sub="Parent deposits and ₹99 auto-debits appear here." />)}

          {tab === 'folder' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {FOLDERS.map(f => {
                const raw = view.folder?.[f.key];
                const files = (Array.isArray(raw) ? raw : [raw]).filter(x => x && x !== '—');
                return (
                  <div key={f.key} style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(0,0,0,0.22)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800, color: '#34d399', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
                      <FolderOpen size={14} /> {f.label} ({files.length})
                    </div>
                    {files.length ? files.map(file => (
                      <div key={file} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', marginTop: 6, borderRadius: 9, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', fontSize: 12.5 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FileText size={14} color="#38bdf8" /> {file}</span>
                        <button className="btn-glass btn-sm" onClick={() => setToast(`Previewing ${file}`)}>Open Document</button>
                      </div>
                    )) : <span style={{ color: 'var(--dim)', fontSize: 12.5 }}>No files archived in this folder.</span>}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'calls' && (
            <>
              <button className="btn-primary btn-sm" style={{ marginBottom: 14 }} onClick={() => setCallFor(view)}>
                <PhoneCall size={13} /> Log New Support Call
              </button>
              {view.calls.length ? view.calls.map((c, i) => (
                <div key={i} style={{ padding: '12px 15px', marginBottom: 8, borderRadius: 11, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>
                    <b style={{ color: '#34d399' }}>{c.by}</b> · <span className="mono">{c.at}</span>
                  </div>
                  <div style={{ fontSize: 13 }}>{c.note}</div>
                </div>
              )) : <EmptyState icon={<PhoneCall size={24} />} title="No support calls logged" sub="Record verification or assistance calls with this parent." />}
            </>
          )}
        </Modal>
      )}

      {callFor && (
        <Modal title={`Support Call Log · ${callFor.name}`} onClose={() => { setCallFor(null); setNote(''); }} width={460}
          footer={<><button className="btn-glass" onClick={() => { setCallFor(null); setNote(''); }}>Cancel</button><button className="btn-primary" disabled={!note.trim()} onClick={saveCall}>Save Call Log</button></>}>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 14 }}>
            Parent Mobile: <b className="mono" style={{ color: '#f1faf6' }}>{callFor.mobile}</b>
          </p>
          <Field label="Support Call Summary">
            <textarea className="form-input" rows={4} value={note} onChange={e => setNote(e.target.value)} placeholder="Enter verification notes or ticket resolution details…" />
          </Field>
        </Modal>
      )}
      {toast}
    </div>
  );
}
