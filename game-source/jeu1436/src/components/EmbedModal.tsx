import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';

interface EmbedModalProps {
  onClose: () => void;
}

const IFRAME_SNIPPET = `<iframe
  src="https://URL_DU_JEU"
  title="Rchat Pile"
  style="width: 100%; height: 520px; border: 0; border-radius: 12px;"
  allow="clipboard-write"
></iframe>`;

const LISTENER_SNIPPET = `window.addEventListener('message', (event) => {
  if (event.data?.type !== 'rchat_pile_score') return;
  const { score, height, bestCombo } = event.data;
  console.log('Score Rchat Pile :', score, height, bestCombo);
  // Tu peux ici pré-remplir le champ de message de Rchat
});`;

export function EmbedModal({ onClose }: EmbedModalProps) {
  const [copiedId, setCopiedId] = useState<'iframe' | 'listener' | null>(null);

  const handleCopy = async (id: 'iframe' | 'listener', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="embed-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl bg-[#131b2c] border border-white/10 p-6 shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <h2 id="embed-modal-title" className="font-display text-xl font-semibold text-white">
            Intégrer dans Rchat
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="pt-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <p className="text-sm font-medium text-slate-200">
                1. Intégration dans une fenêtre ou un onglet de chat.html
              </p>
              <button
                type="button"
                onClick={() => handleCopy('iframe', IFRAME_SNIPPET)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {copiedId === 'iframe' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-amber-300" />
                    Copié
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copier
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-950/70 border border-white/8 p-3.5 text-xs leading-relaxed font-mono text-sky-200">
              <code>{IFRAME_SNIPPET}</code>
            </pre>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <p className="text-sm font-medium text-slate-200">
                2. Récupérer le score à la fin de chaque partie
              </p>
              <button
                type="button"
                onClick={() => handleCopy('listener', LISTENER_SNIPPET)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {copiedId === 'listener' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-amber-300" />
                    Copié
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copier
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-950/70 border border-white/8 p-3.5 text-xs leading-relaxed font-mono text-slate-300">
              <code>{LISTENER_SNIPPET}</code>
            </pre>
          </div>

          <p className="text-xs leading-relaxed text-slate-400">
            Remplace <span className="font-mono text-slate-200">URL_DU_JEU</span> par le lien publié de ce jeu. Aucune base de données externe n&apos;est requise : les records restent enregistrés localement dans le navigateur de chaque joueur.
          </p>
        </div>
      </div>
    </div>
  );
}
