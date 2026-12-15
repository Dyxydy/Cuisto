import { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import Logo from './Logo';

export default function Footer({ isOpen = false, onToggle }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Don't render anything if not mounted (for SSR safety) and footer is closed
  if (!isMounted && !isOpen) return null;

  return (
    <footer className={`footer-pro ${isOpen ? 'footer-open' : 'footer-closed'}`} role="contentinfo" style={{ display: isOpen || isMounted ? 'block' : 'none' }}>
      <div className="container">
        {/* Main Footer Content */}
        <div className="footer-main">
          <div className="row g-5">
            {/* Brand & Description */}
            <div className="col-lg-4 col-md-6">
              <div className="footer-brand">
                <Logo className="mb-3" />
                <p className="text-slate-500 text-sm leading-relaxed mb-4">
                  Cuist'O simplifie votre quotidien culinaire. Des recettes authentiques,
                  des menus organisés, une liste de courses automatique — tout pour cuisiner sereinement.
                </p>
                <div className="footer-badge d-flex align-items-center gap-2">
                  <span className="text-amber-500" aria-hidden="true">✦</span>
                  <span className="text-slate-400 text-xs">Fait avec passion pour les gourmets</span>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="col-lg-2 col-md-6">
              <h4 className="footer-title">Navigation</h4>
              <nav className="footer-nav" aria-label="Navigation principale">
                <a href="/" className="footer-link">Accueil</a>
                <a href="/recettes" className="footer-link">Recettes</a>
                <a href="/menus" className="footer-link">Menus</a>
                <a href="/courses" className="footer-link">Liste de courses</a>
              </nav>
            </div>

            {/* Légal & Support */}
            <div className="col-lg-3 col-md-6">
              <h4 className="footer-title">Légal & Support</h4>
              <nav className="footer-nav" aria-label="Légal et support">
                <a href="/mentions-legales" className="footer-link">Mentions légales</a>
                <a href="/confidentialite" className="footer-link">Confidentialité</a>
                <a href="/cgu" className="footer-link">CGU / CGV</a>
                <a href="/contact" className="footer-link">Contact & Support</a>
              </nav>
            </div>

            {/* Social */}
            <div className="col-lg-3 col-md-6">
              <h4 className="footer-title">Suivez-nous</h4>
              <div className="footer-social" role="list" aria-label="Réseaux sociaux">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="Instagram"
                  role="listitem"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="X (Twitter)"
                  role="listitem"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="YouTube"
                  role="listitem"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="LinkedIn"
                  role="listitem"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
            <p className="text-xs text-slate-400 m-0 text-center text-md-start">
              © 2025 Cuist'O. Tous droits réservés.
            </p>
            <p className="text-xs text-slate-400 m-0 text-center text-md-end">
              Développé par <span className="fw-semibold text-slate-500">SmileX</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}