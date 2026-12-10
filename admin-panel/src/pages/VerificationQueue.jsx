import { useEffect, useState } from 'react';
import {
  ClipboardCheck, Sparkles, Clock, CheckCircle2, Building2,
  MapPin, User, GraduationCap, Calendar, Check,
} from 'lucide-react';
import { useAuth, maskAcct, maskIfsc } from '../context/AuthContext';
import { PageHeader, KpiCard, SuperOnly, Tabs, Modal, Field, InfoGrid, EmptyState, useToast } from '../components/ui/Kit';
import { adminApi } from '../api/adminApi';

const STAGES = [
  { key: 'NEW', label: 'New Requests', Icon: Sparkles, color: '#38bdf8' },
  { key: 'IN_PROGRESS', label: 'Call Verification', Icon: Clock, color: '#f59e0b' },
  { key: 'READY', label: 'Ready to Enroll', Icon: CheckCircle2, color: '#10b981' },
  { key: 'ENROLLED', label: 'Code Enrolled', Icon: Building2, color: '#a78bfa' },
];

const genCode = (city, idx = 1) => {
  const c = (city || 'BLR').split(',')[0].replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase().padEnd(3, 'X');
  return `SCH-${c}-${String(idx + 7).padStart(3, '0')}`;
};

const today = () => new Date().toISOString().slice(0, 10);

export default function VerificationQueue() {
  const { isSuper, user } = useAuth();
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState('ALL');
  const [toast, setToast] = useToast();
  const [detailsFor, setDetailsFor] = useState(null);
  const [form, setForm] = useState({});
  const [enrolFor, setEnrolFor] = useState(null);
  const [customCode, setCustomCode] = useState('');

  const load = async () => {
    try {
      const res = await adminApi.getVerificationQueue();
      setItems(res.items || []);
    } catch (err) {
      setToast(err.message || 'Failed to load verification queue');
    }
  };

  useEffect(() => { load(); }, [user?.role]);

  const replaceItem = (updated) => setItems(list => list.map(r => (r.id === updated.id ? updated : r)));

  const toggle = async (r, key, label) => {
    if (r.stage === 'ENROLLED') return;
    try {
      const res = await adminApi.updateVerificationItem(r.id, { [key]: !r[key] });
      replaceItem(res.item);
      setToast(res.item.stage === 'READY' ? `${r.school} verified — ready for Unique Code!` : `${label} updated in Neon DB`);
    } catch (err) { setToast(err.message); }
  };

  const openDetails = (r) => {
    setForm({
      contact: r.contact || '',
      bank: r.bank || 'ICICI Bank',
      account: r.account.startsWith('XXXX') ? '' : (r.account || ''),
      ifsc: r.ifsc.includes('•') ? '' : (r.ifsc || ''),
      principal: r.principal || '',
    });
    setDetailsFor(r);
  };

  const saveDetails = async () => {
    if (!form.contact || !form.bank || !form.account || !form.ifsc || !form.principal) {
      setToast('Please fill all school & bank fields');
      return;
    }
    try {
      const res = await adminApi.updateVerificationItem(detailsFor.id, {
        ...form,
        details: true,
        note: 'School contact, principal & bank mandate collected.',
      });
      replaceItem(res.item);
      setToast('School & bank details saved to Neon DB');
      setDetailsFor(null);
    } catch (err) { setToast(err.message); }
  };

  const openEnroll = (r) => {
    setCustomCode(genCode(r.city, items.length));
    setEnrolFor(r);
  };

  const enrol = async () => {
    try {
      const res = await adminApi.enrollVerifiedSchool(enrolFor.id, customCode);
      replaceItem(res.item);
      setToast(`Enrolled in master schools table as ${res.code} · Auto-fetch ON`);
      setEnrolFor(null);
    } catch (err) { setToast(err.message); }
  };

  const flipAutoFetch = async (r) => {
    try {
      const res = await adminApi.toggleAutoFetch(r.id);
      replaceItem(res.item);
      setToast(`Auto-fetch ${res.item.autoFetch ? 'ENABLED' : 'DISABLED'} for ${r.code}`);
    } catch (err) { setToast(err.message); }
  };

  const counts = Object.fromEntries(STAGES.map(s => [s.key, items.filter(r => r.stage === s.key).length]));
  const shown = tab === 'ALL' ? STAGES : STAGES.filter(s => s.key === tab);

  const CheckRow = ({ r, k, label, sub, onClick }) => {
    const done = r[k];
    const locked = r.stage === 'ENROLLED';
    return (
      <button
        onClick={onClick}
        disabled={locked}
        style={{
          display: 'flex', alignItems: 'center', gap: 10, width: '100%', textAlign: 'left',
          padding: '9px 11px', marginBottom: 7, borderRadius: 10,
          cursor: locked ? 'default' : 'pointer', transition: 'all 0.16s ease',
          color: 'inherit', fontFamily: 'inherit',
          background: done ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.025)',
          border: `1px solid ${done ? 'rgba(52,211,153,0.38)' : 'rgba(255,255,255,0.08)'}`,
        }}
      >
        <span style={{
          width: 20, height: 20, borderRadius: 6, display: 'grid', placeItems: 'center',
          background: done ? '#10b981' : 'transparent',
          border: `2px solid ${done ? '#10b981' : 'var(--dim)'}`, color: '#fff', flexShrink: 0,
        }}>
          {done && <Check size={12} strokeWidth={3} />}
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: 12.5, fontWeight: 700 }}>{label}</span>
          <span style={{ display: 'block', fontSize: 11, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub}</span>
        </span>
        <span className={`badge ${done ? 'badge-emerald' : 'badge-warning'}`}>{done ? 'Done' : 'Pending'}</span>
      </button>
    );
  };

  const Card = ({ r }) => {
    const done = [r.parentCall, r.schoolCall, r.details].filter(Boolean).length;
    return (
      <div className="panel" style={{ marginBottom: 14 }}>
        <div className="panel-body" style={{ padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14.5, letterSpacing: -0.3 }}>{r.school}</div>
              <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 3, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={12} color="#34d399" /> {r.city}
              </div>
            </div>
            <span className="badge badge-dim mono">{r.id}</span>
          </div>

          <div style={{ margin: '12px 0', padding: '10px 12px', borderRadius: 11, background: 'rgba(0,0,0,0.26)', border: '1px solid rgba(255,255,255,0.05)', fontSize: 12, lineHeight: 1.75 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><User size={12} color="#38bdf8" /> <b>{r.requestedBy}</b> · <span className="mono" style={{ fontSize: 11.5 }}>{r.parentMobile}</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><GraduationCap size={12} color="#a78bfa" /> Student: <b>{r.studentName}</b></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted)' }}><Calendar size={12} /> Requested: {r.requestedAt}</div>
          </div>

          <div className="progress" style={{ marginBottom: 10 }}><i style={{ width: `${(done / 3) * 100}%` }} /></div>

          <CheckRow r={r} k="parentCall" label="1. Parent Call Done" sub="Admin Team verifies request with parent" onClick={() => toggle(r, 'parentCall', 'Parent Call')} />
          <CheckRow r={r} k="schoolCall" label={r.schoolCall ? '2. School Call Done' : '2. School Call Pending'} sub={r.contact ? `Office: ${r.contact}` : 'Admin Team calls school management'} onClick={() => toggle(r, 'schoolCall', 'School Call')} />
          <CheckRow r={r} k="details" label={r.details ? '3. Details Collected' : '3. Details Collection Pending'} sub={r.details ? 'Bank & principal saved · click to edit' : 'Collect contact & school bank account'} onClick={() => r.stage !== 'ENROLLED' && openDetails(r)} />

          {r.details && (
            <div className="mono" style={{ fontSize: 11, color: isSuper ? '#34d399' : '#fbbf24', margin: '4px 0 8px', padding: '6px 9px', borderRadius: 8, background: 'rgba(0,0,0,0.25)' }}>
              {r.bank} · {maskAcct(r.account, isSuper)} · {maskIfsc(r.ifsc, isSuper)}
            </div>
          )}

          {r.stage === 'READY' && (
            <div style={{ marginTop: 10 }}>
              <SuperOnly label="Super Admin Creates Unique Code" inline={false}>
                <button className="btn-primary" style={{ width: '100%' }} onClick={() => openEnroll(r)}>
                  <Building2 size={15} /> Create UNIQUE CODE &amp; Enroll
                </button>
              </SuperOnly>
            </div>
          )}

          {r.stage === 'ENROLLED' && (
            <div style={{ marginTop: 8, padding: 12, borderRadius: 11, border: '1px solid rgba(167,139,250,0.35)', background: 'rgba(167,139,250,0.09)' }}>
              <div style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 800, letterSpacing: 0.6 }}>ASSIGNED UNIQUE SCHOOL CODE</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 900, color: '#c4b5fd', marginTop: 2 }}>{r.code}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 700 }}>Auto-fetch for Future Parents</span>
                <SuperOnly label="Super Admin">
                  <button
                    onClick={() => flipAutoFetch(r)}
                    style={{ width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', position: 'relative', background: r.autoFetch ? '#10b981' : 'var(--dim)' }}
                  >
                    <span style={{ position: 'absolute', top: 3, left: r.autoFetch ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.18s ease' }} />
                  </button>
                </SuperOnly>
              </div>
              <div style={{ fontSize: 11, color: r.autoFetch ? '#34d399' : 'var(--muted)', marginTop: 6 }}>
                {r.autoFetch ? '● Live in Parent App school search' : '○ Hidden from auto-fetch'}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        icon={<ClipboardCheck size={21} />}
        title="School Verification Queue"
        subtitle="Live Parent App school requests → Admin Team phone verification → Super Admin UNIQUE CODE & bank onboarding"
      />

      <div className="grid-4" style={{ marginBottom: 22 }}>
        {STAGES.map(s => {
          const Icon = s.Icon;
          return <KpiCard key={s.key} label={s.label} value={counts[s.key]} sub="School requests" icon={<Icon size={17} />} color={s.color} />;
        })}
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'ALL', label: 'All Kanban Stages', count: items.length },
          ...STAGES.map(s => ({ key: s.key, label: s.label, count: counts[s.key] })),
        ]}
      />

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${shown.length}, minmax(260px, 1fr))`, gap: 18, alignItems: 'start', overflowX: 'auto' }}>
        {shown.map(s => {
          const col = items.filter(r => r.stage === s.key);
          const Icon = s.Icon;
          return (
            <div key={s.key}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 9, borderBottom: `2px solid ${s.color}` }}>
                <Icon size={15} color={s.color} />
                <b style={{ fontSize: 13 }}>{s.label}</b>
                <span className="badge-pill" style={{ marginLeft: 'auto' }}>{col.length}</span>
              </div>
              {col.length === 0 ? (
                <div className="panel"><EmptyState title="Stage Clear" sub="No school requests in this column." /></div>
              ) : col.map(r => <Card key={r.id} r={r} />)}
            </div>
          );
        })}
      </div>

      {detailsFor && (
        <Modal
          title={`Collect School & Bank Details · ${detailsFor.school}`}
          onClose={() => setDetailsFor(null)}
          footer={
            <>
              <button className="btn-glass" onClick={() => setDetailsFor(null)}>Cancel</button>
              <button className="btn-primary" onClick={saveDetails}>Save Details &amp; Mark Ready</button>
            </>
          }
        >
          <Field label="Official School Office Phone"><input className="form-input" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} placeholder="+91-80-..." /></Field>
          <Field label="Principal / Trustee Name"><input className="form-input" value={form.principal} onChange={e => setForm({ ...form, principal: e.target.value })} /></Field>
          <Field label="School Bank Name"><input className="form-input" value={form.bank} onChange={e => setForm({ ...form, bank: e.target.value })} placeholder="ICICI Bank / HDFC Bank" /></Field>
          <div className="grid-2">
            <Field label="School Account Number"><input className="form-input mono" value={form.account} onChange={e => setForm({ ...form, account: e.target.value })} /></Field>
            <Field label="IFSC Code"><input className="form-input mono" value={form.ifsc} onChange={e => setForm({ ...form, ifsc: e.target.value })} /></Field>
          </div>
        </Modal>
      )}

      {enrolFor && (
        <Modal
          title="Create UNIQUE CODE & Enroll School"
          onClose={() => setEnrolFor(null)}
          footer={
            <>
              <button className="btn-glass" onClick={() => setEnrolFor(null)}>Cancel</button>
              <button className="btn-primary" onClick={enrol}>Approve Code &amp; Enable Auto-Fetch</button>
            </>
          }
        >
          <div style={{ textAlign: 'center', padding: 18, borderRadius: 14, background: 'rgba(16,185,129,0.09)', border: '1px dashed rgba(52,211,153,0.5)', marginBottom: 16 }}>
            <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 800, letterSpacing: 1 }}>UNIQUE SCHOOL CODE (EDITABLE)</div>
            <input
              className="form-input mono"
              value={customCode}
              onChange={e => setCustomCode(e.target.value.toUpperCase())}
              style={{ textAlign: 'center', fontSize: 24, fontWeight: 900, color: '#34d399', letterSpacing: 2, marginTop: 8 }}
            />
          </div>
          <InfoGrid items={[
            { l: 'School Name', v: enrolFor.school },
            { l: 'City', v: enrolFor.city },
            { l: 'Principal', v: enrolFor.principal || '—' },
            { l: 'Office Phone', v: enrolFor.contact || '—', mono: true },
            { l: 'Bank Name', v: enrolFor.bank || '—' },
            { l: 'Account Number', v: maskAcct(enrolFor.account, isSuper), mono: true },
            { l: 'IFSC Code', v: maskIfsc(enrolFor.ifsc, isSuper), mono: true },
            { l: 'Enrollment Date', v: today(), mono: true },
          ]} />
        </Modal>
      )}
      {toast}
    </div>
  );
}
