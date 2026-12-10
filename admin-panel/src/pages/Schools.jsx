import { useEffect, useState } from 'react';
import {
  Building2, Search, Plus, CheckCircle2, Edit3, PhoneCall,
  Upload, FileText, Landmark, Lock, Power,
} from 'lucide-react';
import { PageHeader, Tabs, Modal, Field, InfoGrid, EmptyState, useToast } from '../components/ui/Kit';
import { useAuth, maskAcct, maskIfsc } from '../context/AuthContext';
import { adminApi } from '../api/adminApi';

const STATUS_BADGE = { ACTIVE: 'badge-emerald', VERIFIED: 'badge-info', PENDING: 'badge-warning', INACTIVE: 'badge-dim' };
const Chip = ({ s }) => <span className={`badge ${STATUS_BADGE[s] || 'badge-dim'}`}>● {s}</span>;
const Locked = ({ children }) => <span className="locked-chip" title="Super Admin only"><Lock size={12} /> {children}</span>;

const emptyForm = { name: '', code: '', city: '', state: '', address: '', principal: '', phone: '', contact: '', students: '', bank: '', holder: '', account: '', ifsc: '' };

export default function Schools() {
  const { isSuper, user } = useAuth();
  const [schools, setSchools] = useState([]);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [viewId, setViewId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [callFor, setCallFor] = useState(null);
  const [note, setNote] = useState('');
  const [toast, setToast] = useToast();

  const load = async () => {
    try {
      const res = await adminApi.getSchools();
      setSchools(res.schools || []);
    } catch (err) {
      setToast(err.message || 'Failed to load schools');
    }
  };

  useEffect(() => { load(); }, [user?.role]);

  const view = schools.find(s => s.id === viewId);
  const count = (st) => (st === 'ALL' ? schools.length : schools.filter(s => s.status === st).length);
  const tabs = ['ALL', 'VERIFIED', 'ACTIVE', 'PENDING', 'INACTIVE'].map(k => ({
    key: k,
    label: k === 'ALL' ? 'All Schools' : k[0] + k.slice(1).toLowerCase(),
    count: count(k),
  }));

  const list = schools.filter(s => (filter === 'ALL' || s.status === filter) &&
    `${s.name} ${s.code} ${s.city} ${s.principal}`.toLowerCase().includes(q.toLowerCase()));

  const replaceSchool = (updated) => setSchools(prev => prev.map(s => (s.id === updated.id ? updated : s)));

  const approve = async (s) => {
    try {
      const res = await adminApi.approveSchool(s.id);
      replaceSchool(res.school);
      setToast(`${s.code} approved & verified in Neon DB`);
    } catch (err) { setToast(err.message); }
  };

  const toggleActive = async (s) => {
    try {
      const res = await adminApi.toggleSchoolStatus(s.id);
      replaceSchool(res.school);
      setToast(`${s.name} status updated to ${res.school.status}`);
    } catch (err) { setToast(err.message); }
  };

  const saveCall = async () => {
    if (!note.trim()) return;
    try {
      const res = await adminApi.logSchoolCall(callFor.id, note.trim());
      replaceSchool(res.school);
      setToast(`Verification call saved for ${callFor.code}`);
      setCallFor(null); setNote('');
    } catch (err) { setToast(err.message); }
  };

  const saveEdit = async () => {
    try {
      const res = await adminApi.updateSchool(editing.id, editing);
      replaceSchool(res.school);
      setToast('School details saved to database');
      setEditing(null);
    } catch (err) { setToast(err.message); }
  };

  const addSchool = async () => {
    try {
      const res = await adminApi.createSchool(adding);
      setSchools(prev => [res.school, ...prev]);
      setToast(`${res.school.name} enrolled as ${res.school.code}`);
      setAdding(false);
    } catch (err) { setToast(err.message); }
  };

  const upload = async (s, files) => {
    const names = Array.from(files || []).map(f => f.name);
    if (!names.length) return;
    try {
      const res = await adminApi.uploadSchoolDocs(s.id, names);
      replaceSchool(res.school);
      setToast(`${names.length} verification document(s) saved`);
    } catch (err) { setToast(err.message); }
  };

  const set = (setter) => (k) => (e) => setter(p => ({ ...p, [k]: e.target.value }));
  const formFields = (val, setter) => {
    const on = set(setter);
    const inp = (label, k, extra = {}) => <Field key={k} label={label}><input className="form-input" value={val[k] ?? ''} onChange={on(k)} {...extra} /></Field>;
    return (
      <>
        {inp('School Full Name', 'name', { placeholder: 'e.g. St. Marys Residential School' })}
        <div className="grid-2" style={{ gap: 14 }}>{inp('Principal / Head', 'principal')}{inp('Enrolled Students Count', 'students', { type: 'number' })}</div>
        <div className="grid-2" style={{ gap: 14 }}>{inp('City', 'city')}{inp('State', 'state')}</div>
        {inp('Complete Street Address', 'address')}
        <div className="grid-2" style={{ gap: 14 }}>{inp('Office Phone', 'phone')}{inp('Official Email', 'contact')}</div>
        <div className="grid-2" style={{ gap: 14 }}>{inp('Bank Name', 'bank')}{inp('Account Holder Trust / Society', 'holder')}</div>
        {isSuper ? (
          <div className="grid-2" style={{ gap: 14 }}>{inp('Bank Account Number', 'account')}{inp('IFSC Code', 'ifsc')}</div>
        ) : (
          <div className="locked-chip block"><Lock size={13} /> Bank Account Number &amp; IFSC editable only by Super Admin</div>
        )}
      </>
    );
  };

  return (
    <div>
      <PageHeader
        title="All Schools Management"
        subtitle="Live Neon DB partner schools registry, UNIQUE CODE (SCH-KLR-001), bank accounts & verification docs"
        icon={<Building2 size={21} />}
      >
        {isSuper ? (
          <button className="btn-primary" onClick={() => setAdding({ ...emptyForm })}>
            <Plus size={16} /> Enroll New School
          </button>
        ) : (
          <Locked>Create Unique Code &amp; Enroll</Locked>
        )}
      </PageHeader>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, alignItems: 'flex-start' }}>
        <Tabs tabs={tabs} active={filter} onChange={setFilter} />
        <div className="search-bar" style={{ minWidth: 300 }}>
          <Search size={15} color="#6c8895" />
          <input placeholder="Search school name, SCH-KLR-001, city…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>School &amp; Contact</th>
                <th>Unique Code</th>
                <th>City &amp; State</th>
                <th>Bank Account {isSuper ? '(Full)' : '(Masked)'}</th>
                <th>Students</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map(s => (
                <tr key={s.id} style={{ cursor: 'pointer' }} onClick={() => setViewId(s.id)}>
                  <td>
                    <div style={{ fontWeight: 800, fontSize: 13.5 }}>{s.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{s.principal} · {s.phone}</div>
                  </td>
                  <td><span className="badge badge-emerald mono" style={{ fontSize: 11.5 }}>{s.code}</span></td>
                  <td style={{ color: 'var(--muted)' }}>{s.city}, {s.state}</td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    <div>{s.bank}</div>
                    <div style={{ color: isSuper ? '#34d399' : '#fbbf24', fontSize: 11.5 }}>
                      {maskAcct(s.account, isSuper)} · {maskIfsc(s.ifsc, isSuper)}
                    </div>
                  </td>
                  <td className="mono" style={{ fontWeight: 800 }}>{s.students}</td>
                  <td><Chip s={s.status} /></td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }} onClick={e => e.stopPropagation()}>
                    <button className="btn-glass btn-sm" onClick={() => setViewId(s.id)}>View Details</button>
                    {s.status === 'PENDING' && (
                      isSuper ? (
                        <button className="btn-primary btn-sm" style={{ marginLeft: 6 }} onClick={() => approve(s)}>
                          <CheckCircle2 size={13} /> Approve
                        </button>
                      ) : (
                        <span style={{ marginLeft: 6 }}><Locked>Approve</Locked></span>
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <EmptyState icon={<Building2 size={26} />} title="No matching schools" sub="Adjust your search query or status filter." />}
        </div>
      </div>

      {view && (
        <Modal
          title={view.name}
          onClose={() => setViewId(null)}
          width={760}
          footer={
            <>
              <button className="btn-glass" onClick={() => setEditing({ ...view })}><Edit3 size={14} /> Edit Details</button>
              <button className="btn-glass" onClick={() => setCallFor(view)}><PhoneCall size={14} /> Call School</button>
              {view.status === 'PENDING' && (
                isSuper
                  ? <button className="btn-primary" onClick={() => approve(view)}><CheckCircle2 size={15} /> Approve School</button>
                  : <Locked>Approve School</Locked>
              )}
              {isSuper ? (
                <button className={view.status === 'INACTIVE' ? 'btn-primary' : 'btn-danger'} onClick={() => toggleActive(view)}>
                  <Power size={14} /> {view.status === 'INACTIVE' ? 'Activate School' : 'Deactivate'}
                </button>
              ) : (
                <Locked>Deactivate</Locked>
              )}
            </>
          }
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 18 }}>
            <Chip s={view.status} />
            <span className="badge badge-emerald mono">{view.code}</span>
            <span className="badge badge-dim">{view.students} Enrolled Students</span>
          </div>

          <InfoGrid items={[
            { l: 'Full Street Address', v: view.address },
            { l: 'Principal / Head', v: view.principal },
            { l: 'Official Email', v: view.contact },
            { l: 'School Phone', v: view.phone, mono: true },
            { l: 'City & State', v: `${view.city}, ${view.state}` },
            { l: 'Onboarded Date', v: view.onboarded, mono: true },
          ]} />

          <div style={{ margin: '22px 0 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.6, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <Landmark size={14} color="#34d399" /> School Settlement Bank Account
            </span>
            <span className={`badge ${isSuper ? 'badge-emerald' : 'badge-warning'}`}>
              {isSuper ? 'Super Admin · Full A/c Visible' : 'Admin Team · Masked Server-Side'}
            </span>
          </div>
          <div style={{ padding: 16, borderRadius: 13, background: 'rgba(0,0,0,0.28)', border: '1px solid var(--border)' }}>
            <InfoGrid cols={2} items={[
              { l: 'Bank Name', v: view.bank },
              { l: 'Beneficiary Trust / Holder', v: view.holder },
              { l: 'Account Number', v: maskAcct(view.account, isSuper), mono: true },
              { l: 'IFSC Code', v: maskIfsc(view.ifsc, isSuper), mono: true },
            ]} />
          </div>

          <div style={{ margin: '22px 0 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Verification Documents ({view.docs.length})
            </span>
            <label className="btn-glass btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={13} /> Upload Verification Docs
              <input type="file" multiple style={{ display: 'none' }} onChange={e => { upload(view, e.target.files); e.target.value = ''; }} />
            </label>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {view.docs.length ? view.docs.map((d, i) => (
              <span key={d + i} className="badge badge-emerald" style={{ padding: '6px 12px' }}>
                <FileText size={13} /> {d}
              </span>
            )) : <span style={{ color: 'var(--dim)', fontSize: 13 }}>No verification documents uploaded yet.</span>}
          </div>

          <div style={{ margin: '22px 0 10px', fontSize: 12, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
            Verification Call Log ({view.callLog.length})
          </div>
          {view.callLog.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[...view.callLog].reverse().map((c, i) => (
                <div key={i} style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', fontSize: 12.5 }}>
                  {c}
                </div>
              ))}
            </div>
          ) : <span style={{ color: 'var(--dim)', fontSize: 13 }}>No verification calls recorded yet.</span>}
        </Modal>
      )}

      {editing && (
        <Modal title={`Edit School · ${editing.code}`} onClose={() => setEditing(null)} width={640}
          footer={<><button className="btn-glass" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" onClick={saveEdit}>Save Changes</button></>}>
          {formFields(editing, setEditing)}
        </Modal>
      )}

      {adding && (
        <Modal title="Create Unique Code & Enroll School" onClose={() => setAdding(false)} width={640}
          footer={<><button className="btn-glass" onClick={() => setAdding(false)}>Cancel</button><button className="btn-primary" disabled={!adding.name.trim()} onClick={addSchool}>Create Code &amp; Enroll</button></>}>
          <Field label="Unique School Code (e.g. SCH-KLR-001 · auto-generated if left blank)">
            <input className="form-input mono" value={adding.code} onChange={set(setAdding)('code')} placeholder="SCH-KLR-001" />
          </Field>
          {formFields(adding, setAdding)}
        </Modal>
      )}

      {callFor && (
        <Modal title={`Log School Call · ${callFor.code}`} onClose={() => { setCallFor(null); setNote(''); }} width={460}
          footer={<><button className="btn-glass" onClick={() => { setCallFor(null); setNote(''); }}>Cancel</button><button className="btn-primary" disabled={!note.trim()} onClick={saveCall}>Save Call Log</button></>}>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 14 }}>
            School Desk: <b className="mono" style={{ color: '#f1faf6' }}>{callFor.phone}</b> ({callFor.principal})
          </p>
          <Field label="Verification Call Outcome">
            <textarea className="form-input" rows={4} value={note} onChange={e => setNote(e.target.value)} placeholder="Record bank verification, principal confirmation, or pending docs…" />
          </Field>
        </Modal>
      )}
      {toast}
    </div>
  );
}
