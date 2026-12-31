import { X } from 'lucide-react';

interface RulesModalProps {
  onClose: () => void;
}

export function RulesModal({ onClose }: RulesModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-[#131b2c] border border-white/10 p-6 shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <h2 id="rules-modal-title" className="font-display text-xl font-semibold text-white">
            Comment jouer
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

        <ol className="pt-5 space-y-4 text-sm leading-relaxed text-slate-300">
          <li className="flex gap-3">
            <span className="font-display font-semibold text-sky-300 tabular-nums shrink-0">01.</span>
            <span>
              Clique, touche l&apos;écran ou appuie sur <strong className="font-semibold text-white">Espace</strong> pour poser la bulle en mouvement sur la précédente.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-display font-semibold text-sky-300 tabular-nums shrink-0">02.</span>
            <span>
              Tout ce qui dépasse est découpé : la bulle suivante devient plus étroite et le rythme accélère doucement.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-display font-semibold text-amber-300 tabular-nums shrink-0">03.</span>
            <span>
              Aligne parfaitement pour déclencher un <strong className="font-semibold text-amber-200">Parfait</strong> et multiplier tes points. Quatre Parfaits de suite élargissent à nouveau ta bulle.
            </span>
          </li>
        </ol>

        <div className="mt-6 pt-4 border-t border-white/8 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Compris
          </button>
        </div>
      </div>
    </div>
  );
}
