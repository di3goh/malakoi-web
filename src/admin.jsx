import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { ArrowUpRight, BadgePercent, ChevronDown, CircleAlert, LayoutDashboard, LogOut, Package, RefreshCw, Search, ShieldCheck, SlidersHorizontal, Tag, Boxes, Moon, Sun } from 'lucide-react';
import { getFirebaseAuth } from './firebase.js';
import './admin.css';

const adminEmail = (import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase();

function PriceControls({ product, savedPrice, busy, onSave }) {
  const initial = savedPrice || product.defaultPricing;
  const [regularPrice, setRegularPrice] = useState(String(initial.regularPrice));
  const [offerEnabled, setOfferEnabled] = useState(Boolean(initial.offerEnabled));
  const [offerPrice, setOfferPrice] = useState(initial.offerEnabled ? String(initial.offerPrice) : '');

  useEffect(() => {
    const current = savedPrice || product.defaultPricing;
    setRegularPrice(String(current.regularPrice));
    setOfferEnabled(Boolean(current.offerEnabled));
    setOfferPrice(current.offerEnabled ? String(current.offerPrice) : '');
  }, [savedPrice, product.defaultPricing]);

  const normal = Number(regularPrice);
  const offer = Number(offerPrice);
  const valid = Number.isFinite(normal) && normal >= 1 && normal <= 100000
    && (!offerEnabled || (Number.isFinite(offer) && offer >= 1 && offer < normal));

  return <form className="admin-price-form" onSubmit={(event) => { event.preventDefault(); if (valid) onSave({ name: product.name, regularPrice: normal, offerEnabled, offerPrice: offerEnabled ? offer : null }); }}>
    <h3>Precio del producto</h3>
    <label className="admin-price-field">Precio normal · S/<input type="number" min="1" max="100000" step="0.01" inputMode="decimal" value={regularPrice} onChange={(event) => setRegularPrice(event.target.value)} required /></label>
    <label className="admin-price-toggle"><input type="checkbox" checked={offerEnabled} onChange={(event) => setOfferEnabled(event.target.checked)} /> Mostrar oferta con precio normal tachado</label>
    {offerEnabled && <label className="admin-price-field">Precio de oferta · S/<input type="number" min="1" max={Number.isFinite(normal) ? Math.max(1, normal - 0.01) : undefined} step="0.01" inputMode="decimal" value={offerPrice} onChange={(event) => setOfferPrice(event.target.value)} required /></label>}
    <p className="admin-price-preview">{offerEnabled ? `Se mostrará S/ ${offerPrice || '—'} · antes S/ ${regularPrice || '—'}` : `Se mostrará S/ ${regularPrice || '—'} sin oferta`}</p>
    <button type="submit" className="admin-price-save" disabled={busy || !valid}>Guardar precio</button>
  </form>;
}

function AvailabilityPanel({ user, view, setView }) {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('Cargando disponibilidad…');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [expandedProduct, setExpandedProduct] = useState('');
  const [savingKey, setSavingKey] = useState('');
  const [savedKey, setSavedKey] = useState('');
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
    const key = [scope, name, color || '', size || ''].join(':');
    setSavingKey(key);
    setSavedKey('');
    setBusy(true);
    try {
      await request({ method: 'POST', body: JSON.stringify({ scope, name, color, size, active }) });
      setData(await request());
      setMessage('Cambio guardado.');
      setSavedKey(key);
      window.setTimeout(() => setSavedKey((current) => current === key ? '' : current), 2400);
    } catch (error) { setMessage(`${error.message} Actualiza para comprobar el estado.`); }
    finally { setBusy(false); setSavingKey(''); }
  }
  async function savePricing(pricing) {
    setBusy(true);
    try {
      await request({ method: 'POST', body: JSON.stringify({ scope: 'pricing', ...pricing }) });
      setData(await request());
      setMessage(`Precio de ${pricing.name} actualizado.`);
    } catch (error) { setMessage(`${error.message} No se guardaron los cambios.`); }
    finally { setBusy(false); }
  }
  function control(scope, name, color, size) {
    if (!data) return null;
    const saved = data.availability.find((entry) => entry.scope === scope && entry.name === name && (scope === 'product' || entry.color === color) && (scope !== 'size' || entry.size === size));
    const active = saved?.active !== false;
    const label = scope === 'product' ? name : scope === 'color' ? color : size;
    const key = [scope, name, color || '', size || ''].join(':');
    const saving = savingKey === key;
    const justSaved = savedKey === key;
    return <label className={`admin-toggle admin-switch${active ? ' is-on' : ''}${saving ? ' is-saving' : ''}${justSaved ? ' is-saved' : ''}`} title={`${label}: ${active ? 'activo' : 'desactivado'}`}><span className="admin-toggle-name">{label}</span><input type="checkbox" role="switch" checked={active} disabled={busy} onChange={() => toggle(scope, name, color, size, !active)} /><span className="admin-switch-track" aria-hidden="true"><span /></span><span className="admin-switch-state">{saving ? 'Guardando…' : justSaved ? 'Guardado' : active ? 'Activo' : 'Desactivado'}</span></label>;
  }
  const savedPriceFor = (product) => data?.prices?.find((price) => price.name === product.name) || product.defaultPricing;
  const offerCount = data?.catalog.filter((product) => savedPriceFor(product).offerEnabled).length || 0;
  const pausedCount = data?.availability.length || 0;
  const filteredProducts = useMemo(() => (data?.catalog || []).filter((product) => {
    const matchesQuery = `${product.name} ${product.category}`.toLowerCase().includes(query.trim().toLowerCase());
    const savedPrice = data?.prices?.find((price) => price.name === product.name) || product.defaultPricing;
    const hasPausedOptions = data?.availability.some((entry) => entry.name === product.name);
    return matchesQuery && (filter === 'all' || (filter === 'offers' && savedPrice.offerEnabled) || (filter === 'paused' && hasPausedOptions));
  }), [data, query, filter]);

  const selectView = (nextView) => {
    setView(nextView);
    setQuery('');
    setFilter('all');
    setExpandedProduct('');
  };
  const manageableView = ['products', 'offers', 'inventory'].includes(view);
  const heading = view === 'overview' ? ['Resumen de la tienda', 'Vista rápida de productos, precios y disponibilidad.'] : view === 'offers' ? ['Precios y ofertas', 'Edita el precio de cada prenda y administra sus ofertas.'] : view === 'inventory' ? ['Inventario', 'Activa o pausa productos, colores y tallas.'] : ['Productos', 'Busca una prenda y abre su ficha para gestionarla.'];

  return <section className="admin-availability" aria-labelledby="products-heading">
    <div className="admin-section-heading"><div><p className="admin-overline">{view === 'overview' ? 'TIENDA MALAKOI' : 'GESTIÓN DE TIENDA'}</p><h2 id="products-heading">{heading[0]}</h2><p>{heading[1]}</p></div><button className="admin-refresh" type="button" disabled={busy} onClick={load}><RefreshCw size={16} className={busy ? 'is-spinning' : ''} /> Actualizar</button></div>
    {view === 'overview' && <div className="admin-stats" aria-label="Resumen del catálogo">
      <article className="admin-stat"><span className="admin-stat-icon"><Package size={18} /></span><span className="admin-stat-label">Productos</span><strong>{data?.catalog.length ?? '—'}</strong><small>En el catálogo</small></article>
      <article className="admin-stat"><span className="admin-stat-icon"><BadgePercent size={18} /></span><span className="admin-stat-label">En oferta</span><strong>{data ? offerCount : '—'}</strong><small>Con precio tachado</small></article>
      <article className="admin-stat"><span className="admin-stat-icon"><CircleAlert size={18} /></span><span className="admin-stat-label">Opciones pausadas</span><strong>{data ? pausedCount : '—'}</strong><small>Productos, colores o tallas</small></article>
    </div>}
    {view === 'overview' && <div className="admin-overview-shortcuts"><button type="button" onClick={() => selectView('products')}><Package size={18}/><span><strong>Administrar productos</strong><small>Busca y abre la ficha de una prenda</small></span><ArrowUpRight size={16}/></button><button type="button" onClick={() => selectView('offers')}><Tag size={18}/><span><strong>Revisar precios y ofertas</strong><small>{data ? `${offerCount} productos con oferta` : 'Consultar precios del catálogo'}</small></span><ArrowUpRight size={16}/></button><button type="button" onClick={() => selectView('inventory')}><Boxes size={18}/><span><strong>Gestionar inventario</strong><small>Activa o pausa tallas y colores</small></span><ArrowUpRight size={16}/></button></div>}
    {manageableView && <div className="admin-product-toolbar"><label className="admin-search"><Search size={17} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={view === 'offers' ? 'Buscar para editar precio…' : 'Buscar prendas…'} aria-label="Buscar productos" /></label>{view === 'products' && <div className="admin-filters" role="group" aria-label="Filtrar productos"><button className={filter === 'all' ? 'is-active' : ''} type="button" onClick={() => setFilter('all')}><SlidersHorizontal size={14} /> Todos</button><button className={filter === 'offers' ? 'is-active' : ''} type="button" onClick={() => setFilter('offers')}>En oferta</button><button className={filter === 'paused' ? 'is-active' : ''} type="button" onClick={() => setFilter('paused')}>Con pausas</button></div>}</div>}
    <p className="admin-sync-status" role="status"><span className="admin-status-dot" />{message}</p>
    <div className="admin-product-table" role="list" aria-label="Productos del catálogo">{filteredProducts.map((product) => {
      const savedPrice = savedPriceFor(product);
      const hasPausedOptions = data?.availability.some((entry) => entry.name === product.name);
      return <details className="admin-product-card" key={product.name} role="listitem" open={expandedProduct === product.name} onToggle={(event) => { setExpandedProduct(event.currentTarget.open ? product.name : ''); }}>
        <summary><span className="admin-product-identity"><img className="admin-product-image" src={product.image} alt={product.alt || product.name} loading="lazy" /><span className="admin-product-title"><strong>{product.name}</strong><small>{product.category}</small></span></span><span className="admin-product-id">MK-{String((data.catalog.indexOf(product) + 1) * 1001).padStart(5, '0')}</span><span className="admin-product-category">{product.category}</span><span className="admin-product-summary"><strong>{savedPrice.offerEnabled ? `S/ ${Number(savedPrice.offerPrice).toFixed(2)}` : `S/ ${Number(savedPrice.regularPrice).toFixed(2)}`}</strong>{savedPrice.offerEnabled ? <small className="admin-offer-pill">Oferta</small> : hasPausedOptions ? <small className="admin-paused-pill">Con pausas</small> : <small>Precio normal</small>}</span><span className="admin-product-brand">Malakoi</span><span className="admin-product-attribute">{savedPrice.offerEnabled ? 'En oferta' : hasPausedOptions ? 'Disponibilidad parcial' : 'Disponible'}</span><span className="admin-product-actions"><span>Gestionar</span><ChevronDown className="admin-product-chevron" size={16} /></span></summary>
        <div className="admin-product-content">{view !== 'offers' && <div className="admin-product-live-toggle">{control('product', product.name)}</div>}{view !== 'inventory' && <PriceControls product={product} savedPrice={data?.prices?.find((price) => price.name === product.name)} busy={busy} onSave={savePricing} />}{view !== 'offers' && <><div className="admin-variants-heading"><h3>Colores y tallas</h3><p>Desactiva una opción para ocultarla temporalmente.</p></div><div className="admin-variant-list">{product.colors.map((color) => {
          const colorAvailable = !data?.availability.some((entry) => entry.name === product.name && (entry.scope === 'product' || (entry.color === color.name && entry.scope === 'color')));
          return <section className={`admin-color-card${colorAvailable ? '' : ' is-paused'}`} key={color.name}><div className="admin-color-heading">{color.image ? <img className="admin-color-image" src={color.image} alt={`${product.name}, ${color.name}`} loading="lazy" /> : <span className="admin-color-swatch" aria-hidden="true" style={{ backgroundColor: color.value }} />}<div className="admin-color-copy"><strong>{color.name}</strong><small>{colorAvailable ? 'Disponible' : 'Desactivado'}</small></div>{control('color', product.name, color.name)}</div><div className="admin-sizes">{product.sizes.map((size) => <React.Fragment key={size}>{control('size', product.name, color.name, size)}</React.Fragment>)}</div></section>;
        })}</div></>}</div>
      </details>;
    })}{!data && <div className="admin-loading-card"><RefreshCw size={17} className="is-spinning" /> Cargando productos…</div>}{data && filteredProducts.length === 0 && <p className="admin-empty">No encontramos productos con ese filtro.</p>}</div>
  </section>;
}

function Admin() {
  const [auth, setAuth] = useState(null);
  const [status, setStatus] = useState('loading');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState(() => window.localStorage.getItem('malakoi-admin-theme') === 'dark' ? 'dark' : 'light');
  const [activeView, setActiveView] = useState('overview');

  useLayoutEffect(() => {
    document.documentElement.dataset.adminTheme = theme;
    window.localStorage.setItem('malakoi-admin-theme', theme);
  }, [theme]);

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

  if (status === 'loading') return <main className="admin-state-shell"><section className="admin-state-card"><span className="admin-mark">M</span><p className="admin-overline">MALAKOI · ADMIN</p><h1>Preparando tu espacio</h1><p role="status">Comprobando sesión segura…</p><span className="admin-loading-indicator"><RefreshCw size={17} className="is-spinning" /></span></section></main>;

  if (status !== 'authorized') return <main className="admin-auth-shell"><section className="admin-auth-card">
    <a className="admin-auth-brand" href="/"><span className="admin-mark">M</span><span>MALAKOI<small>STUDIO ADMIN</small></span></a>
    <p className="admin-overline">ACCESO PRIVADO</p><h1>{status === 'unavailable' ? 'Panel no disponible' : 'Bienvenido de nuevo'}</h1>
    <p className="admin-auth-description">{status === 'unavailable' ? 'Falta completar la configuración del panel.' : 'Ingresa con tu cuenta autorizada para gestionar la tienda.'}</p>
    {status === 'login' && <form className="admin-login-form" onSubmit={login}>
      <label>Correo electrónico<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" placeholder="nombre@correo.com" required /></label>
      <label>Contraseña<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Tu contraseña" required /></label>
      <button className="admin-login-button" type="submit" disabled={busy}>{busy ? 'Ingresando…' : 'Ingresar al panel'}<ArrowUpRight size={17} /></button>
    </form>}
    {error && <p className="admin-error" role="alert">{error}</p>}
    <p className="admin-auth-footnote"><ShieldCheck size={15} /> Acceso protegido para el equipo Malakoi</p>
  </section></main>;

  return <div className="admin-dashboard">
    <aside className="admin-sidebar">
      <a className="admin-dashboard-brand" href="/"><span className="admin-mark">M</span><span>MALAKOI<small>STUDIO ADMIN</small></span></a>
      <p className="admin-nav-label">ESPACIO DE TRABAJO</p>
      <nav className="admin-nav" aria-label="Administración"><button className={activeView === 'overview' ? 'is-active' : ''} type="button" onClick={() => setActiveView('overview')}><LayoutDashboard size={17} /> Resumen</button><button className={activeView === 'products' ? 'is-active' : ''} type="button" onClick={() => setActiveView('products')}><Package size={17} /> Productos</button><button className={activeView === 'offers' ? 'is-active' : ''} type="button" onClick={() => setActiveView('offers')}><Tag size={17} /> Precios y ofertas</button><button className={activeView === 'inventory' ? 'is-active' : ''} type="button" onClick={() => setActiveView('inventory')}><Boxes size={17} /> Inventario</button></nav>
      <div className="admin-sidebar-bottom"><div className="admin-security-note"><ShieldCheck size={16} /><span>Sesión segura<small>Acceso de administrador</small></span></div><div className="admin-user-row"><span className="admin-avatar">{(auth?.currentUser?.email || 'M').slice(0, 1).toUpperCase()}</span><span className="admin-user-copy"><strong>{auth?.currentUser?.email}</strong><small>Administrador</small></span><button type="button" className="admin-logout-icon" aria-label="Cerrar sesión" title="Cerrar sesión" onClick={logout} disabled={busy}><LogOut size={17} /></button></div></div>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><span>Malakoi <span aria-hidden="true">/</span> Administración</span><div className="admin-topbar-actions"><button type="button" className="admin-theme-toggle" onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')} aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'} title={theme === 'light' ? 'Modo oscuro' : 'Modo claro'}>{theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}<span>{theme === 'light' ? 'Modo oscuro' : 'Modo claro'}</span></button><span className="admin-session-chip"><span /> En línea</span></div></header>
      <main className="admin-content">
        <section className="admin-welcome"><div><p className="admin-overline">TIENDA ONLINE · ADMINISTRACIÓN</p><h1>Panel de control</h1><p>Gestiona productos, disponibilidad y precios de tu tienda.</p></div><div className="admin-welcome-icon"><Package size={25} /></div></section>
        {error && <p className="admin-error admin-dashboard-error" role="alert">{error}</p>}
        <AvailabilityPanel user={auth.currentUser} view={activeView} setView={setActiveView} />
        <footer className="admin-dashboard-footer"><ShieldCheck size={15} /> Los cambios se sincronizan con la tienda Malakoi.</footer>
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><Admin /></React.StrictMode>);
