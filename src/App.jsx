import { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import Logo from './components/Logo';
import AuthButtons from './components/AuthButtons';
import ImageCarousel from './components/ImageCarousel';
import Footer from './components/Footer';
import ThemeToggle from './components/ThemeToggle';

function App() {
  const [footerOpen, setFooterOpen] = useState(false);

  return (
    <div className="app-shell d-flex flex-column min-vh-100">
      <section className="hero-section flex-grow-1 d-flex align-items-center justify-content-center py-5 px-3 px-md-5">
        <div className="christmas-snow" aria-hidden="true">{Array.from({ length: 28 }, (_, index) => <span key={index} style={{ left: `${(index * 37) % 100}%`, animationDelay: `${-(index % 9)}s`, animationDuration: `${7 + (index % 6)}s`, opacity: 0.35 + (index % 5) * 0.12 }} />)}</div>
        <div className="christmas-greeting" aria-label="Joyeux Noël">Joyeux Noël <span aria-hidden="true">✦</span></div>
        <div className="container-fluid container-lg">
          <div className="row g-0 align-items-center flex-lg-row-reverse">
            <ImageCarousel />
            <div className="col-lg-6 order-lg-2 px-0 px-lg-5 py-4 py-lg-0">
              <div className="hero-content w-100 mx-auto mx-lg-0">
                <header className="hero-header-block mb-5">
                  <div className="hero-header d-flex align-items-center justify-content-between gap-3">
                    <Logo />
                    <div className="hero-header-actions">
                      <ThemeToggle />
                      <span className="version-badge d-inline-flex align-items-center gap-2 px-3 py-1 rounded-full">
                        <span className="version-dot" aria-hidden="true" />
                        V1 lancée
                      </span>
                    </div>
                  </div>
                  <p className="hero-kicker mt-4 mb-0">Application culinaire professionnelle</p>
                </header>

                <h1 className="hero-title display-4 font-serif-title font-bold lh-tight mb-4">
                  Cuisiner n'a jamais été <span className="hero-title-accent">aussi simple.</span>
                </h1>
                <p className="hero-lead mb-5">
                  Découvrez, créez et partagez vos recettes. Organisez vos menus de la semaine comme un chef.
                </p>

                <AuthButtons />

                <div className="hero-features mt-5 pt-4 d-flex flex-wrap gap-4">
                  <div className="d-flex align-items-center gap-2 hero-feature"><span className="hero-feature-dot" aria-hidden="true" /><span>Recettes illimitées</span></div>
                  <div className="d-flex align-items-center gap-2 hero-feature"><span className="hero-feature-dot" aria-hidden="true" /><span>Menus hebdomadaires</span></div>
                  <div className="d-flex align-items-center gap-2 hero-feature"><span className="hero-feature-dot" aria-hidden="true" /><span>Liste de courses auto</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <button
        className="footer-fab"
        onClick={() => setFooterOpen(!footerOpen)}
        aria-label={footerOpen ? 'Masquer le pied de page' : 'Afficher le pied de page'}
        aria-expanded={footerOpen}
      >
        {footerOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        <span className="fab-tooltip">{footerOpen ? 'Masquer' : 'Pied de page'}</span>
      </button>

      <Footer isOpen={footerOpen} onToggle={() => setFooterOpen(!footerOpen)} />
    </div>
  );
}

export default App;


