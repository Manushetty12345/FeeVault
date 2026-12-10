import { useEffect, useState } from 'react';
import { ShieldCheck, Eye, EyeOff, Crown, Shield, ArrowRight, Landmark, Mail, Lock, User } from 'lucide-react';
import { adminApi, setStoredAuth } from '../api/adminApi';

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [seats, setSeats] = useState({ superAdminCount: 0, teamCount: 0, maxSuper: 3, maxTeam: 10 });
  const [role, setRole] = useState('SUPER_ADMIN');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    adminApi.getSetupStatus()
      .then(res => {
        setSeats({
          superAdminCount: res.superAdminCount ?? 0,
          teamCount: res.teamCount ?? 0,
          maxSuper: res.maxSuper ?? 3,
          maxTeam: res.maxTeam ?? 10,
        });
        if (res.needsSetup) setMode('register');
      })
      .catch(() => {});
  }, []);

  const switchMode = (next) => {
    setError('');
    setMode(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (!name.trim()) return setError('Full Name is required.');
      if (pass.length < 6) return setError('Password must be at least 6 characters.');
      if (pass !== confirmPass) return setError('Password and Confirm Password do not match.');
    }

    setLoading(true);
    try {
      const res = mode === 'register'
        ? await adminApi.registerAdmin({
            name: name.trim(),
            email: email.trim(),
            password: pass,
            confirmPassword: confirmPass,
            role,
          })
        : await adminApi.login(email.trim(), pass);

      setStoredAuth(res.token, res.user);
      onLogin(res.user);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      {/* Left Executive Showcase */}
      <div className="login-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14, flexShrink: 0,
            display: 'grid', placeItems: 'center',
            overflow: 'hidden',
            filter: 'drop-shadow(0 10px 24px rgba(16,185,129,0.35))',
          }}>
            <img src="/feevault.png" alt="FeeVault" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <div>
            <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: -1, lineHeight: 1 }}>
              <span style={{ color: '#e6f2ff' }}>Fee</span>
              <span style={{ color: '#34d399' }}>vault</span>
            </div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: '#34d399', letterSpacing: 2.2, marginTop: 4 }}>
              ENTERPRISE ADMIN &amp; ESCROW PORTAL
            </div>
          </div>
        </div>

        <div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 13px', borderRadius: 99, marginBottom: 20,
            background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(52,211,153,0.32)',
            color: '#34d399', fontSize: 11.5, fontWeight: 800,
          }}>
            <Landmark size={14} /> ICICI Escrow Pooled Architecture · Live Render API
          </div>
          <h1 style={{ fontSize: 44, fontWeight: 900, letterSpacing: -1.8, lineHeight: 1.08, marginBottom: 16 }}>
            Zero-leakage school<br />
            <span style={{ background: 'linear-gradient(90deg, #34d399, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              fee escrow governance.
            </span>
          </h1>
          <p style={{ color: '#8ca8b4', fontSize: 15, maxWidth: 480, lineHeight: 1.65, marginBottom: 30 }}>
            Dual-tier role isolation separating <b>Super Admin</b> treasury disbursement from <b>10-member Admin Support</b> verification workflows — backed by Neon PostgreSQL &amp; immutable audit logs.
          </p>

          <div className="login-hero-cards" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, maxWidth: 540 }}>
            <div style={{
              padding: 16, borderRadius: 14,
              background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(52,211,153,0.24)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 13, color: '#34d399', marginBottom: 6 }}>
                <Crown size={15} /> Super Admin (2–3 Members)
              </div>
              <div style={{ fontSize: 12, color: '#94aeb9', lineHeight: 1.55 }}>
                Full ICICI Escrow visibility, School Bank A/c &amp; IFSC, Payment Release, Unique Code creation &amp; ₹99 Finance.
              </div>
            </div>
            <div style={{
              padding: 16, borderRadius: 14,
              background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.22)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 13, color: '#38bdf8', marginBottom: 6 }}>
                <Shield size={15} /> Admin Team (10 Members)
              </div>
              <div style={{ fontSize: 12, color: '#94aeb9', lineHeight: 1.55 }}>
                Account numbers masked (XXXX), savings &amp; escrow hidden. Dedicated to verification calls, TC check &amp; Support.
              </div>
            </div>
          </div>
        </div>

        <div className="login-hero-foot" style={{ display: 'flex', alignItems: 'center', gap: 18, color: '#54707c', fontSize: 12, fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><ShieldCheck size={15} color="#34d399" /> JWT Role-Based Auth</span>
          <span>•</span>
          <span>Strict No-Withdrawal Policy</span>
          <span>•</span>
          <span>Direct Escrow → School Settlement</span>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="login-pane">
        <div style={{ width: '100%', maxWidth: 440, margin: 'auto 0' }}>
          <div style={{
            background: 'linear-gradient(180deg, rgba(14, 29, 38, 0.94) 0%, rgba(8, 18, 24, 0.96) 100%)',
            border: '1px solid rgba(52,211,153,0.3)',
            borderRadius: 24,
            padding: '26px 26px 24px',
            position: 'relative',
            boxShadow: '0 40px 90px rgba(0,0,0,0.75), 0 0 50px rgba(16,185,129,0.1)',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg,#10b981,#34d399,#38bdf8)' }} />

            {/* Explicit Mode Switcher: Sign In vs Create Account */}
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6,
              padding: 4, borderRadius: 12, marginBottom: 16,
              background: 'rgba(3, 10, 14, 0.8)', border: '1px solid rgba(255,255,255,0.08)',
            }}>
              <button
                type="button"
                onClick={() => switchMode('login')}
                style={{
                  padding: '9px 12px', borderRadius: 9, border: 'none', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: 13, fontWeight: 800,
                  background: mode === 'login' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
                  color: mode === 'login' ? '#ffffff' : '#7f9aa7',
                  transition: 'all 0.16s ease',
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                style={{
                  padding: '9px 12px', borderRadius: 9, border: 'none', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: 13, fontWeight: 800,
                  background: mode === 'register' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
                  color: mode === 'register' ? '#ffffff' : '#7f9aa7',
                  transition: 'all 0.16s ease',
                }}
              >
                Create Account
              </button>
            </div>

            <h2 style={{ fontSize: 23, fontWeight: 900, letterSpacing: -0.6, marginBottom: 4 }}>
              {mode === 'register' ? 'Create Admin Account' : 'Admin Sign In'}
            </h2>
            <p style={{ color: '#8aa6b2', fontSize: 13, marginBottom: 20 }}>
              {mode === 'register'
                ? 'Choose Super Admin or Admin Team and register directly into Neon PostgreSQL.'
                : 'Sign in with your registered FeeVault email and password.'}
            </p>

            {error && (
              <div style={{
                background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.35)',
                borderRadius: 10, padding: '11px 14px', marginBottom: 16, color: '#fb7185', fontSize: 12.5, fontWeight: 600,
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <>
                  {/* Role Selector: Super Admin vs Admin Team */}
                  <div style={{ marginBottom: 16 }}>
                    <label className="form-label">Select Role</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                      <button
                        type="button"
                        onClick={() => setRole('SUPER_ADMIN')}
                        style={{
                          padding: '11px 10px', borderRadius: 11, cursor: 'pointer', fontFamily: 'inherit',
                          textAlign: 'left',
                          background: role === 'SUPER_ADMIN' ? 'rgba(16,185,129,0.16)' : 'rgba(255,255,255,0.03)',
                          border: `1.5px solid ${role === 'SUPER_ADMIN' ? '#34d399' : 'rgba(255,255,255,0.1)'}`,
                          color: role === 'SUPER_ADMIN' ? '#ffffff' : '#8aa6b2',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 800, color: role === 'SUPER_ADMIN' ? '#34d399' : '#c4dce6' }}>
                          <Crown size={14} /> Super Admin
                        </div>
                        <div className="mono" style={{ fontSize: 10.5, color: '#7895a2', marginTop: 3 }}>
                          Seats: {seats.superAdminCount} / {seats.maxSuper}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRole('ADMIN_TEAM')}
                        style={{
                          padding: '11px 10px', borderRadius: 11, cursor: 'pointer', fontFamily: 'inherit',
                          textAlign: 'left',
                          background: role === 'ADMIN_TEAM' ? 'rgba(56,189,248,0.16)' : 'rgba(255,255,255,0.03)',
                          border: `1.5px solid ${role === 'ADMIN_TEAM' ? '#38bdf8' : 'rgba(255,255,255,0.1)'}`,
                          color: role === 'ADMIN_TEAM' ? '#ffffff' : '#8aa6b2',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 800, color: role === 'ADMIN_TEAM' ? '#38bdf8' : '#c4dce6' }}>
                          <Shield size={14} /> Admin Team
                        </div>
                        <div className="mono" style={{ fontSize: 10.5, color: '#7895a2', marginTop: 3 }}>
                          Seats: {seats.teamCount} / {seats.maxTeam}
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <div style={{ position: 'relative' }}>
                      <User size={15} color="#6c8895" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        className="form-input"
                        type="text"
                        placeholder="Enter full name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                        style={{ paddingLeft: 38 }}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} color="#6c8895" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    className="form-input"
                    type="email"
                    placeholder="name@feevault.in"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    autoComplete="username"
                    style={{ paddingLeft: 38 }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: mode === 'register' ? 16 : 24 }}>
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} color="#6c8895" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    className="form-input"
                    type={showPass ? 'text' : 'password'}
                    placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter password'}
                    value={pass}
                    onChange={e => setPass(e.target.value)}
                    required
                    minLength={mode === 'register' ? 6 : undefined}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    style={{ paddingLeft: 38, paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(s => !s)}
                    style={{
                      position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: '#7895a2', display: 'grid', placeItems: 'center',
                    }}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div className="form-group" style={{ marginBottom: 22 }}>
                  <label className="form-label">Confirm Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} color="#6c8895" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      className="form-input"
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      value={confirmPass}
                      onChange={e => setConfirmPass(e.target.value)}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      style={{
                        paddingLeft: 38, paddingRight: 44,
                        borderColor: confirmPass && confirmPass !== pass ? 'rgba(244,63,94,0.65)' : undefined,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(s => !s)}
                      style={{
                        position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer', color: '#7895a2', display: 'grid', placeItems: 'center',
                      }}
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {confirmPass && confirmPass !== pass && (
                    <div style={{ fontSize: 11, color: '#fb7185', marginTop: 5, fontWeight: 700 }}>
                      Passwords do not match
                    </div>
                  )}
                </div>
              )}

              <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', padding: '13px 18px', fontSize: 14 }}>
                {loading
                  ? (mode === 'register' ? 'Creating Account…' : 'Signing In…')
                  : (mode === 'register'
                      ? <>Create {role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin Team'} Account <ArrowRight size={16} /></>
                      : <>Sign In to Admin Console <ArrowRight size={16} /></>)}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
