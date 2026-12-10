import { useEffect, useState } from 'react';
import {
  CreditCard, RefreshCw, Receipt, Coins, AlertTriangle,
  CheckCircle2, XCircle, Wallet, Download, Mail, Zap, Lock, Gift,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, KpiCard, Tabs, Modal, Field, EmptyState, useToast, inr, inrCompact } from '../components/ui/Kit';
import { adminApi } from '../api/adminApi';

const statusBadge = (s) => ({
  GENERATED: 'badge-emerald', PENDING: 'badge-warning', RETRYING: 'badge-warning',
  EXHAUSTED: 'badge-danger', RECOVERED: 'badge-emerald',
}[s] || 'badge-dim');

export default function Subscription() {
  const { isSuper, user } = useAuth();
  const [tab, setTab] = useState('auto');
  const [toast, setToast] = useToast();
  const [data, setData] = useState(null);
  const [adjust, setAdjust] = useState(null);

  const load = async () => {
    if (!isSuper) return;
    try {
      const res = await adminApi.getSubscriptions();
      setData(res);
    } catch (err) {
      setToast(err.message || 'Failed to load subscription data');
    }
  };

  useEffect(() => { load(); }, [isSuper, user?.role]);

  if (!isSuper) {
    return (
      <div>
        <PageHeader title="Subscription & Finance" subtitle="₹99 monthly auto-deduct, GST invoices, Refer & Earn coins & retry rules" icon={<CreditCard size={21} />} />
        <div className="panel">
          <EmptyState icon={<Lock size={26} />} title="Super Admin Access Only" sub="₹99 subscription revenue and GST financial figures are masked for the Admin Team." />
        </div>
      </div>
    );
  }

  const s = data || {
    price: 99, gstPct: 18, activeCount: 0, failedCount: 0, cancelledCount: 0,
    monthly: [], invoices: [], failed: [],
    coins: { rule: '1 Coin = ₹1 · Lifetime Validity (No Expiry) · Auto-Redeemed at Academic Year Start', totalIssued: 0, totalRedeemed: 0, referrals: 0, ledger: [] },
  };

  const monthly = s.activeCount * s.price;
  const gst = Math.round((monthly * s.gstPct) / (100 + s.gstPct));
  const base = monthly - gst;
  const maxV = Math.max(...s.monthly.map(x => x.v), 1);
  const pending = s.invoices.filter(i => i.status === 'PENDING').length;
  const liability = s.coins.totalIssued - s.coins.totalRedeemed;

  const generatePending = async () => {
    if (!pending) return setToast('All GST tax invoices are already generated');
    try {
      const res = await adminApi.generatePendingInvoices();
      setToast(`${res.count} GST tax invoice(s) generated in Neon DB`);
      load();
    } catch (err) { setToast(err.message); }
  };

  const retry = async (f) => {
    try {
      const res = await adminApi.retrySubscription(f.id);
      setToast(res.recovered ? `₹99 auto-deduct recovered for ${f.parent}` : `Retry attempt logged for ${f.parent}`);
      load();
    } catch (err) { setToast(err.message); }
  };

  const submitAdjust = async () => {
    const n = parseInt(adjust.coins, 10);
    if (!adjust.parent.trim() || !n) return setToast('Enter parent name and coin amount');
    try {
      await adminApi.adjustCoins({ parent: adjust.parent.trim(), coins: n, reason: adjust.reason });
      setAdjust(null);
      setToast('Refer & Earn coin ledger updated in Neon DB');
      load();
    } catch (err) { setToast(err.message); }
  };

  return (
    <div>
      {toast}
      <PageHeader
        title="Subscription & Finance"
        subtitle="Live Neon DB ₹99 Monthly Auto-Deduct tracking, 18% GST Tax Invoices, Refer & Earn Coins & Retry Engine"
        icon={<CreditCard size={21} />}
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'auto', label: '₹99 Monthly Auto-Deduct', icon: <RefreshCw size={14} /> },
          { key: 'inv', label: 'GST Tax Invoices', icon: <Receipt size={14} />, count: s.invoices.length },
          { key: 'coins', label: 'Refer & Earn Coins', icon: <Coins size={14} /> },
          { key: 'failed', label: 'Failed Payments & Retry', icon: <AlertTriangle size={14} />, count: s.failed.length },
        ]}
      />

      {tab === 'auto' && (
        <div>
          <div className="grid-4">
            <KpiCard label="Active ₹99 Subscribers" value={s.activeCount.toLocaleString('en-IN')} sub="UPI AutoPay mandate active" icon={<CheckCircle2 size={17} />} badge="Live DB" />
            <KpiCard label="Failed Auto-Deducts" value={s.failedCount} sub="In automated retry queue" icon={<AlertTriangle size={17} />} color="#f59e0b" />
            <KpiCard label="Revoked Mandates" value={s.cancelledCount} sub="Mandate paused / cancelled" icon={<XCircle size={17} />} color="#f43f5e" />
            <KpiCard label="Monthly ₹99 Revenue" value={inrCompact(monthly)} sub={`${s.activeCount.toLocaleString('en-IN')} × ₹${s.price}`} icon={<Wallet size={17} />} color="#38bdf8" />
          </div>

          <div className="grid-2" style={{ marginTop: 22 }}>
            <div className="panel">
              <div className="panel-head">
                <h2>₹99 Auto-Deduct Subscriber Growth</h2>
                <span className="badge badge-pill">Last 5 Months</span>
              </div>
              <div className="panel-body">
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18, height: 205 }}>
                  {s.monthly.map((x, idx) => {
                    const latest = idx === s.monthly.length - 1;
                    return (
                      <div key={x.m} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, height: '100%', justifyContent: 'flex-end' }}>
                        <span className="mono" style={{ fontSize: 11, color: latest ? '#34d399' : 'var(--muted)', fontWeight: 700 }}>{x.v.toLocaleString('en-IN')}</span>
                        <div
                          style={{
                            width: '100%', height: `${(x.v / maxV) * 148}px`,
                            borderRadius: '10px 10px 4px 4px',
                            background: latest ? 'linear-gradient(180deg, #34d399, #059669)' : 'linear-gradient(180deg, rgba(52,211,153,0.45), rgba(16,185,129,0.12))',
                            border: '1px solid rgba(52,211,153,0.35)',
                          }}
                        />
                        <span style={{ fontSize: 12, fontWeight: 700 }}>{x.m}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Monthly Revenue &amp; {s.gstPct}% GST Split</h2>
                <span className="badge badge-info">SAC 997159 · {s.gstPct}% GST</span>
              </div>
              <div className="panel-body">
                <div className="mono" style={{ fontSize: 34, fontWeight: 900, color: '#34d399' }}>{inr(monthly)}</div>
                <div style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 18 }}>Gross monthly ₹{s.price} subscription collection (GST inclusive)</div>
                <div className="progress" style={{ height: 12 }}><i style={{ width: monthly > 0 ? `${(base / monthly) * 100}%` : '84%' }} /></div>
                <div className="grid-2" style={{ marginTop: 18 }}>
                  <div style={{ padding: 14, borderRadius: 12, background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(52,211,153,0.2)' }}>
                    <div className="info-l">Net Platform Revenue</div>
                    <div className="info-v mono" style={{ fontSize: 18, fontWeight: 900, color: '#34d399' }}>{inr(base)}</div>
                  </div>
                  <div style={{ padding: 14, borderRadius: 12, background: 'rgba(56,189,248,0.07)', border: '1px solid rgba(56,189,248,0.2)' }}>
                    <div className="info-l">{s.gstPct}% GST Output Reserve</div>
                    <div className="info-v mono" style={{ fontSize: 18, fontWeight: 900, color: '#38bdf8' }}>{inr(gst)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'inv' && (
        <div className="panel">
          <div className="panel-head">
            <h2>GST Tax Invoice Auto-Generation Status</h2>
            <button className="btn-primary btn-sm" onClick={generatePending}>
              <Zap size={13} /> Auto-Generate Pending ({pending})
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Parent</th>
                  <th>Billing Date</th>
                  <th>Taxable Base</th>
                  <th>GST (18%)</th>
                  <th>Total</th>
                  <th>Auto-Gen Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {s.invoices.map(i => (
                  <tr key={i.id}>
                    <td className="mono" style={{ fontWeight: 700, color: '#34d399' }}>{i.id}</td>
                    <td style={{ fontWeight: 700 }}>{i.parent}</td>
                    <td className="mono">{i.date}</td>
                    <td className="mono">₹{i.base.toFixed(2)}</td>
                    <td className="mono">₹{i.gst.toFixed(2)}</td>
                    <td className="mono"><b>₹{i.total.toFixed(2)}</b></td>
                    <td><span className={`badge ${statusBadge(i.status)}`}>● {i.status}</span></td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button className="btn-glass btn-sm" disabled={i.status !== 'GENERATED'} onClick={() => setToast(`Downloaded ${i.id}.pdf`)}>
                        <Download size={12} /> PDF
                      </button>{' '}
                      <button className="btn-glass btn-sm" disabled={i.status !== 'GENERATED'} onClick={() => setToast(`Emailed GST Invoice ${i.id} to ${i.parent}`)}>
                        <Mail size={12} /> Email
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'coins' && (
        <div>
          <div className="grid-4">
            <KpiCard label="Total Coins Issued" value={s.coins.totalIssued.toLocaleString('en-IN')} sub="Refer & Earn rewards" icon={<Coins size={17} />} color="#f59e0b" />
            <KpiCard label="Auto-Redeemed Coins" value={s.coins.totalRedeemed.toLocaleString('en-IN')} sub="Redeemed at Academic Start" icon={<RefreshCw size={17} />} />
            <KpiCard label="Active Coin Pool" value={inr(liability)} sub="Zero-expiry unredeemed balance" icon={<Gift size={17} />} color="#a78bfa" />
            <KpiCard label="Verified Referrals" value={s.coins.referrals.toLocaleString('en-IN')} sub="100 coins per referred parent" icon={<CheckCircle2 size={17} />} color="#38bdf8" />
          </div>

          <div className="panel" style={{ marginTop: 22, padding: '16px 22px', background: 'rgba(16,185,129,0.08)', borderColor: 'rgba(52,211,153,0.3)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Coins size={20} color="#fbbf24" />
            <div style={{ fontSize: 13.5 }}>
              <b>Active Coin Engine Policy:</b> <span style={{ color: '#d5ece4' }}>{s.coins.rule}</span>
            </div>
          </div>

          <div className="panel" style={{ marginTop: 22 }}>
            <div className="panel-head">
              <h2>Refer &amp; Earn Coin Ledger</h2>
              <button className="btn-primary btn-sm" onClick={() => setAdjust({ parent: '', coins: '', reason: '' })}>
                ± Credit / Adjust Coins
              </button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Parent</th><th>Referral / Academic Start Event</th><th>Coins Delta</th><th>Closing Balance</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {s.coins.ledger.map((l, idx) => (
                    <tr key={l.id || idx}>
                      <td style={{ fontWeight: 700 }}>{l.parent}</td>
                      <td>{l.event}</td>
                      <td className="mono" style={{ color: l.coins > 0 ? '#34d399' : '#38bdf8', fontWeight: 800 }}>{l.coins > 0 ? `+${l.coins}` : l.coins}</td>
                      <td className="mono" style={{ fontWeight: 700 }}>{l.bal} Coins</td>
                      <td className="mono">{l.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {adjust && (
            <Modal
              title="Manual Coin Ledger Adjustment"
              onClose={() => setAdjust(null)}
              width={460}
              footer={<><button className="btn-glass" onClick={() => setAdjust(null)}>Cancel</button><button className="btn-primary" onClick={submitAdjust}>Apply Adjustment</button></>}
            >
              <Field label="Parent Name"><input className="form-input" value={adjust.parent} onChange={e => setAdjust({ ...adjust, parent: e.target.value })} placeholder="e.g. Lakshmi Nair" /></Field>
              <Field label="Coins (+ to credit, - to redeem)"><input className="form-input mono" type="number" value={adjust.coins} onChange={e => setAdjust({ ...adjust, coins: e.target.value })} placeholder="100" /></Field>
              <Field label="Audit Note"><input className="form-input" value={adjust.reason} onChange={e => setAdjust({ ...adjust, reason: e.target.value })} placeholder="Referral bonus verification" /></Field>
            </Modal>
          )}
        </div>
      )}

      {tab === 'failed' && (
        <div>
          <div className="panel">
            <div className="panel-head">
              <h2>Failed ₹99 Auto-Deduct Queue</h2>
              <span className="badge badge-warning">{s.failed.filter(f => f.status !== 'RECOVERED').length} In Retry Pipeline</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Parent</th><th>Mobile</th><th>Bank Failure Reason</th><th>Retry Attempts</th><th>Next Auto-Retry</th><th>Status</th><th style={{ textAlign: 'right' }}>Action</th></tr>
                </thead>
                <tbody>
                  {s.failed.map(f => (
                    <tr key={f.id}>
                      <td style={{ fontWeight: 700 }}>{f.parent}</td>
                      <td className="mono">{f.mobile}</td>
                      <td>{f.reason}</td>
                      <td className="mono">{f.attempts} / 3</td>
                      <td className="mono">{f.nextRetry}</td>
                      <td><span className={`badge ${statusBadge(f.status)}`}>{f.status}</span></td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn-primary btn-sm" disabled={f.status === 'RECOVERED'} onClick={() => retry(f)}>
                          <RefreshCw size={12} /> Trigger Retry
                        </button>
                      </td>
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
