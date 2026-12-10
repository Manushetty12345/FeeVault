import { useEffect, useState } from 'react';
import { Settings as SettingsIcon, CreditCard, Coins, ShieldCheck, BellRing, ShieldAlert, Save, Lock, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Field, Modal, useToast } from '../components/ui/Kit';
import { adminApi } from '../api/adminApi';

function Toggle({ on, onChange, disabled }) {
  return (
    <button
      disabled={disabled}
      onClick={() => onChange(!on)}
      aria-pressed={on}
      style={{
        width: 46, height: 26, borderRadius: 14, border: '1px solid var(--border)', padding: 2,
        cursor: disabled ? 'not-allowed' : 'pointer',
        background: on ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.08)',
        transition: 'background 0.2s', display: 'flex', justifyContent: on ? 'flex-end' : 'flex-start',
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <span style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff' }} />
    </button>
  );
}

function Row({ title, desc, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div>
        <div style={{ fontWeight: 700, fontSize: 13.5 }}>{title}</div>
        {desc && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{desc}</div>}
      </div>
      {children}
    </div>
  );
}

export default function Settings() {
  const { isSuper, user } = useAuth();
  const [toast, setToast] = useToast();
  const [s, setS] = useState({
    price: 99, gst: 18, autoRedeemAcademic: true, autoCreditReferral: true,
    otp: false, timeout: 30, n7: true, n8: true, n9: true, freeze: false,
    ips: ['103.45.12.88', '103.45.12.89', '103.45.12.90'],
  });
  const [ip, setIp] = useState('');
  const [confirmFreeze, setConfirmFreeze] = useState(false);
  const ro = !isSuper;

  useEffect(() => {
    adminApi.getSettings()
      .then(res => { if (res.settings) setS(res.settings); })
      .catch(err => setToast(err.message || 'Failed to load settings'));
  }, [user?.role]);

  const set = (patch) => setS(prev => ({ ...prev, ...patch }));

  const persist = async (nextState, message = 'System configuration saved to Neon DB') => {
    try {
      const res = await adminApi.saveSettings(nextState);
      if (res.settings) setS(res.settings);
      setToast(message);
    } catch (err) { setToast(err.message); }
  };

  const addIp = () => {
    const v = ip.trim();
    if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(v) || v.split('.').some(n => +n > 255)) return setToast('Enter a valid IPv4 address');
    if (s.ips.includes(v)) return setToast('IP address is already whitelisted');
    const next = { ...s, ips: [...s.ips, v] };
    setS(next); setIp('');
    persist(next, `${v} added to IP whitelist`);
  };

  const removeIp = (target) => {
    const next = { ...s, ips: s.ips.filter(x => x !== target) };
    setS(next);
    persist(next, `${target} removed from IP whitelist`);
  };

  const sec = (title, Icon, children) => (
    <div className="panel" style={{ marginBottom: 22 }}>
      <div className="panel-head"><h2><Icon size={17} color="#34d399" /> {title}</h2></div>
      <div className="panel-body" style={{ paddingTop: 6 }}>{children}</div>
    </div>
  );

  return (
    <div>
      {toast}
      <PageHeader title="System Configuration" subtitle="Live Neon DB ₹99 subscription billing, Refer & Earn coin rules, security & 7–9 PM nudge engine" icon={<SettingsIcon size={21} />}>
        {isSuper ? (
          <button className="btn-primary" onClick={() => persist(s)}><Save size={15} /> Save Configuration</button>
        ) : (
          <span className="locked-chip"><Lock size={12} /> Read-Only · Super Admin Edits</span>
        )}
      </PageHeader>

      <div className="grid-2">
        <div>
          {sec('₹99 Monthly Subscription & GST', CreditCard, (
            <div className="grid-2" style={{ marginTop: 12 }}>
              <Field label="Monthly Auto-Deduct (₹)"><input className="form-input mono" type="number" disabled={ro} value={s.price} onChange={e => set({ price: e.target.value })} /></Field>
              <Field label="GST Rate (%)"><input className="form-input mono" type="number" disabled={ro} value={s.gst} onChange={e => set({ gst: e.target.value })} /></Field>
            </div>
          ))}

          {sec('Refer & Earn Coin Engine', Coins, (
            <>
              <Row title="Coin Valuation" desc="Fixed conversion parity"><span className="badge badge-emerald">1 Coin = ₹1</span></Row>
              <Row title="Coin Validity" desc="Zero expiry across academic years"><span className="badge badge-emerald">No Expiry</span></Row>
              <Row title="Auto-Redeem at Academic Year Start" desc="Automatically applies accumulated coins during academic start payout">
                <Toggle on={s.autoRedeemAcademic} disabled={ro} onChange={v => set({ autoRedeemAcademic: v })} />
              </Row>
              <Row title="Auto-Credit Referral Bonus" desc="Credits 100 coins upon verified onboarding of referred parent">
                <Toggle on={s.autoCreditReferral} disabled={ro} onChange={v => set({ autoCreditReferral: v })} />
              </Row>
            </>
          ))}
        </div>

        <div>
          {sec('Authentication & Network Security', ShieldCheck, (
            <>
              <Row title="2FA OTP on Admin Login (Phase 2)" desc="Currently disabled — direct Email + Password JWT sign-in is active">
                <Toggle on={s.otp} disabled={ro} onChange={v => set({ otp: v })} />
              </Row>
              <Row title="Idle Session Auto-Logout">
                <select className="form-input" style={{ width: 130 }} disabled={ro} value={s.timeout} onChange={e => set({ timeout: +e.target.value })}>
                  {[15, 30, 60, 120].map(m => <option key={m} value={m}>{m} minutes</option>)}
                </select>
              </Row>
              <div style={{ paddingTop: 16 }}>
                <div className="form-label">Office IP Whitelist</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  {(s.ips || []).map(i => (
                    <span key={i} className="badge badge-info mono" style={{ gap: 7, padding: '5px 11px' }}>
                      {i}
                      {isSuper && (
                        <button onClick={() => removeIp(i)} style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                {isSuper && (
                  <div style={{ display: 'flex', gap: 10 }}>
                    <input className="form-input mono" placeholder="e.g. 103.45.12.99" value={ip} onChange={e => setIp(e.target.value)} onKeyDown={e => e.key === 'Enter' && addIp()} />
                    <button className="btn-glass" onClick={addIp}>Whitelist IP</button>
                  </div>
                )}
              </div>
            </>
          ))}

          {sec('7–9 PM Evening Savings Nudge Slots', BellRing, (
            <>
              <Row title="7:00 PM IST Nudge" desc="Daily vault top-up reminder"><Toggle on={s.n7} disabled={ro} onChange={v => set({ n7: v })} /></Row>
              <Row title="8:00 PM IST Nudge" desc="School fee target milestone reminder"><Toggle on={s.n8} disabled={ro} onChange={v => set({ n8: v })} /></Row>
              <Row title="9:00 PM IST Nudge" desc="Pending mandate / KYC action reminder"><Toggle on={s.n9} disabled={ro} onChange={v => set({ n9: v })} /></Row>
            </>
          ))}
        </div>
      </div>

      <div className="panel" style={{ borderColor: 'rgba(244,63,94,0.38)', background: 'rgba(244,63,94,0.05)' }}>
        <div className="panel-head"><h2 style={{ color: '#fb7185' }}><ShieldAlert size={17} /> Treasury Emergency Circuit Breaker</h2></div>
        <div className="panel-body">
          <Row title="Freeze All ICICI Escrow Outflows" desc={s.freeze ? 'ACTIVE FREEZE: All direct school settlements are blocked in backend.' : 'Immediately blocks all outgoing escrow settlements in backend until lifted.'}>
            {isSuper ? (
              <button
                className={s.freeze ? 'btn-glass' : 'btn-danger'}
                onClick={() => (s.freeze ? persist({ ...s, freeze: false }, 'Escrow settlements resumed') : setConfirmFreeze(true))}
              >
                {s.freeze ? 'Lift Escrow Freeze' : 'Engage Escrow Freeze'}
              </button>
            ) : (
              <span className="locked-chip"><Lock size={12} /> Super Admin Only</span>
            )}
          </Row>
        </div>
      </div>

      {confirmFreeze && (
        <Modal
          title="Engage ICICI Escrow Freeze?"
          onClose={() => setConfirmFreeze(false)}
          width={440}
          footer={
            <>
              <button className="btn-glass" onClick={() => setConfirmFreeze(false)}>Cancel</button>
              <button className="btn-danger" onClick={() => { setConfirmFreeze(false); persist({ ...s, freeze: true }, 'Emergency escrow freeze engaged in database'); }}>
                Confirm Freeze
              </button>
            </>
          }
        >
          <p style={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.6 }}>
            All outgoing school settlements (`POST /disbursals/:id/release`) will be blocked by the backend API and written to the immutable audit trail.
          </p>
        </Modal>
      )}
    </div>
  );
}
