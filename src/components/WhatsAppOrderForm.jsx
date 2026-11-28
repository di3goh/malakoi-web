import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import departments from '../data/peru-departments.json';
import provinces from '../data/peru-provinces.json';
import districts from '../data/peru-districts.json';
import { formatPrice, USD_RATE } from '../data/currency.js';
import './whatsapp-order.css';

const shippingRates = { AMAZONAS: 24, ANCASH: 19, APURIMAC: 24, AREQUIPA: 17, AYACUCHO: 16, CAJAMARCA: 17, CUSCO: 20, HUANCAVELICA: 15, HUANUCO: 15, ICA: 15, JUNIN: 15, 'LA LIBERTAD': 15, LAMBAYEQUE: 15, LORETO: 26, 'MADRE DE DIOS': 24, MOQUEGUA: 24, PASCO: 19, PIURA: 18, PUNO: 24, 'SAN MARTIN': 19, TACNA: 24, TUMBES: 24, UCAYALI: 20 };

function LocationPicker({ label, value, options, disabled, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const matches = options.filter((option) => normalize(option.label).includes(normalize(query)));
  return <div className="location-picker"><span className="location-picker-label">{label}</span>
    <button type="button" className="location-picker-trigger" disabled={disabled} onClick={() => { setQuery(''); setOpen(true); }} aria-haspopup="dialog">{options.find((option) => option.value === value)?.label || `Selecciona ${label.toLowerCase()}`}<span aria-hidden="true">⌄</span></button>
    {open && <div className="location-picker-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><section className="location-picker-panel" role="dialog" aria-modal="true" aria-label={`Seleccionar ${label.toLowerCase()}`} onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(false); } if (event.key === 'Tab') { const controls = [...event.currentTarget.querySelectorAll('button, input')]; if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); } else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); } } }}>
      <div className="location-picker-heading"><strong>Selecciona {label.toLowerCase()}</strong><button type="button" aria-label="Cerrar selector" onClick={() => setOpen(false)}><X size={20} /></button></div>
      <input autoFocus type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Buscar ${label.toLowerCase()}`} aria-label={`Buscar ${label.toLowerCase()}`} />
      <div className="location-picker-options">{matches.length ? matches.map((option) => <button type="button" key={option.value} onClick={() => { onChange(option.value); setOpen(false); }}>{option.label}{option.value === value && <span aria-hidden="true">✓</span>}</button>) : <p>No se encontraron resultados.</p>}</div>
    </section></div>}
  </div>;
}

export default function WhatsAppOrderForm({ item, items, currency, onClose }) {
  const orderItems = items || [item];
  const order = item;
  const dialog = useRef(null);
  const [departmentId, setDepartmentId] = useState('');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [payment, setPayment] = useState('Yape');
  const departmentName = departments.ubigeo_departamentos.find((entry) => String(entry.id) === departmentId)?.departamento;
  const isLima = (departmentName === 'LIMA' && province === 'LIMA') || departmentName === 'CALLAO';
  const shippingRate = !province ? undefined : isLima ? 13 : departmentName === 'LIMA' ? 15 : shippingRates[departmentName];
  const freeShipping = shippingRate != null && item.subtotalPen >= (isLima ? 300 : 350);
  const shipping = freeShipping ? 0 : shippingRate;
  const shippingLabel = shipping == null ? 'A coordinar' : shipping === 0 ? 'Gratis' : formatPrice(shipping, currency);
  const totalLabel = shipping == null ? `${item.total} + envío a coordinar` : currency === 'USD' ? `$ ${(item.subtotalUsd + shipping * USD_RATE).toFixed(2)}` : formatPrice(item.subtotalPen + shipping, currency);
  const provinceId = provinces.ubigeo_provincias.find((entry) => String(entry.departamento_id) === departmentId && entry.provincia === province)?.id;
  useEffect(() => {
    const previousFocus = document.activeElement;
    dialog.current?.querySelector('input')?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const elements = [...dialog.current.querySelectorAll('button, input, select, textarea')].filter((element) => !element.disabled);
      if (event.shiftKey && document.activeElement === elements[0]) { event.preventDefault(); elements.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === elements.at(-1)) { event.preventDefault(); elements[0].focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); previousFocus?.focus(); };
  }, [onClose]);

  const submit = (event) => {
    event.preventDefault();
    if (!departmentId || !province || !district) return;
    const data = new FormData(event.currentTarget);
    const paid = payment === 'Yape' && event.nativeEvent.submitter?.value === 'paid';
    const department = departments.ubigeo_departamentos.find((entry) => String(entry.id) === departmentId)?.departamento;
    const itemLines = orderItems.map((entry) => `• ${entry.name}${entry.color ? ` · Color: ${entry.color}` : ''}${entry.size ? ` · Talla: ${entry.size}` : ''} · Cantidad: ${entry.quantity} · ${entry.total}`).join('\n');
    const text = `Hola Malakoi, quiero hacer este pedido:\n\n${itemLines}\nSubtotal: ${order.total}\nEnvío: ${shippingLabel}\nTotal referencial: ${totalLabel}\nMoneda: ${currency}\nMétodo de pago: ${payment}${payment === 'Débito / crédito' ? ' (adicional 5%, a coordinar)' : ''}\nEstado del pago: ${paid ? 'Pago informado, pendiente de verificación. Enviaré el comprobante por este chat.' : 'Pendiente de pago, a coordinar.'}\n\nDatos de envío\nNombre: ${data.get('firstName')} ${data.get('lastName')}\nDocumento: ${data.get('documentType')} ${data.get('documentNumber')}\nTeléfono: ${data.get('phone')}\nDirección: ${data.get('address')}\nReferencia: ${data.get('reference') || 'No indicada'}\nDistrito: ${district}\nProvincia: ${province}\nDepartamento: ${department}`;
    window.open(`https://wa.me/51906575746?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return createPortal(<div className="whatsapp-order-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section ref={dialog} className="whatsapp-order-dialog" role="dialog" aria-modal="true" aria-labelledby="whatsapp-order-title">
      <header className="whatsapp-order-header"><div><p>{items ? 'TU BOLSA' : 'COMPRA DIRECTA'}</p><h2 id="whatsapp-order-title">Tu pedido por WhatsApp</h2></div><button type="button" onClick={onClose} aria-label="Cerrar formulario"><X size={20} /></button></header>
      <div className="whatsapp-order-summary">{orderItems.map((entry, index) => <div className="whatsapp-order-item" key={`${entry.name}-${index}`}><strong>{entry.name}</strong><span>{[entry.color, entry.size && `Talla ${entry.size}`, `Cantidad ${entry.quantity}`].filter(Boolean).join(' · ')}</span><span>{entry.total}</span></div>)}<span>Subtotal: {order.total}</span><span>Envío: {shippingLabel}</span><strong>Total referencial: {totalLabel}</strong></div>
      <form onSubmit={submit}>
        <h3>Datos de envío</h3>
        <div className="whatsapp-order-fields">
          <label>Nombre<input name="firstName" autoComplete="given-name" required /></label>
          <label>Apellido<input name="lastName" autoComplete="family-name" required /></label>
          <label>Documento<select name="documentType" defaultValue="DNI"><option>DNI</option><option>Carné de extranjería</option><option>Pasaporte</option></select></label>
          <label>N.º de documento<input name="documentNumber" required /></label>
          <label className="wide">Teléfono<input name="phone" type="tel" autoComplete="tel" required /></label>
          <label className="wide">Dirección<input name="address" autoComplete="street-address" required /></label>
          <label className="wide">Referencia de dirección <span>(opcional)</span><input name="reference" /></label>
          <LocationPicker label="Departamento" value={departmentId} options={departments.ubigeo_departamentos.map((entry) => ({ value: String(entry.id), label: entry.departamento }))} onChange={(value) => { setDepartmentId(value); setProvince(''); setDistrict(''); }} />
          <LocationPicker label="Provincia" value={province} disabled={!departmentId} options={provinces.ubigeo_provincias.filter((entry) => String(entry.departamento_id) === departmentId).map((entry) => ({ value: entry.provincia, label: entry.provincia }))} onChange={(value) => { setProvince(value); setDistrict(''); }} />
          <div className="wide"><LocationPicker label="Distrito" value={district} disabled={!province} options={districts.ubigeo_distritos.filter((entry) => entry.provincia_id === provinceId).map((entry) => ({ value: entry.distrito, label: entry.distrito }))} onChange={setDistrict} /></div>
        </div>
        <fieldset className="whatsapp-payment"><legend>Método de pago</legend>{['Yape', 'Transferencia', 'Débito / crédito'].map((method) => <label key={method}><input type="radio" name="payment" checked={payment === method} onChange={() => setPayment(method)} /><span>{method}{method === 'Débito / crédito' && <small> · adicional 5%, a coordinar por WhatsApp</small>}</span></label>)}<p>{payment === 'Yape' ? 'El pago se verifica por WhatsApp. Si ya pagaste, adjunta tu comprobante en el chat.' : 'El pago se coordina por WhatsApp.'}</p></fieldset>
        {payment === 'Yape' && shipping != null && <div className="yape-payment"><img src="/yape-qr.png" alt="Código QR de Yape de Eduard Anthony Flores Guzman" /><p>Monto a pagar en soles</p><strong>{formatPrice(item.subtotalPen + shipping, 'PEN')}</strong><small>Incluye tus prendas y el envío.</small><ol><li>Abre Yape desde tu celular.</li><li>Escanea el código QR o ingresa el número 932 679 421.</li><li>Verifica que el destinatario sea Eduard Anthony Flores Guzman.</li><li>Envía el monto exacto de tu pedido.</li><li>Regresa a esta página y pulsa «Ya pagué» para continuar a WhatsApp.</li><li>Adjunta tu comprobante de pago en el chat.</li></ol><small>El pago se verificará manualmente antes de confirmar el envío.</small></div>}
        {payment === 'Yape' && !province && <p className="yape-note">Selecciona tu ubicación para calcular el envío y mostrar el monto a pagar.</p>}
        {payment === 'Yape' && shipping == null && province && <p className="yape-note">El costo de envío está pendiente de confirmar. Coordina el total por WhatsApp antes de pagar.</p>}
        {payment === 'Yape' && shipping != null && <button className="whatsapp-order-submit" type="submit" name="paymentStatus" value="paid" disabled={!departmentId || !province || !district}>Ya pagué · enviar comprobante</button>}
        <button className="whatsapp-order-submit whatsapp-order-secondary" type="submit" name="paymentStatus" value="pending" disabled={!departmentId || !province || !district}>{payment === 'Yape' ? 'Pagaré después · continuar a WhatsApp' : 'Continuar a WhatsApp'}</button>
      </form>
    </section>
  </div>, document.body);
}
