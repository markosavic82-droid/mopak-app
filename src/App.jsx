import { useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import api from './services/api';

function LoginPage() {
  const { login } = useAuth();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');

  async function go(e) {
    e.preventDefault();
    try {
      const d = await api.login(u, p);
      if (d.status === 'OK') login(d.korisnik);
      else setErr(d.poruka || 'Greska');
    } catch(x) { setErr('Pogresno ime ili lozinka'); }
  }

  const box = { background:'#1a1a30', padding:40, borderRadius:16, width:380, border:'1px solid #2a2a45' };
  const inp = { width:'100%', padding:10, marginBottom:12, background:'rgba(255,255,255,.05)', border:'1px solid #2a2a45', borderRadius:6, color:'white', fontSize:14 };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#12121f' }}>
      <form onSubmit={go} style={box}>
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ width:64, height:64, borderRadius:'50%', background:'#c83c3c', margin:'0 auto 12px', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:22, fontWeight:700 }}>SC</div>
          <h1 style={{ color:'white', fontSize:20 }}>Sweet Collina</h1>
          <p style={{ color:'#888', fontSize:12 }}>MOPAK</p>
        </div>
        {err && <div style={{ color:'#e55', marginBottom:12, textAlign:'center' }}>{err}</div>}
        <input value={u} onChange={e=>setU(e.target.value)} placeholder="Korisnicko ime" style={inp} />
        <input type="password" value={p} onChange={e=>setP(e.target.value)} placeholder="Lozinka" style={inp} />
        <button type="submit" style={{ width:'100%', padding:12, background:'#c83c3c', color:'white', border:'none', borderRadius:6, fontSize:14, fontWeight:700, cursor:'pointer' }}>Prijavi se</button>
      </form>
    </div>
  );
}

function MainApp() {
  const { user, logout } = useAuth();
  if (!user) return <LoginPage />;
  return (
    <div style={{ minHeight:'100vh', background:'#12121f', color:'white', padding:24 }}>
      <h1>MOPAK — {user.punoIme || user.ime}</h1>
      <p style={{ color:'#888', marginTop:8 }}>Skeleton spreman. Uloga: {user.uloga}</p>
      <button onClick={logout} style={{ marginTop:16, background:'#c83c3c', color:'white', border:'none', padding:'8px 16px', borderRadius:6, cursor:'pointer' }}>Odjava</button>
    </div>
  );
}

export default function App() {
  return <AuthProvider><MainApp /></AuthProvider>;
}
