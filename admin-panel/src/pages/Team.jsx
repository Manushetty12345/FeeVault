import { useEffect, useState } from 'react';
import { UserCog, Crown, Shield, CheckCircle2, Activity, UserPlus, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, KpiCard, Modal, Field, Avatar, useToast } from '../components/ui/Kit';
import { adminApi } from '../api/adminApi';

const Y = 'FULL', N = 'NONE', M = 'MASKED';
const MATRIX = [
  ['School Bank Account Numbers & IFSC', Y, M],
  ['ICICI Escrow Vault & Parent Savings Amounts', Y, M],
  ['Direct Escrow → School Payment Release', Y, N],
  ['Create UNIQUE CODE (SCH-KLR-001) & Approve School', Y, N],
  ['Block / Unblock Parent Account', Y, N],
  ['Approve Discontinue Refund to Parent Main A/c', Y, N],
  ['₹99 Subscription Revenue & Financial Report Downloads', Y, N],
  ['Parent & School Verification Calls + Details Collection', Y, Y],
  ['Verify Transfer Certificate (TC) / Discontinue Letter', Y, Y],
  ['Support Tickets & 7–9 PM Nudge / SMS / Email Logs', Y, Y],
];

const cell = (v) => (
  v === Y ? <span className="badge badge-emerald">✓ Full Access</span>
    : v === N ? <span className="badge badge-danger">✕ Restricted</span>
      : <span className="badge badge-warning">◐ Masked (XXXX 1234)</span>
);

export default function Team() {
  const { isSuper, user } = useAuth();
  const [toast, setToast] = useToast();
  const [staff, setStaff] = useState([]);
  const [invite, setInvite] = useState(null);

  const load = async () => {
    try {
      const res = await adminApi.getTeam();
      setStaff(res.staff || []);
    } catch (err) {
      setToast(err.message || 'Failed to load staff directory');
    }
  };

  useEffect(() => { load(); }, [user?.role]);

  const superCount = staff.filter(s => s.role === 'SUPER_ADMIN').length;
  const teamCount = staff.filter(s => s.role === 'ADMIN_TEAM').length;
  const active = staff.filter(s => s.status === 'ACTIVE').length;

  const toggle = async (s) => {
    try {
      const res = await adminApi.toggleTeamMember(s.id);
      setStaff(prev => prev.map(x => (x.id === s.id ? { ...x, status: res.status } : x)));
      setToast(`${s.name} ${res.status === 'ACTIVE' ? 'activated' : 'deactivated'} in Neon DB`);
    } catch (err) { setToast(err.message); }
  };

  const sendInvite = async () => {
    if (!invite.name.trim() || !/^\S+@\S+\.\S+$/.test(invite.email)) return setToast('Enter valid staff name and work email');
    if (!invite.password || invite.password.length < 6) return setToast('Password must be at least 6 characters');
    if (invite.password !== invite.confirmPassword) return setToast('Password and Confirm Password do not match');
    try {
      const res = await adminApi.inviteTeamMember(invite);
      setStaff(prev => [...prev, res.member]);
      setInvite(null);
      setToast(`${res.member.name} added to Neon DB admins table`);
    } catch (err) { setToast(err.message); }
  };

  return (
    <div>
      {toast}
      <PageHeader
        title="Team & Role-Based Access Control"
        subtitle="Strict two-tier separation: 2–3 Super Admins (Full Access) vs 10 Admin Team / Support Members (Masked View)"
        icon={<UserCog size={21} />}
      >
        {isSuper && (
          <button className="btn-primary" onClick={() => setInvite({ name: '', email: '', password: '', confirmPassword: '', role: teamCount < 10 ? 'ADMIN_TEAM' : 'SUPER_ADMIN' })}>
            <UserPlus size={15} /> Add Team Member
          </button>
        )}
      </PageHeader>

      <div className="grid-4">
        <KpiCard label="Super Admins" value={`${superCount} / 3`} sub="2–3 members · Full treasury control" icon={<Crown size={17} />} color="#10b981" />
        <KpiCard label="Admin / Support Team" value={`${teamCount} / 10`} sub="10 members · Verification & support" icon={<Shield size={17} />} color="#38bdf8" />
        <KpiCard label="Active Operators" value={active} sub="Enabled in Neon DB" icon={<CheckCircle2 size={17} />} color="#a78bfa" />
        <KpiCard label="Logged Audit Actions" value={staff.reduce((a, s) => a + s.actions, 0).toLocaleString('en-IN')} sub="Tracked across all staff" icon={<Activity size={17} />} color="#f59e0b" />
      </div>

      <div className="panel" style={{ marginTop: 22 }}>
        <div className="panel-head">
          <h2>Permission Isolation Matrix</h2>
          <span className="badge badge-pill">Server-Side Enforced</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Platform Capability</th><th>Super Admin (2–3 Members)</th><th>Admin Team / Support (10 Members)</th></tr>
            </thead>
            <tbody>
              {MATRIX.map(([c, a, b]) => (
                <tr key={c}>
                  <td style={{ fontWeight: 700 }}>{c}</td>
                  <td>{cell(a)}</td>
                  <td>{cell(b)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 22 }}>
        <div className="panel-head">
          <h2>Authorized Staff Directory (Neon DB)</h2>
          <span className="badge badge-dim">{staff.length} Total Seats</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Member</th><th>Assigned Tier</th><th>Last Sign-In</th><th>Audit Actions</th><th>Status</th><th style={{ textAlign: 'right' }}>Manage</th></tr>
            </thead>
            <tbody>
              {staff.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <Avatar name={s.name} color={s.role === 'SUPER_ADMIN' ? '#10b981' : '#38bdf8'} />
                      <div>
                        <div style={{ fontWeight: 800 }}>{s.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${s.role === 'SUPER_ADMIN' ? 'badge-emerald' : 'badge-info'}`}>
                      {s.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin Team'}
                    </span>
                  </td>
                  <td className="mono" style={{ fontSize: 12 }}>{s.lastLogin}</td>
                  <td className="mono" style={{ fontWeight: 700 }}>{s.actions}</td>
                  <td><span className={`badge ${s.status === 'ACTIVE' ? 'badge-emerald' : 'badge-dim'}`}>● {s.status}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    {s.role === 'SUPER_ADMIN' ? (
                      <span style={{ color: 'var(--dim)', fontSize: 12 }}>Protected</span>
                    ) : isSuper ? (
                      <button className={s.status === 'ACTIVE' ? 'btn-danger btn-sm' : 'btn-glass btn-sm'} onClick={() => toggle(s)}>
                        {s.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                    ) : (
                      <span className="locked-chip"><Lock size={11} /> Super Admin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {invite && (
        <Modal
          title="Provision Admin / Support Account"
          onClose={() => setInvite(null)}
          width={460}
          footer={<><button className="btn-glass" onClick={() => setInvite(null)}>Cancel</button><button className="btn-primary" onClick={sendInvite}>Create Account</button></>}
        >
          <Field label="Full Name"><input className="form-input" value={invite.name} onChange={e => setInvite({ ...invite, name: e.target.value })} placeholder="e.g. Karthik Rao" /></Field>
          <Field label="Corporate Email"><input className="form-input" type="email" value={invite.email} onChange={e => setInvite({ ...invite, email: e.target.value })} placeholder="name@feevault.in" /></Field>
          <Field label="Password"><input className="form-input" type="password" value={invite.password} onChange={e => setInvite({ ...invite, password: e.target.value })} placeholder="Minimum 6 characters" /></Field>
          <Field label="Confirm Password"><input className="form-input" type="password" value={invite.confirmPassword} onChange={e => setInvite({ ...invite, confirmPassword: e.target.value })} placeholder="Re-enter password" /></Field>
          <Field label="Access Tier">
            <select className="form-input" value={invite.role} onChange={e => setInvite({ ...invite, role: e.target.value })}>
              <option value="ADMIN_TEAM">Admin Team / Support ({Math.max(0, 10 - teamCount)} of 10 seats free)</option>
              <option value="SUPER_ADMIN">Super Admin ({Math.max(0, 3 - superCount)} of 3 seats free)</option>
            </select>
          </Field>
        </Modal>
      )}
    </div>
  );
}
