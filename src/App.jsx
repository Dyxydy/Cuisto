import { useState } from 'react';
import { ChevronUp, ChevronDown, Sparkles } from 'lucide-react';
import Logo from './components/Logo';
import AuthButtons from './components/AuthButtons';
import ImageCarousel from './components/ImageCarousel';
import BackgroundPattern from './components/BackgroundPattern';
import Footer from './components/Footer';

function App() {
  const [footerOpen, setFooterOpen] = useState(false);

  return (
    <div className="app-shell d-flex flex-column min-vh-100">
      <BackgroundPattern />
      {/* Hero / Landing Section */}
      <section className="flex-grow-1 d-flex align-items-center justify-content-center py-5 px-3 px-md-5 relative">
        <div className="container-fluid container-lg">
          <div className="row g-0 align-items-center flex-lg-row-reverse">

            {/* Côté Image - Carrousel automatique */}
            <ImageCarousel />

            {/* Côté UI / Formulaire */}
            <div className="col-lg-6 order-lg-2 px-0 px-lg-5 py-4 py-lg-0">
              <div className="w-100 max-w-md mx-auto mx-lg-0">
                {/* Header Brand */}
                <header className="mb-5">
                  <div className="d-flex align-items-center justify-content-between">
                    <Logo />
                    {/* V0.1 Badge */}
                    <div className="version-badge d-flex align-items-center gap-1 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 animate-fade-in">
                      <Sparkles className="w-3 h-3 text-amber-500" aria-hidden="true" />
                      <span className="text-xs font-semibold text-amber-700">V0.1 lancée !</span>
                    </div>
                  </div>
                  <p className="mt-3 text-slate-500 text-sm font-medium uppercase tracking-wider">
                    Application culinaire professionnelle
                  </p>
                </header>

                {/* Headline */}
                <h1 className="display-4 font-serif-title font-bold text-slate-900 lh-tight mb-3">
                  Cuisiner <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded-2 font-semibold">n'a jamais</span> été aussi simple.
                </h1>
                <p className="text-slate-500 lead mb-5">
                  Découvrez, créez et partagez vos recettes. Organisez vos menus de la semaine comme un chef.
                </p>

                {/* Auth Buttons */}
                <AuthButtons />

                {/* Features */}
                <div className="mt-5 pt-4 border-top border-slate-100 d-flex flex-wrap gap-4">
                  <div className="d-flex align-items-center gap-2 text-slate-500 text-sm">
                    <span className="text-amber-500" aria-hidden="true">✦</span>
                    <span>Recettes illimitées</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 text-slate-500 text-sm">
                    <span className="text-amber-500" aria-hidden="true">✦</span>
                    <span>Menus hebdomadaires</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 text-slate-500 text-sm">
                    <span className="text-amber-500" aria-hidden="true">✦</span>
                    <span>Liste de courses auto</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Action Button to toggle footer */}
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
