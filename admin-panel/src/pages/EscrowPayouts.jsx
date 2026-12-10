import { useEffect, useState } from 'react';
import {
  Landmark, Send, Clock, CheckCircle2, Mail, ShieldCheck,
  ArrowRight, Lock, Sparkles,
} from 'lucide-react';
import { useAuth, maskAcct, maskIfsc } from '../context/AuthContext';
import { PageHeader, KpiCard, SuperOnly, Tabs, Modal, InfoGrid, useToast, inr, inrCompact } from '../components/ui/Kit';
import { adminApi } from '../api/adminApi';

const AUTOMATION = [
  'DLT SMS receipt dispatched to all parents',
  'Parent App push notification delivered',
  'Official Paid Fee Receipt PDF generated',
  'Double-entry Escrow Ledger updated',
];

export default function EscrowPayouts() {
  const { isSuper, user } = useAuth();
  const [tab, setTab] = useState('disbursal');
  const [items, setItems] = useState([]);
  const [vaultSummary, setVaultSummary] = useState({ escrowTotal: null, disbursedTotal: null, pendingRelease: null, releasedCycle: null });
  const [mailModal, setMailModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useToast();

  const load = async () => {
    try {
      const res = await adminApi.getDisbursals();
      setItems(res.items || []);
      if (res.vaultSummary) setVaultSummary(res.vaultSummary);
    } catch (err) {
      setToast(err.message || 'Failed to load escrow batches');
    }
  };

  useEffect(() => { load(); }, [user?.role]);

  const dispatchRosterMail = async () => {
    try {
      await adminApi.sendDisbursalMail(mailModal.id);
      setToast(`Academic Year Student Roster emailed to ${mailModal.school}`);
      setMailModal(null);
      load();
    } catch (err) { setToast(err.message); }
  };

  const markConfirmed = async (d) => {
    try {
      await adminApi.confirmSchoolDisbursal(d.id);
      setToast(`${d.school} confirmation & 100% parent approval recorded`);
      load();
    } catch (err) { setToast(err.message); }
  };

  const release = async () => {
    try {
      const res = await adminApi.releaseEscrowBatch(confirm.id);
      setConfirm(null);
      setToast(`Direct Escrow → School payout released · UTR ${res.utr}`);
      load();
    } catch (err) { setToast(err.message); }
  };

  const maxAmt = Math.max(...items.map(d => d.amount || 1), 1);

  const steps = (d) => {
    const parentDone = d.parentApproved >= d.parentTotal;
    const s1 = d.schoolConfirm !== 'NOT_SENT';
    const s2 = d.schoolConfirm === 'CONFIRMED';
    const s4 = d.stage === 'RELEASED';
    return [
      { n: 1, t: 'Auto Roster Mail to School', sub: s1 ? `Dispatched · ${d.mailSent}` : 'Ready to dispatch', done: s1 },
      { n: 2, t: 'School Confirmation Status', sub: s2 ? 'Verified by Principal' : s1 ? 'Awaiting school reply' : 'Pending mail', done: s2 },
      { n: 3, t: 'Parent Approval Status', sub: `${d.parentApproved} / ${d.parentTotal} Approved`, done: parentDone },
      { n: 4, t: 'Direct Escrow → School A/c', sub: s4 ? `Settled · ${d.utr}` : 'Super Admin Release', done: s4 },
    ];
  };

  const Stepper = ({ d }) => {
    const st = steps(d);
    const firstPending = st.findIndex(s => !s.done);
    return (
      <div>
        <div className="step-rail">
          {st.map((s, i) => (
            <div key={s.n} style={{ display: 'contents' }}>
              <div className={`step-dot ${s.done ? 'done' : i === firstPending ? 'now' : ''}`}>{s.done ? '✓' : s.n}</div>
              {i < st.length - 1 && <div className={`step-line ${s.done ? 'done' : ''}`} />}
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginTop: 10 }}>
          {st.map(s => (
            <div key={s.n}>
              <div style={{ fontSize: 12, fontWeight: 800 }}>{s.t}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{s.sub}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const stageBadge = (s) => ({
    RELEASED: ['badge-emerald', '● Settled to School'],
    READY: ['badge-info', '● Ready for Super Admin Release'],
    AWAITING_SCHOOL: ['badge-warning', '● Awaiting School Confirmation'],
    NOT_STARTED: ['badge-dim', '● Academic Start Pending'],
  }[s] || ['badge-dim', s]);

  const comp = vaultSummary.composition || [];

  return (
    <div>
      <PageHeader
        icon={<Landmark size={21} />}
        title="Escrow & Fee Payment Control"
        subtitle="ICICI Escrow Vault monitoring, Academic-Year Student Roster auto-mail & Direct School Bank Settlement"
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'disbursal', label: 'Academic Year Fee Payment Control', icon: <Send size={14} />, count: items.length },
          { key: 'vault', label: 'ICICI Escrow Vault Monitor', icon: <Landmark size={14} /> },
        ]}
      />

      {tab === 'vault' && (
        <>
          <div className="grid-4" style={{ marginBottom: 22 }}>
            <KpiCard label="ICICI Escrow Vault Total" value={inrCompact(vaultSummary.escrowTotal)} sub="Pooled ICICI Escrow A/c" icon={<Landmark size={17} />} locked={!isSuper} />
            <KpiCard label="Total Disbursed to Schools" value={inrCompact(vaultSummary.disbursedTotal)} sub="Direct NEFT / RTGS via IFSC" icon={<Send size={17} />} color="#38bdf8" locked={!isSuper} />
            <KpiCard label="Queued for School Release" value={inrCompact(vaultSummary.pendingRelease)} sub={`${items.filter(d => d.stage !== 'RELEASED').length} school batches`} icon={<Clock size={17} />} color="#f59e0b" locked={!isSuper} />
            <KpiCard label="Settled This Academic Cycle" value={inrCompact(vaultSummary.releasedCycle)} sub={`${items.filter(d => d.stage === 'RELEASED').length} school batch`} icon={<CheckCircle2 size={17} />} color="#a78bfa" locked={!isSuper} />
          </div>

          <div className="grid-2">
            <div className="panel">
              <div className="panel-head">
                <h2><ShieldCheck size={17} color="#34d399" /> ICICI Escrow Pool Allocation</h2>
                <span className="badge badge-emerald">Zero Cash Leakage</span>
              </div>
              <div className="panel-body">
                {comp.map(c => (
                  <div key={c.label} style={{ marginBottom: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 7 }}>
                      <b>{c.label}</b>
                      <span className="mono">{isSuper && c.amount !== null ? `${c.pct}% · ${inrCompact(c.amount)}` : '🔒 Super Admin'}</span>
                    </div>
                    <div className="progress"><i style={{ width: isSuper ? `${c.pct}%` : '15%', background: c.color }} /></div>
                  </div>
                ))}
                {!isSuper && <SuperOnly label="ICICI Escrow amounts visible to Super Admin only" inline={false} />}
              </div>
            </div>

            <div className="panel">
              <div className="panel-head"><h2>School-Wise Escrow Allocation</h2></div>
              <div className="panel-body">
                {items.map(d => (
                  <div key={d.id} style={{ marginBottom: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                      <span><b>{d.school}</b> <span className="mono" style={{ color: '#34d399', fontSize: 11.5, marginLeft: 6 }}>{d.code}</span></span>
                      <span className="mono" style={{ fontWeight: 800 }}><SuperOnly label="Masked">{inrCompact(d.amount)}</SuperOnly></span>
                    </div>
                    <div className="progress"><i style={{ width: isSuper ? `${((d.amount || 0) / maxAmt) * 100}%` : '25%', background: d.stage === 'RELEASED' ? '#a78bfa' : undefined }} /></div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 4 }}>{d.students} students · {d.stage === 'RELEASED' ? `Settled (${d.utr})` : 'Locked in ICICI Escrow'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'disbursal' && items.map(d => {
        const parentDone = d.parentApproved >= d.parentTotal;
        const canRelease = d.schoolConfirm === 'CONFIRMED' && parentDone && d.stage !== 'RELEASED';
        const [bc, bl] = stageBadge(d.stage);
        const bi = d.bankInfo;

        return (
          <div className="panel" key={d.id} style={{ marginBottom: 20 }}>
            <div className="panel-head" style={{ flexWrap: 'wrap' }}>
              <div>
                <h2>
                  {d.school}
                  <span className="badge badge-emerald mono" style={{ marginLeft: 6 }}>{d.code}</span>
                </h2>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                  Batch <span className="mono">{d.id}</span> · {d.students} Students · Settlement Bank:{' '}
                  <span className="mono" style={{ color: isSuper ? '#e2f1ff' : '#fbbf24' }}>
                    {bi ? `${bi.bank} ${maskAcct(bi.account, isSuper)}` : 'Verified School Bank'}
                  </span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="mono" style={{ fontSize: 21, fontWeight: 900, marginBottom: 4 }}>
                  <SuperOnly label="Batch Amount Masked">{inr(d.amount)}</SuperOnly>
                </div>
                <span className={`badge ${bc}`}>{bl}</span>
              </div>
            </div>

            <div className="panel-body">
              <Stepper d={d} />

              <div style={{ margin: '18px 0 6px', fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
                <b>Parent Approval Progress</b>
                <span className="mono">{d.parentApproved} / {d.parentTotal} Parents ({Math.round((d.parentApproved / Math.max(d.parentTotal, 1)) * 100)}%)</span>
              </div>
              <div className="progress"><i style={{ width: `${(d.parentApproved / Math.max(d.parentTotal, 1)) * 100}%` }} /></div>

              <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap', alignItems: 'center' }}>
                <button className="btn-glass btn-sm" onClick={() => setMailModal(d)}>
                  <Mail size={14} /> {d.schoolConfirm === 'NOT_SENT' ? 'Preview & Send Auto Mail with Student List' : 'View Sent Student List Mail'}
                </button>

                {d.schoolConfirm === 'PENDING' && (
                  <button className="btn-glass btn-sm" onClick={() => markConfirmed(d)}>
                    <CheckCircle2 size={14} /> Record School Confirmation
                  </button>
                )}

                {d.stage !== 'RELEASED' && (
                  isSuper ? (
                    <button
                      className="btn-primary btn-sm"
                      disabled={!canRelease}
                      title={canRelease ? '' : 'Requires School Confirmation + 100% Parent Approval'}
                      onClick={() => setConfirm(d)}
                    >
                      <Send size={13} /> Release Escrow → Direct School Account
                    </button>
                  ) : (
                    <span className="locked-chip"><Lock size={12} /> Payment Release: Super Admin Only</span>
                  )
                )}
              </div>

              {d.stage === 'RELEASED' && (
                <div style={{ marginTop: 18, padding: 16, borderRadius: 13, background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(52,211,153,0.3)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                    <b style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 7, color: '#34d399' }}>
                      <Sparkles size={15} /> Post-Settlement Automated Triggers Completed
                    </b>
                    <span className="mono" style={{ fontSize: 12, color: '#34d399', fontWeight: 700 }}>UTR {d.utr} · {d.releasedAt}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                    {AUTOMATION.map(a => (
                      <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                        <span className="step-dot done" style={{ width: 20, height: 20, fontSize: 10 }}>✓</span>
                        <span>{a}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {mailModal && (
        <Modal
          title={`Academic Year Auto-Mail · ${mailModal.school}`}
          onClose={() => setMailModal(null)}
          width={720}
          footer={
            <>
              <button className="btn-glass" onClick={() => setMailModal(null)}>Close</button>
              {mailModal.schoolConfirm === 'NOT_SENT' && (
                <button className="btn-primary" onClick={dispatchRosterMail}>
                  <Mail size={15} /> Dispatch Official Student List Email
                </button>
              )}
            </>
          }
        >
          <div style={{ padding: '12px 15px', borderRadius: 11, background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.28)', marginBottom: 16, fontSize: 12.5 }}>
            <div><b>Recipient:</b> <span className="mono">{mailModal.bankInfo?.contact || 'principal@school.edu.in'}</span> · School Code <span className="mono" style={{ color: '#34d399' }}>{mailModal.code}</span></div>
            <div style={{ color: 'var(--muted)', marginTop: 3 }}>Can be dispatched by Admin Team or Super Admin at Academic Year Start for school fee confirmation.</div>
          </div>

          <div className="table-wrap" style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }}>
            <table>
              <thead>
                <tr>
                  <th>Kid Name</th>
                  <th>Parent Name</th>
                  <th>Class</th>
                  <th>Fee Amount</th>
                  <th>Parent Approval</th>
                </tr>
              </thead>
              <tbody>
                {(mailModal.roster || []).map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 700 }}>{r.kid}</td>
                    <td>{r.parent}</td>
                    <td>{r.cls}</td>
                    <td className="mono">{isSuper && r.fee !== null ? inr(r.fee) : '🔒 Masked'}</td>
                    <td>
                      <span className={`badge ${r.approved ? 'badge-emerald' : 'badge-warning'}`}>
                        {r.approved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}

      {confirm && (
        <Modal
          title="Authorize Direct Escrow → School Settlement"
          onClose={() => setConfirm(null)}
          footer={
            <>
              <button className="btn-glass" onClick={() => setConfirm(null)}>Cancel</button>
              <button className="btn-primary" onClick={release}>
                Authorize Direct Transfer <ArrowRight size={15} />
              </button>
            </>
          }
        >
          <div style={{ textAlign: 'center', padding: 18, borderRadius: 14, background: 'rgba(16,185,129,0.09)', border: '1px solid rgba(52,211,153,0.35)', marginBottom: 18 }}>
            <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 800, letterSpacing: 1 }}>ICICI ESCROW → DIRECT SCHOOL BANK ACCOUNT</div>
            <div className="mono" style={{ fontSize: 30, fontWeight: 900, color: '#34d399', marginTop: 4 }}>{inr(confirm.amount)}</div>
          </div>
          <InfoGrid items={[
            { l: 'Beneficiary School', v: confirm.school },
            { l: 'Unique Code', v: confirm.code, mono: true },
            { l: 'Trust / Account Holder', v: confirm.bankInfo?.holder || 'Verified Trust' },
            { l: 'Destination Bank', v: confirm.bankInfo?.bank || 'ICICI Bank' },
            { l: 'Account Number', v: maskAcct(confirm.bankInfo?.account, isSuper), mono: true },
            { l: 'IFSC Code', v: maskIfsc(confirm.bankInfo?.ifsc, isSuper), mono: true },
          ]} />
          <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 16, lineHeight: 1.55 }}>
            Upon authorization, funds move directly from ICICI Escrow to the school’s verified account above, automatically logging DLT SMS, App Notification, Paid Receipt PDF, and immutable Ledger entries in Neon PostgreSQL.
          </p>
        </Modal>
      )}
      {toast}
    </div>
  );
}
