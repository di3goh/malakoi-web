import React from 'react';
import { SocialLinks } from './StoreHeader.jsx';

export default function StoreFooter() {
  return <footer className="site-footer">
    <div className="site-footer-main">
        <section className="site-footer-column site-footer-branding" aria-label="Malakoi">
        <a className="brand" href="/" aria-label="Malakoi, inicio"><img src="/imagen_2026-10-02_215000798-Photoroom.png" alt="Malakoi" /></a>
        <p>Te amo, pero escojo Malakoi.</p>
      </section>
      <nav className="site-footer-column" aria-label="Explora Malakoi">
        <h2>Explora</h2><a href="/catalogo.html">Catálogo</a><a href="/carrito.html">Bolsa</a><a href="/contacto.html">Preguntas frecuentes</a>
      </nav>
      <section className="site-footer-column" aria-label="Información legal">
        <h2>Legal</h2><span className="footer-legal-pending">Términos y condiciones <small>Próximamente</small></span><span className="footer-legal-pending">Política de privacidad <small>Próximamente</small></span>
        <div className="footer-claims-placeholder"><img src="/libro-reclamaciones.png" alt="Libro de reclamaciones" /><span>Próximamente</span></div>
      </section>
        <section className="site-footer-column site-footer-contact">
        <h2>Contacto</h2><p>¿Tienes una pregunta o necesitas ayuda?</p><a href="tel:+51906575746"><strong>+51 906 575 746</strong></a>
        <SocialLinks className="site-footer-social" />
      </section>
    </div>
    <div className="site-footer-bottom"><span aria-hidden="true">MALAKOI</span></div>
  </footer>;
}
