import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { supabase } from './lib/supabase';

// MOPAK module imports
import MopakLayout from './modules/mopak/pages/MopakLayout';
import MopakDashboardPage from './modules/mopak/pages/MopakDashboardPage';
import StanjePage from './modules/mopak/pages/StanjePage';
import TrebovanjaPage from './modules/mopak/pages/TrebovanjaPage';
import NabavkaPage from './modules/mopak/pages/NabavkaPage';
import ZadaciPage from './modules/mopak/pages/ZadaciPage';

function LoginPage() {
  const { login } = useAuth();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  async function go(e) {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, first_name, last_name, username, role, default_location_id, mopak_permissions, mopak_lokacija_ids')
        .eq('username', u)
        .eq('password', p)
        .eq('is_active', true)
        .single();

      if (error || !data) {
        setErr('Pogrešno ime ili lozinka');
      } else {
        login({
          id: data.id,
          ime: data.first_name,
          prezime: data.last_name,
          punoIme: `${data.first_name} ${data.last_name || ''}`.trim(),
          username: data.username,
          uloga: data.role || 'admin',
          lokacija_id: data.default_location_id,
          permissions: data.mopak_permissions || {},
          lokacija_ids: data.mopak_lokacija_ids || [],
        });
      }
    } catch(x) {
      setErr('Greška pri prijavi');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0f1117' }}>
      <form onSubmit={go} className="p-10 rounded-2xl w-96 border border-white/[0.08]"
        style={{ background: 'rgba(255,255,255,0.035)', backdropFilter: 'blur(40px)' }}>
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-xl font-bold"
            style={{ background: 'linear-gradient(135deg, #fb923c, #f97316)' }}>SC</div>
          <h1 className="text-white text-xl font-bold">Sweet Collina</h1>
          <p className="text-white/40 text-xs mt-1 tracking-widest">MOPAK</p>
        </div>
        {err && <div className="text-red-400 text-sm text-center mb-4 p-2 rounded-lg bg-red-500/10">{err}</div>}
        <input value={u} onChange={e=>setU(e.target.value)} placeholder="Korisničko ime"
          className="w-full p-3 mb-3 rounded-xl text-sm text-white placeholder-white/30 border border-white/[0.08] focus:border-orange-400/50 outline-none transition-colors"
          style={{ background: 'rgba(255,255,255,0.04)' }} />
        <input type="password" value={p} onChange={e=>setP(e.target.value)} placeholder="Lozinka"
          className="w-full p-3 mb-4 rounded-xl text-sm text-white placeholder-white/30 border border-white/[0.08] focus:border-orange-400/50 outline-none transition-colors"
          style={{ background: 'rgba(255,255,255,0.04)' }} />
        <button type="submit" disabled={loading}
          className="w-full p-3 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #fb923c, #f97316)' }}>
          {loading ? '...' : 'Prijavi se'}
        </button>
      </form>
    </div>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0f1117' }}>
      <div className="text-white/40">Učitavanje...</div>
    </div>
  );

  if (!user) return <LoginPage />;

  return (
    <Routes>
      <Route path="/mopak" element={<MopakLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<MopakDashboardPage />} />
        <Route path="stanje" element={<StanjePage />} />
        <Route path="trebovanja" element={<TrebovanjaPage />} />
        <Route path="nabavka" element={<NabavkaPage />} />
        <Route path="zadaci" element={<ZadaciPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/mopak" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
