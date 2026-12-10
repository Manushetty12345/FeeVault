import { useEffect, useState } from 'react';
import {
  FileWarning, ShieldAlert, FolderOpen, Clock, CheckCircle2,
  XCircle, Upload, FileText, Lock, Landmark,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, KpiCard, SuperOnly, Tabs, Modal, Field, Avatar, EmptyState, useToast, inr } from '../components/ui/Kit';
import { adminApi } from '../api/adminApi';

const PIPE = ['Request Raised', 'TC / Letter Uploaded', 'Admin Team Verified', 'Super Admin Approved', 'Credited to Parent A/c'];
const stageIdx = (c) => {
  if (c.stage === 'REFUNDED') return 4;
  if (c.stage === 'SUPER_APPROVAL') return 3;
  if (c.stage === 'ADMIN_VERIFY') return 2;
  if (c.tcUploaded) return 1;
  return 0;
};
const FILTERS = [
  { key: 'ALL', label: 'All Cases' },
  { key: 'ADMIN_VERIFY', label: 'Admin Team Verify' },
  { key: 'SUPER_APPROVAL', label: 'Super Admin Approval' },
  { key: 'REFUNDED', label: 'Credited to Parent' },
  { key: 'REJECTED', label: 'Rejected (No TC)' },
];

export default function Discontinue() {
  const { user, isSuper } = useAuth();
  const [cases, setCases] = useState([]);
  const [tab, setTab] = useState('ALL');
  const [toast, setToast] = useToast();
  const [rejectFor, setRejectFor] = useState(null);
  const [reason, setReason] = useState('');
  const [approveFor, setApproveFor] = useState(null);

  const load = async () => {
    try {
      const res = await adminApi.getDiscontinue();
      setCases(res.cases || []);
    } catch (err) {
      setToast(err.message || 'Failed to load discontinue cases');
    }
  };

  useEffect(() => { load(); }, [user?.role]);

  const replaceCase = (updated) => setCases(l => l.map(c => (c.id === updated.id ? updated : c)));

  const upload = async (c, file) => {
    if (!file) return;
    try {
      const res = await adminApi.uploadDiscontinueTc(c.id, file.name);
      replaceCase(res.item);
      setToast('TC / Discontinue Letter attached — queued for Admin Team verification');
    } catch (err) { setToast(err.message); }
  };

  const verify = async (c) => {
    try {
      const res = await adminApi.verifyDiscontinueTc(c.id);
      replaceCase(res.item);
      setToast('TC verified by Admin Team — escalated to Super Admin');
    } catch (err) { setToast(err.message); }
  };

  const reject = async () => {
    if (!reason.trim()) { setToast('Please specify rejection reason'); return; }
    try {
      const res = await adminApi.rejectDiscontinueCase(rejectFor.id, reason.trim());
      replaceCase(res.item);
      setRejectFor(null); setReason('');
      setToast('Request rejected & logged in audit trail');
    } catch (err) { setToast(err.message); }
  };

  const approve = async () => {
    try {
      const res = await adminApi.approveDiscontinueRefund(approveFor.id);
      replaceCase(res.item);
      setToast(`Credited to ${approveFor.parent}'s bound main bank account`);
      setApproveFor(null);
    } catch (err) { setToast(err.message); }
  };

  const count = (k) => (k === 'ALL' ? cases.length : cases.filter(c => c.stage === k).length);
  const shown = cases.filter(c => tab === 'ALL' || c.stage === tab);
  const pendingAmt = cases.filter(c => c.stage === 'SUPER_APPROVAL').reduce((s, c) => s + (c.amount || 0), 0);
  const refundedAmt = cases.filter(c => c.stage === 'REFUNDED').reduce((s, c) => s + (c.amount || 0), 0);

  const badge = (c) => ({
    REFUNDED: ['badge-emerald', '● Credited to Parent Main A/c'],
    REJECTED: ['badge-danger', '● Rejected'],
    SUPER_APPROVAL: ['badge-info', '● Awaiting Super Admin Credit'],
    ADMIN_VERIFY: ['badge-warning', '● Pending Admin Team TC Check'],
  }[c.stage] || ['badge-dim', 'Raised']);

  return (
    <div>
      <PageHeader
        icon={<FileWarning size={21} />}
        title="Withdrawal & Discontinue Governance"
        subtitle="Zero-withdrawal architecture — funds exit only at Academic Year Start or verified School Discontinuation"
      />

      <div style={{
        padding: '16px 22px', borderRadius: 16, marginBottom: 22,
        background: 'linear-gradient(135deg, rgba(244,63,94,0.14) 0%, rgba(245,158,11,0.08) 100%)',
        border: '1px solid rgba(244,63,94,0.4)',
        display: 'flex', gap: 15, alignItems: 'center',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12, flexShrink: 0,
          display: 'grid', placeItems: 'center',
          background: 'rgba(244,63,94,0.18)', border: '1px solid rgba(244,63,94,0.4)', color: '#fb7185',
        }}>
          <ShieldAlert size={22} />
        </div>
        <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>
          <b style={{ color: '#fb7185', letterSpacing: 0.4 }}>NO WITHDRAWAL DASHBOARD — STRICT 2-CASE POLICY:</b>{' '}
          Escrow funds can <b>never</b> be casually withdrawn. Release occurs strictly at <b>(1) Academic Year Start → Direct School Account</b> OR <b>(2) Verified Student Discontinue (with TC / Discontinue Letter) → Same Parent Main Bank Account (No Cash)</b>.
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 22 }}>
        <KpiCard label="Total Discontinue Cases" value={cases.length} sub="Tracked in Neon PostgreSQL" icon={<FolderOpen size={17} />} />
        <KpiCard label="Awaiting Super Admin" value={count('SUPER_APPROVAL')} sub={isSuper ? inr(pendingAmt) : 'Amount masked'} icon={<Clock size={17} />} color="#38bdf8" />
        <KpiCard label="Credited to Parent A/c" value={count('REFUNDED')} sub={isSuper ? inr(refundedAmt) : 'Amount masked'} icon={<CheckCircle2 size={17} />} color="#10b981" />
        <KpiCard label="Rejected Requests" value={count('REJECTED')} sub="Missing TC / non-discontinue" icon={<XCircle size={17} />} color="#f43f5e" />
      </div>

      <Tabs active={tab} onChange={setTab} tabs={FILTERS.map(f => ({ ...f, count: count(f.key) }))} />

      <div>
        {shown.length === 0 && <div className="panel"><EmptyState title="No cases in this stage" sub="Select another filter tab above." /></div>}
        {shown.map(c => {
          const idx = stageIdx(c);
          const rejected = c.stage === 'REJECTED';
          const [bc, bl] = badge(c);
          return (
            <div className="panel" key={c.id} style={{ marginBottom: 20 }}>
              <div className="panel-head" style={{ flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <Avatar name={c.parent} color={rejected ? '#f43f5e' : '#10b981'} />
                  <div>
                    <h2>{c.parent} <span className="badge badge-dim mono">{c.id}</span></h2>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      Student: <b style={{ color: '#e2f1ff' }}>{c.kid}</b> · School <span className="mono" style={{ color: '#34d399' }}>{c.school}</span> · Raised {c.raised}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: 19, fontWeight: 900, marginBottom: 4 }}>
                    <SuperOnly label="Amount Masked">{inr(c.amount)}</SuperOnly>
                  </div>
                  <span className={`badge ${bc}`}>{bl}</span>
                </div>
              </div>

              <div className="panel-body">
                <div className="step-rail">
                  {PIPE.map((p, i) => (
                    <div key={p} style={{ display: 'contents' }}>
                      <div
                        className={`step-dot ${!rejected && i <= idx && !(i === idx && i < 4 && c.stage !== 'REFUNDED') ? 'done' : !rejected && i === idx ? 'now' : ''}`}
                        style={rejected && i === idx ? { borderColor: '#f43f5e', color: '#fb7185', background: 'rgba(244,63,94,0.12)' } : undefined}
                      >
                        {rejected && i === idx ? '✕' : i < idx || c.stage === 'REFUNDED' ? '✓' : i + 1}
                      </div>
                      {i < PIPE.length - 1 && <div className={`step-line ${!rejected && i < idx ? 'done' : ''}`} />}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 6, marginTop: 8, fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
                  {PIPE.map(p => <div key={p}>{p}</div>)}
                </div>

                <div className="grid-2" style={{ marginTop: 22 }}>
                  <div>
                    <div className="info-l">Discontinuation Reason</div>
                    <div style={{ fontSize: 13.5, marginBottom: 14 }}>{c.reason}</div>

                    <div className="info-l">Transfer Certificate (TC) / Discontinue Letter</div>
                    <div style={{ marginBottom: 14 }}>
                      {c.tc ? (
                        <span className="badge badge-info" style={{ padding: '5px 12px' }}><FileText size={13} /> {c.tc}</span>
                      ) : (
                        <span className="badge badge-danger">Missing TC / Letter</span>
                      )}
                    </div>

                    <div className="info-l">Locked Refund Destination (No Cash Allowed)</div>
                    <div style={{
                      fontSize: 12.5, padding: '9px 13px', borderRadius: 10,
                      background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(52,211,153,0.22)',
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                    }}>
                      <Landmark size={14} color="#34d399" />
                      <span>{c.refundTo}</span>
                    </div>

                    <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap', alignItems: 'center' }}>
                      {!c.tcUploaded && c.stage !== 'REJECTED' && c.stage !== 'REFUNDED' && (
                        <label className="btn-glass btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={13} /> Upload TC / Discontinue Letter
                          <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: 'none' }} onChange={e => upload(c, e.target.files[0])} />
                        </label>
                      )}
                      {c.stage === 'ADMIN_VERIFY' && (
                        <>
                          <button className="btn-primary btn-sm" onClick={() => verify(c)}>
                            <CheckCircle2 size={13} /> Verify TC (Admin Team)
                          </button>
                          <button className="btn-danger btn-sm" onClick={() => { setRejectFor(c); setReason(''); }}>
                            <XCircle size={13} /> Reject Case
                          </button>
                        </>
                      )}
                      {c.stage === 'SUPER_APPROVAL' && (
                        isSuper ? (
                          <button className="btn-primary btn-sm" onClick={() => setApproveFor(c)}>
                            <CheckCircle2 size={13} /> Approve &amp; Credit Same Parent Main Account
                          </button>
                        ) : (
                          <span className="locked-chip"><Lock size={12} /> Final Credit Approval: Super Admin Only</span>
                        )
                      )}
                    </div>
                  </div>

                  <div style={{ padding: 16, borderRadius: 13, background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="info-l" style={{ marginBottom: 12 }}>Case Audit Log (Who Did What)</div>
                    <div style={{ borderLeft: '2px solid rgba(52,211,153,0.35)', marginLeft: 6, paddingLeft: 16 }}>
                      {c.history.map((h, i) => (
                        <div key={i} style={{ position: 'relative', marginBottom: 12 }}>
                          <span style={{ position: 'absolute', left: -22, top: 4, width: 10, height: 10, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                          <div style={{ fontSize: 12.5, fontWeight: 700 }}>{h.what}</div>
                          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{h.by} · <span className="mono">{h.at}</span></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {rejectFor && (
        <Modal
          title={`Reject Discontinue Request · ${rejectFor.id}`}
          onClose={() => setRejectFor(null)}
          footer={
            <>
              <button className="btn-glass" onClick={() => setRejectFor(null)}>Cancel</button>
              <button className="btn-danger" onClick={reject}>Confirm Rejection</button>
            </>
          }
        >
          <Field label="Audit Reason for Rejection">
            <textarea className="form-input" rows={4} value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. TC could not be authenticated with school principal office…" />
          </Field>
        </Modal>
      )}

      {approveFor && (
        <Modal
          title="Super Admin Credit Authorization"
          onClose={() => setApproveFor(null)}
          footer={
            <>
              <button className="btn-glass" onClick={() => setApproveFor(null)}>Cancel</button>
              <button className="btn-primary" onClick={approve}>Approve &amp; Credit Parent Bank Account</button>
            </>
          }
        >
          <div style={{ textAlign: 'center', padding: 18, borderRadius: 14, background: 'rgba(16,185,129,0.09)', border: '1px solid rgba(52,211,153,0.35)', marginBottom: 16 }}>
            <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 800, letterSpacing: 1 }}>REFUND AMOUNT TO PARENT MAIN ACCOUNT</div>
            <div className="mono" style={{ fontSize: 30, fontWeight: 900, color: '#34d399', marginTop: 4 }}>{inr(approveFor.amount)}</div>
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.85 }}>
            <div>Parent: <b>{approveFor.parent}</b> · Student: <b>{approveFor.kid}</b></div>
            <div>Verified Document: <b className="mono" style={{ color: '#38bdf8' }}>{approveFor.tc}</b></div>
            <div>Destination (Immutable): <b style={{ color: '#34d399' }}>{approveFor.refundTo}</b></div>
          </div>
        </Modal>
      )}
      {toast}
    </div>
  );
}
