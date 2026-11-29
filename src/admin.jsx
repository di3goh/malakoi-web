import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirebaseAuth } from './firebase.js';
import './admin.css';

const adminEmail = (import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase();

function AvailabilityPanel({ user }) {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('Cargando disponibilidad…');
  const [busy, setBusy] = useState(false);
  async function request(options = {}) {
    const token = await user.getIdToken();
    const response = await fetch('/api/admin', { ...options, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, cache: 'no-store' });
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('La API no está disponible en el servidor de desarrollo de Vite. Abre el panel desde Vercel o ejecuta el proyecto con Vercel Dev.');
    }
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'No se pudo sincronizar. Comprueba la configuración y el acceso.');
    return payload;
  }
  async function load() {
    setBusy(true);
    try { setData(await request()); setMessage('Disponibilidad sincronizada.'); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { void load(); }, [user]);
  async function toggle(scope, name, color, size, active) {
    setBusy(true);
    try {
      await request({ method: 'POST', body: JSON.stringify({ scope, name, color, size, active }) });
      setData(await request());
      setMessage('Cambio guardado.');
    } catch (error) { setMessage(`${error.message} Actualiza para comprobar el estado.`); }
    finally { setBusy(false); }
  }
  function control(scope, name, color, size) {
    if (!data) return null;
    const saved = data.availability.find((entry) => entry.scope === scope && entry.name === name && (scope === 'product' || entry.color === color) && (scope !== 'size' || entry.size === size));
    const active = saved?.active !== false;
    return <label className="admin-toggle"><input type="checkbox" checked={active} disabled={busy} onChange={() => toggle(scope, name, color, size, !active)} /> {scope === 'product' ? name : scope === 'color' ? color : size}</label>;
  }
  return <div className="admin-availability"><h2>Disponibilidad</h2><p role="status">{message}</p><button type="button" disabled={busy} onClick={load}>Actualizar</button>{data?.catalog.map((product) => <details key={product.name}><summary><img className="admin-product-image" src={product.image} alt={product.alt || product.name} loading="lazy" /><span>{product.name}</span></summary>{control('product', product.name)}{product.colors.map((color) => <div className="admin-color" key={color.name}><div className="admin-color-heading">{color.image ? <img className="admin-color-image" src={color.image} alt={`${product.name}, ${color.name}`} loading="lazy" /> : <span className="admin-color-swatch" aria-hidden="true" style={{ backgroundColor: color.value }} />}{control('color', product.name, color.name)}</div><div className="admin-sizes">{product.sizes.map((size) => <React.Fragment key={size}>{control('size', product.name, color.name, size)}</React.Fragment>)}</div></div>)}</details>)}</div>;
}

function Admin() {
  const [auth, setAuth] = useState(null);
  const [status, setStatus] = useState('loading');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!adminEmail) {
      setError('Falta configurar el correo autorizado para administración.');
      setStatus('unavailable');
      return;
    }
    let instance;
    try {
      instance = getFirebaseAuth();
      setAuth(instance);
    } catch {
      setError('Falta configurar Firebase para administración.');
      setStatus('unavailable');
      return;
    }
    return onAuthStateChanged(instance, (user) => {
      if (user && user.email?.toLowerCase() === adminEmail) {
        setError('');
        setStatus('authorized');
      } else if (user) {
        setStatus('login');
        setError('Esta cuenta no tiene acceso al panel.');
        void signOut(instance).catch(() => setError('No se pudo cerrar la sesión no autorizada.'));
      } else {
        setStatus('login');
      }
    }, () => {
      setError('No se pudo comprobar la sesión.');
      setStatus('unavailable');
    });
  }, []);

  async function login(event) {
    event.preventDefault();
    setError('');
    if (email.trim().toLowerCase() !== adminEmail) {
      setError('Esta cuenta no tiene acceso al panel.');
      return;
    }
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch {
      setError('No se pudo iniciar sesión. Revisa tus datos e inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      await signOut(auth);
    } catch {
      setError('No se pudo cerrar la sesión. Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-shell"><section className="admin-card">
    <a className="admin-brand" href="/">MALAKOI</a>
    <p className="admin-eyebrow">Administración</p>
    {status === 'loading' && <p role="status">Comprobando sesión…</p>}
    {status === 'authorized' && <>
      <h1>Panel de administración</h1>
      <p>Sesión iniciada como {auth?.currentUser?.email}.</p>
      <button type="button" onClick={logout} disabled={busy}>Cerrar sesión</button>
      <AvailabilityPanel user={auth.currentUser} />
    </>}
    {status === 'login' && <>
      <h1>Iniciar sesión</h1>
      <p>Acceso reservado para administración.</p>
      <form onSubmit={login}>
        <label>Correo electrónico<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label>
        <label>Contraseña<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
        <button type="submit" disabled={busy}>{busy ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
    </>}
    {error && <p className="admin-error" role="alert">{error}</p>}
  </section></main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><Admin /></React.StrictMode>);
