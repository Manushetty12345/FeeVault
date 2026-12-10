import { useState } from 'react';
import { FileSpreadsheet, Building2, Users, Landmark, Calendar, Download, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, EmptyState, useToast } from '../components/ui/Kit';
import { adminApi } from '../api/adminApi';

const CATALOG = [
  { key: 'school', title: 'School-Wise Financial Report', desc: 'Live Neon DB unique codes, verified bank accounts, student count & status', Icon: Building2 },
  { key: 'parent', title: 'Parent-Wise Vault Ledger', desc: 'Live Neon DB parent accounts, kids enrolled, coin balance & ₹99 plan status', Icon: Users },
  { key: 'escrow', title: 'ICICI Escrow Disbursal Batches', desc: 'Pooled escrow batches, direct school payouts, stages & UTR references', Icon: Landmark },
  { key: 'yearly', title: 'Yearly Collections & GST Register', desc: '₹99 monthly subscription tax invoices, taxable base & 18% GST output', Icon: Calendar },
];

const RANGES = ['FY 2026-27 (Full Academic Year)', 'Q3 FY 2026-27', 'Last 30 Days', 'Last 7 Days'];
const FORMATS = ['CSV', 'Excel (.xls)'];

const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const toCsv = (head, rows) => [head, ...rows].map(r => r.map(esc).join(',')).join('\r\n');

export default function Reports() {
  const { isSuper, user } = useAuth();
  const [toast, setToast] = useToast();
  const [sel, setSel] = useState(() => Object.fromEntries(CATALOG.map(r => [r.key, { range: RANGES[0], fmt: 'CSV' }])));
  const [history, setHistory] = useState([]);

  if (!isSuper) {
    return (
      <div>
        <PageHeader title="Reports & Financial Exports" subtitle="School-wise, parent-wise, escrow-wise & yearly collection exports" icon={<FileSpreadsheet size={21} />} />
        <div className="panel">
          <EmptyState icon={<Lock size={26} />} title="Super Admin Download Permission Required" sub="Only Super Admin accounts are authorized to export financial ledgers and ICICI Escrow statements." />
        </div>
      </div>
    );
  }

  const download = async (r) => {
    try {
      const { range, fmt } = sel[r.key];
      const res = await adminApi.exportReport(r.key);
      const csv = toCsv(res.head, res.rows);
      const ext = fmt.includes('Excel') ? 'xls' : 'csv';
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FeeVault_${r.key}_${range.slice(0, 10).replace(/\s+/g, '_')}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setHistory([
        {
          id: `EXP-${Date.now().toString().slice(-5)}`,
          report: r.title,
          range,
          fmt,
          rows: res.rows.length,
          by: user?.name || 'Super Admin',
          at: new Date().toLocaleString('en-IN'),
        },
        ...history,
      ]);
      setToast(`Downloaded ${r.title} (${res.rows.length} live DB rows)`);
    } catch (err) {
      setToast(err.message || 'Failed to export report');
    }
  };

  const set = (k, patch) => setSel({ ...sel, [k]: { ...sel[k], ...patch } });

  return (
    <div>
      {toast}
      <PageHeader
        title="Reports & Financial Exports"
        subtitle="Live Neon DB School-wise, Parent-wise, ICICI Escrow-wise & Yearly GST exports (Super Admin Only)"
        icon={<FileSpreadsheet size={21} />}
      />

      <div className="grid-2">
        {CATALOG.map(r => {
          const Icon = r.Icon;
          return (
            <div key={r.key} className="panel">
              <div className="panel-body">
                <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 18 }}>
                  <div style={{
                    width: 50, height: 50, borderRadius: 14, display: 'grid', placeItems: 'center',
                    background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(52,211,153,0.32)', color: '#34d399', flexShrink: 0,
                  }}>
                    <Icon size={23} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{r.title}</div>
                    <div style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 2 }}>{r.desc}</div>
                  </div>
                  <span className="badge badge-emerald">Live DB</span>
                </div>

                <div className="form-label">Reporting Period</div>
                <select className="form-input" value={sel[r.key].range} onChange={e => set(r.key, { range: e.target.value })} style={{ marginBottom: 16 }}>
                  {RANGES.map(x => <option key={x}>{x}</option>)}
                </select>

                <div className="form-label">Export Format</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                  {FORMATS.map(f => (
                    <button
                      key={f}
                      onClick={() => set(r.key, { fmt: f })}
                      className={sel[r.key].fmt === f ? 'badge badge-emerald' : 'badge badge-dim'}
                      style={{ cursor: 'pointer', padding: '6px 14px', fontFamily: 'inherit' }}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <button className="btn-primary" style={{ width: '100%' }} onClick={() => download(r)}>
                  <Download size={15} /> Download {r.title}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="panel" style={{ marginTop: 22 }}>
        <div className="panel-head">
          <h2>Session Export Audit History</h2>
          <span className="badge badge-pill">{history.length} Exported</span>
        </div>
        {history.length === 0 ? (
          <EmptyState icon={<Download size={24} />} title="No financial exports generated in this session" sub="Click any Download button above to pull live rows from Neon PostgreSQL." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Export ID</th><th>Report Title</th><th>Period</th><th>Format</th><th>DB Rows</th><th>Authorized By</th><th>Timestamp</th></tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id}>
                    <td className="mono" style={{ color: '#34d399', fontWeight: 700 }}>{h.id}</td>
                    <td style={{ fontWeight: 700 }}>{h.report}</td>
                    <td>{h.range}</td>
                    <td><span className="badge badge-info">{h.fmt}</span></td>
                    <td className="mono">{h.rows}</td>
                    <td>{h.by}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{h.at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
