import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from './lib/api.js';

export default function Auth({ adminOnly = false }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      if (mode === 'register' && !adminOnly) {
        await api.register({ name, email, password });
        setMode('login');
        setError('Akun berhasil dibuat. Silakan masuk.');
      } else {
        const result = await api.login({ email, password });
        if (adminOnly && !['admin', 'super_admin'].includes(result.user?.role)) {
          await api.logout();
          throw new Error('Akun ini tidak memiliki akses administrator.');
        }
        navigate(adminOnly ? '/admin' : '/studio');
      }
    } catch (err) { setError(err.message || 'Terjadi kesalahan.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <Link to="/" className="auth-brand">SUNDAYKALE <span>INVITATION STUDIO</span></Link>
    <ShieldCheck size={28}/><p className="eyebrow">{adminOnly ? 'SECURE ADMIN ACCESS' : 'YOUR INVITATION WORKSPACE'}</p>
    <h1>{mode === 'register' ? 'Buat akun.' : 'Selamat datang.'}</h1>
    <p>Gunakan akun untuk menyimpan dan mengelola undangan secara aman.</p>
    {mode === 'register' && <label className="field-label">Nama lengkap<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label>}
    <label className="field-label">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label>
    <label className="field-label">Kata sandi<input required type="password" minLength={mode==='register'?10:1} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='register'?'new-password':'current-password'}/></label>
    {error && <p className="auth-message" role="alert">{error}</p>}
    <button className="button button-dark button-full" disabled={busy}>{busy?'Memproses...':mode==='register'?'Buat akun':'Masuk'} <ArrowRight size={16}/></button>
    {!adminOnly && <button type="button" className="auth-switch" onClick={()=>{setMode(mode==='login'?'register':'login');setError('');}}>{mode==='login'?'Belum punya akun? Daftar':'Sudah punya akun? Masuk'}</button>}
  </form></main>;
}
