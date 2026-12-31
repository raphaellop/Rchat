import { Trash2, X } from 'lucide-react';
import { StoredStats } from '../game/types';

interface HistoryModalProps {
  stats: StoredStats;
  onReset: () => void;
  onClose: () => void;
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function HistoryModal({ stats, onReset, onClose }: HistoryModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-[#131b2c] border border-white/10 p-6 shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <h2 id="history-modal-title" className="font-display text-xl font-semibold text-white">
            Historique local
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

        <div className="grid grid-cols-3 gap-4 py-5 border-b border-white/10">
          <div>
            <p className="text-xs text-slate-400">Record</p>
            <p className="font-display text-2xl font-semibold text-amber-300 tabular-nums mt-0.5">
              {stats.bestScore.toLocaleString('fr-FR')}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Meilleure hauteur</p>
            <p className="font-display text-2xl font-semibold text-white tabular-nums mt-0.5">
              {stats.bestHeight}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Meilleur combo</p>
            <p className="font-display text-2xl font-semibold text-sky-300 tabular-nums mt-0.5">
              ×{stats.bestCombo}
            </p>
          </div>
        </div>

        <div className="pt-4">
          {stats.history.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Aucune partie enregistrée pour l&apos;instant. Lance une partie pour voir tes scores ici.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-white/8">
                    <th className="py-2 font-medium">Heure</th>
                    <th className="py-2 font-medium text-right">Score</th>
                    <th className="py-2 font-medium text-right">Bulles</th>
                    <th className="py-2 font-medium text-right">Combo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6 tabular-nums">
                  {stats.history.map((run) => (
                    <tr key={run.id} className="text-slate-200">
                      <td className="py-2.5 text-slate-400">{formatDate(run.playedAt)}</td>
                      <td className="py-2.5 text-right font-semibold text-white">
                        {run.score.toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2.5 text-right text-slate-300">{run.height}</td>
                      <td className="py-2.5 text-right text-sky-300">
                        {run.bestCombo > 0 ? `×${run.bestCombo}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {stats.history.length > 0 && (
            <div className="mt-5 pt-4 border-t border-white/8 flex items-center justify-between">
              <p className="text-xs text-slate-400 tabular-nums">
                {stats.totalRuns} {stats.totalRuns > 1 ? 'parties jouées' : 'partie jouée'}
              </p>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-red-300 hover:bg-red-500/10 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Effacer l&apos;historique
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
