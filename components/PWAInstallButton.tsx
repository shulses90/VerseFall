import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { Language } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  language: Language;
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Suppress automatically when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const label =
    language === 'fr'
      ? isInstallable
        ? 'Installer l\'App'
        : 'App Android / PWA'
      : isInstallable
        ? 'Install App'
        : 'Install PWA';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        data-testid="pwa-install-btn"
        className={
          variant === 'full'
            ? 'w-full inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] bg-obsidian-850 hover:bg-obsidian-800 border border-brass-400/45 text-brass-200 text-sm font-medium transition-colors'
            : 'inline-flex items-center gap-2 px-3.5 h-10 bg-obsidian-900/90 hover:bg-obsidian-850 border border-brass-400/45 text-brass-200 text-xs font-mono transition-colors whitespace-nowrap'
        }
      >
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 text-brass-400 shrink-0" aria-hidden="true" />
        ) : (
          <Smartphone className="w-3.5 h-3.5 text-brass-400 shrink-0" aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'fr' ? 'Installer Versefall' : 'Install Versefall'}
          className="fixed inset-0 z-50 bg-obsidian-950/90 flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md bg-obsidian-900 border border-brass-400/45 p-6 animate-panel-in text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono text-brass-400">
                  Android · iOS · Desktop PWA
                </p>
                <h3 className="font-display text-xl font-semibold text-slate-100 mt-0.5">
                  {language === 'fr'
                    ? 'Installer Versefall en App'
                    : 'Install Versefall App'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={language === 'fr' ? 'Fermer' : 'Close'}
                className="w-9 h-9 inline-flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-300 leading-relaxed border-y border-slate-800 py-4">
              {isIOS ? (
                <>
                  <p>
                    {language === 'fr'
                      ? '1. Touchez le bouton Partager dans la barre Safari.'
                      : '1. Tap the Share button in the Safari toolbar.'}
                  </p>
                  <p>
                    {language === 'fr'
                      ? '2. Sélectionnez « Sur l\'écran d\'accueil » pour jouer en plein écran.'
                      : '2. Tap "Add to Home Screen" to launch Versefall fullscreen.'}
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong className="text-brass-200">Android (Chrome) :</strong>{' '}
                    {language === 'fr'
                      ? 'Ouvrez le menu ⋮ en haut à droite puis touchez « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».'
                      : 'Open the Chrome menu (⋮) and tap "Install app" or "Add to Home screen".'}
                  </p>
                  <p>
                    <strong className="text-brass-200">PC / Mac (Chrome / Edge) :</strong>{' '}
                    {language === 'fr'
                      ? 'Cliquez sur l\'icône d\'installation dans la barre d\'adresse pour lancer Versefall en fenêtre dédiée hors-ligne.'
                      : 'Click the install icon in the browser address bar to launch Versefall as a standalone offline app.'}
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full py-2.5 min-h-[42px] bg-brass-400 hover:bg-brass-300 text-obsidian-950 font-semibold text-xs tracking-wide transition-colors"
            >
              {language === 'fr' ? 'Compris' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default PWAInstallButton;
