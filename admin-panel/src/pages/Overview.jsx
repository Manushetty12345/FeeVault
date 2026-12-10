import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Users, GraduationCap, Landmark,
  Send, CreditCard, ClipboardCheck, FileWarning, AlertTriangle,
  ArrowUpRight, Trophy, TrendingUp, Activity, RefreshCw,
} from 'lucide-react';
import { PageHeader, KpiCard, SuperOnly, inr, inrCompact } from '../components/ui/Kit';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../api/adminApi';

const n = (v) => Number(v || 0).toLocaleString('en-IN');

function SavingsBarChart({ data = [], isSuper }) {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.v), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 224, padding: '18px 6px 4px' }}>
      {data.map((d, i) => {
        const latest = i === data.length - 1;
        return (
          <div key={d.m} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, height: '100%', justifyContent: 'flex-end' }}>
            <span className="mono" style={{ fontSize: 10.5, color: latest ? '#34d399' : 'var(--muted)', fontWeight: 800 }}>
              {isSuper && d.amt !== null ? inrCompact(d.amt) : `${d.v}%`}
            </span>
            <div
              style={{
                width: '100%',
                height: `${(d.v / max) * 76}%`,
                borderRadius: '10px 10px 4px 4px',
                background: latest
                  ? 'linear-gradient(180deg, #34d399 0%, #059669 100%)'
                  : 'linear-gradient(180deg, rgba(52,211,153,0.48) 0%, rgba(16,185,129,0.12) 100%)',
                border: `1px solid ${latest ? 'rgba(52,211,153,0.65)' : 'rgba(16,185,129,0.28)'}`,
                boxShadow: latest ? '0 10px 26px -4px rgba(16,185,129,0.45)' : 'none',
                transition: 'transform 0.18s ease, filter 0.18s ease',
              }}
            />
            <span style={{ fontSize: 12, fontWeight: 700, color: latest ? '#f1faf6' : 'var(--muted)' }}>{d.m}</span>
          </div>
        );
      })}
    </div>
  );
}

function DauAreaChart({ data = [] }) {
  if (data.length < 2) return null;
  const W = 560, H = 224, P = 30;
  const max = Math.max(...data.map(d => d.v), 1) * 1.12;
  const pts = data.map((d, i) => [
    P + (i * (W - 2 * P)) / (data.length - 1),
    H - P - (d.v / max) * (H - 2 * P),
  ]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0]},${H - P} L${pts[0][0]},${H - P} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      <defs>
        <linearGradient id="dauGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map(t => {
        const y = P + t * (H - 2 * P);
        return <line key={t} x1={P} x2={W - P} y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />;
      })}
      <path d={area} fill="url(#dauGrad)" />
      <path d={line} fill="none" stroke="#38bdf8" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => (
        <g key={data[i].d}>
          <circle cx={p[0]} cy={p[1]} r="5" fill="#06131a" stroke="#38bdf8" strokeWidth="2.2" />
          <text x={p[0]} y={H - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="#8aa6b2">{data[i].d}</text>
          <text x={p[0]} y={p[1] - 11} textAnchor="middle" fontSize="10" fontWeight="700" fill="#bae6fd">
            {data[i].v >= 1000 ? `${(data[i].v / 1000).toFixed(1)}k` : data[i].v}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Overview() {
  const { isSuper, user } = useAuth();
  const navigate = useNavigate();
  const [dash, setDash] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getDashboard();
      setDash(res.dashboard);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user?.role]);

  const d = dash || {
    totalSchools: 0, totalParents: 0, totalKids: 0,
    escrow: null, disbursed: null, monthly99: null, subPrice: 99,
    queues: { pendingVerifications: 0, pendingDiscontinue: 0, failedSubs: 0 },
    monthlySavings: [], dau: [], topSchools: [],
  };

  const maxAmt = Math.max(...d.topSchools.map(s => s.pctSeed || 1), 1);
  const avgDau = d.dau.length ? Math.round(d.dau.reduce((a, x) => a + x.v, 0) / d.dau.length) : 0;

  const attention = [
    {
      Icon: ClipboardCheck,
      label: 'School Verification Queue',
      count: d.queues.pendingVerifications,
      sub: 'Parent-requested schools pending verification / Unique Code',
      color: '#f59e0b',
      path: '/verification',
    },
    {
      Icon: FileWarning,
      label: 'Discontinue TC Cases',
      count: d.queues.pendingDiscontinue,
      sub: 'Awaiting TC verification or Super Admin refund release',
      color: '#38bdf8',
      path: '/discontinue',
    },
    {
      Icon: AlertTriangle,
      label: 'Failed ₹99 Auto-Debits',
      count: d.queues.failedSubs,
      sub: 'In Day 1 / Day 3 / Day 5 retry cycle',
      color: '#f43f5e',
      path: isSuper ? '/subscription' : '/support',
    },
  ];

  return (
    <div>
      <PageHeader
        title="Executive Operations Overview"
        subtitle="Live Neon PostgreSQL snapshot across partner schools, parent vaults & ICICI pooled escrow"
        icon={<LayoutDashboard size={21} />}
      >
        <button className="btn-glass" onClick={load}>
          <RefreshCw size={14} /> {loading ? 'Syncing…' : 'Refresh Live Data'}
        </button>
        <button className="btn-primary" onClick={() => navigate('/schools')}>
          <Building2 size={15} /> Manage Partner Schools
        </button>
      </PageHeader>

      <div className="grid-3" style={{ marginBottom: 18 }}>
        <KpiCard label="Total Schools Enrolled" value={n(d.totalSchools)} sub="Live schools in Neon DB" icon={<Building2 size={17} />} color="#10b981" badge="Live DB" />
        <KpiCard label="Total Parents" value={n(d.totalParents)} sub="Registered parent accounts" icon={<Users size={17} />} color="#38bdf8" badge="Live DB" />
        <KpiCard label="Total Kids" value={n(d.totalKids)} sub="Linked student fee vaults" icon={<GraduationCap size={17} />} color="#a78bfa" />
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <KpiCard label="Total Escrow Amount (ICICI Vault)" value={inrCompact(d.escrow)} sub={`Exact balance: ${inr(d.escrow)}`} icon={<Landmark size={17} />} color="#10b981" badge="Reconciled" locked={!isSuper} />
        <KpiCard label="Total Disbursed to Schools" value={inrCompact(d.disbursed)} sub={`Direct school bank settlements · ${inr(d.disbursed)}`} icon={<Send size={17} />} color="#f59e0b" locked={!isSuper} />
        <KpiCard label="Monthly ₹99 Collection" value={inrCompact(d.monthly99)} sub={`${n(d.totalParents)} parents × ₹${d.subPrice} (incl. 18% GST)`} icon={<CreditCard size={17} />} color="#2dd4bf" badge="Auto-Debit" locked={!isSuper} />
      </div>

      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-head">
          <h2><Activity size={17} color="#34d399" /> Operational Action Queue</h2>
          <span className="badge badge-emerald">Live Database Counts</span>
        </div>
        <div className="panel-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          {attention.map(a => {
            const Icon = a.Icon;
            return (
              <button
                key={a.label}
                onClick={() => navigate(a.path)}
                style={{
                  display: 'flex', gap: 14, alignItems: 'center', textAlign: 'left',
                  padding: '16px 18px', borderRadius: 14, cursor: 'pointer', fontFamily: 'inherit', color: 'inherit',
                  background: `${a.color}10`, border: `1px solid ${a.color}38`,
                  transition: 'transform 0.18s ease, border-color 0.18s ease',
                }}
              >
                <div style={{
                  width: 46, height: 46, borderRadius: 12, flexShrink: 0,
                  display: 'grid', placeItems: 'center',
                  background: `${a.color}1c`, border: `1px solid ${a.color}45`, color: a.color,
                }}>
                  <Icon size={21} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontWeight: 800, fontSize: 13.5 }}>{a.label}</span>
                    <span className="mono" style={{ fontSize: 18, fontWeight: 900, color: a.color }}>{a.count}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.sub}</span>
                    <ArrowUpRight size={14} color={a.color} style={{ flexShrink: 0 }} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="panel">
          <div className="panel-head">
            <h2><TrendingUp size={17} color="#34d399" /> Monthly Vault Savings Trajectory</h2>
            <span className="badge badge-emerald">{isSuper ? 'INR Volume' : 'Masked Index'}</span>
          </div>
          <div className="panel-body">
            <SavingsBarChart data={d.monthlySavings} isSuper={isSuper} />
          </div>
        </div>
        <div className="panel">
          <div className="panel-head">
            <h2><Users size={17} color="#38bdf8" /> Daily Active Users (Parent App)</h2>
            <span className="badge badge-info">Avg {n(avgDau)} / day</span>
          </div>
          <div className="panel-body">
            <DauAreaChart data={d.dau} />
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2><Trophy size={17} color="#fbbf24" /> Top Partner Schools by Locked Fee Pool</h2>
          <span className="badge badge-dim">{isSuper ? 'Full Escrow View' : 'Amounts Masked for Admin Team'}</span>
        </div>
        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {d.topSchools.map((s, i) => (
            <div key={s.code} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 10, display: 'grid', placeItems: 'center',
                fontWeight: 900, fontSize: 13,
                background: i === 0 ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: i === 0 ? '#fff' : 'var(--muted)',
              }}>
                {i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7, gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{s.name}</span>
                    <span className="mono" style={{ color: '#34d399', fontSize: 11.5, marginLeft: 8, fontWeight: 700 }}>{s.code}</span>
                    <span style={{ color: 'var(--muted)', fontSize: 12, marginLeft: 8 }}>· {s.students} students</span>
                  </div>
                  <span className="mono" style={{ fontWeight: 800, fontSize: 13.5 }}>
                    <SuperOnly label="Amount Masked">{inrCompact(s.amount)}</SuperOnly>
                  </span>
                </div>
                <div className="progress"><i style={{ width: `${((s.pctSeed || 1) / maxAmt) * 100}%` }} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
