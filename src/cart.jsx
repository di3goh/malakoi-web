import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Minus, Plus, Trash2 } from 'lucide-react';
import StoreHeader from './components/StoreHeader.jsx';
import StoreFooter from './components/StoreFooter.jsx';
import WhatsAppOrderForm from './components/WhatsAppOrderForm.jsx';
import useAvailability, { isAvailable } from './useAvailability.js';
import { products, lowerProducts, catalogProducts, getProductPricing } from './data/products.js';
import { clearBag, readBag, removeBagItem, updateBagQuantity } from './data/bag.js';
import { formatPrice, formatProductPrice, readCurrency, USD_RATE } from './data/currency.js';
import './styles.css';
import './cart.css';

const allProducts = [...catalogProducts, ...products, ...lowerProducts];
const getStoredUnitPrice = (item) => Number.parseFloat(String(item.price || '').replace(/[^\d.]/g, '')) || 0;

function CartPage() {
  const storeData = useAvailability();
  const availability = storeData.unavailable;
  const [bag, setBag] = useState(readBag);
  const [currency, setCurrency] = useState(readCurrency);
  const [orderOpen, setOrderOpen] = useState(false);
  const unavailable = bag.some((item) => !isAvailable(availability, item.name, item.color, item.size));
  const pricingFor = (item) => {
    const product = allProducts.find((entry) => entry.name === item.name);
    if (!product) return null;
    const variant = product.colors.find((color) => color.name === item.color);
    return getProductPricing(product, variant, storeData.prices);
  };
  const unitPrice = (item) => pricingFor(item)?.price ?? getStoredUnitPrice(item);
  const unitUsdPrice = (item) => {
    const pricing = pricingFor(item);
    return pricing ? (pricing.usdPrice == null ? pricing.price * USD_RATE : pricing.usdPrice) : (item.usdPrice == null ? getStoredUnitPrice(item) * USD_RATE : Number(item.usdPrice));
  };
  const subtotal = useMemo(() => bag.reduce((sum, item) => sum + unitPrice(item) * (Number(item.quantity) || 1), 0), [bag, storeData.prices]);
  const subtotalUsd = useMemo(() => bag.reduce((sum, item) => sum + unitUsdPrice(item) * (Number(item.quantity) || 1), 0), [bag, storeData.prices]);
  const formatItemTotal = (item) => {
    const quantity = Number(item.quantity) || 1;
    return formatProductPrice(unitPrice(item) * quantity, currency, unitUsdPrice(item) * quantity);
  };
  const formatSubtotal = () => currency === 'USD' ? `$ ${subtotalUsd.toFixed(2)}` : formatPrice(subtotal, currency);
  const removeItem = (index) => setBag(removeBagItem(index));
  const changeCurrency = (value) => {
    setCurrency(value);
    localStorage.setItem('malakoiCurrency', value);
  };

  return <>
    <StoreHeader active="cart" />
    <main id="contenido" className="cart-page" tabIndex={-1}>
      <nav className="cart-breadcrumb" aria-label="Ruta de navegación"><a href="/">Inicio</a><span aria-hidden="true">›</span><span>La bolsa</span></nav>
      <div className="cart-layout">
        <section className="cart-items" aria-label="Artículos en tu bolsa" aria-live="polite">
          <div className="cart-heading"><h1>La bolsa <span>{String(bag.length).padStart(2, '0')}</span></h1>{bag.length > 0 && <button className="cart-clear" type="button" onClick={() => setBag(clearBag())}><Trash2 size={14} /> Borrar todo</button>}</div>
          {bag.length ? bag.map((item, index) => <article className="cart-item" key={`${item.name}-${index}`}>
            <img src={item.image} alt="" loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
            <div className="cart-item-copy"><h2>{item.name}</h2><p>{[item.color && `Color: ${item.color}`, item.size && `Talla: ${item.size}`].filter(Boolean).join('  ·  ') || 'Prenda Malakoi'}</p></div>
            <div className="cart-item-actions"><strong>{formatItemTotal(item)}</strong><div className="cart-item-controls"><button className="cart-remove" type="button" onClick={() => removeItem(index)} aria-label={`Quitar ${item.name} de la bolsa`}><Trash2 size={16} /><span>Quitar</span></button><div className="cart-quantity" aria-label={`Cantidad de ${item.name}`}><button type="button" disabled={(Number(item.quantity) || 1) <= 1} onClick={() => setBag(updateBagQuantity(index, (Number(item.quantity) || 1) - 1))} aria-label={`Reducir cantidad de ${item.name}`}><Minus size={13} /></button><span>{String(Number(item.quantity) || 1).padStart(2, '0')}</span><button type="button" onClick={() => setBag(updateBagQuantity(index, (Number(item.quantity) || 1) + 1))} aria-label={`Aumentar cantidad de ${item.name}`}><Plus size={13} /></button></div></div></div>
          </article>) : <div className="cart-empty"><h2>Tu bolsa está esperando una nueva prenda.</h2><a href="/catalogo.html">Explorar catálogo <span aria-hidden="true">→</span></a></div>}
        </section>
        <aside className="cart-summary" aria-label="Resumen del pedido">
          <div className="cart-summary-heading"><h2>Resumen</h2><label>Moneda<select value={currency} onChange={(event) => changeCurrency(event.target.value)} aria-label="Elegir moneda"><option value="PEN">PEN · S/</option><option value="USD">USD · $</option></select></label></div>
          <div className="cart-summary-card">
          <div className="cart-summary-row"><span>Prendas</span><span>{bag.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0)}</span></div>
          <div className="cart-summary-row"><span>Subtotal</span><span>{formatSubtotal()}</span></div>
          <div className="cart-summary-row"><span>Envío</span><span>A coordinar</span></div>
          <div className="cart-summary-total"><strong>Total referencial</strong><strong>{formatSubtotal()}</strong></div>
          </div>
          {unavailable && <p>Una prenda de tu bolsa ya no está disponible. Retírala para continuar.</p>}
          {bag.length > 0 && <button type="button" className="cart-checkout" disabled={unavailable} onClick={() => setOrderOpen(true)}>Continuar por WhatsApp</button>}
          <div className="cart-payment-methods"><p>Métodos de pago</p><div className="cart-payment-logos"><span><img src="/yape.svg" alt="Yape" /></span><span><img src="/visa.svg" alt="Visa" /></span><span><img src="/mastercard.svg" alt="Mastercard" /></span></div><small>El pago se coordina por WhatsApp.</small></div>
        </aside>
      </div>
    </main>
    <StoreFooter />
    {orderOpen && !unavailable && <WhatsAppOrderForm onClose={() => setOrderOpen(false)} currency={currency} item={{ subtotalPen: subtotal, subtotalUsd, total: formatSubtotal() }} items={bag.map((entry) => ({ name: entry.name, color: entry.color, size: entry.size, quantity: Number(entry.quantity) || 1, total: formatItemTotal(entry) }))} />}
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><CartPage /></React.StrictMode>);
