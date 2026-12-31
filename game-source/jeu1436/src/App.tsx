import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { EmbedModal } from './components/EmbedModal';
import { HistoryModal } from './components/HistoryModal';
import { RulesModal } from './components/RulesModal';
import { RchatPile3DEngine } from './game/engine3d';
import { buildShareMessage } from './game/messages';
import { soundEngine } from './game/sound';
import { loadStats, recordRun, saveStats } from './game/storage';
import { CalloutEvent, HudSnapshot, StoredStats } from './game/types';

type ActiveModal = 'rules' | 'history' | 'embed' | null;

const INITIAL_HUD: HudSnapshot = {
  gameState: 'TITLE_MENU',
  score: 0,
  height: 0,
  combo: 0,
  bestComboThisRun: 0,
  perfectCount: 0,
  isNewRecord: false,
  lastRun: null,
  callout: null,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RchatPile3DEngine | null>(null);
  const calloutTimerRef = useRef<number | null>(null);

  const [stats, setStats] = useState<StoredStats>(() => {
    const loaded = loadStats();
    soundEngine.setMuted(loaded.muted);
    return loaded;
  });
  const statsRef = useRef<StoredStats>(stats);
  statsRef.current = stats;

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [activeCallout, setActiveCallout] = useState<CalloutEvent | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const showCallout = useCallback((ev: CalloutEvent) => {
    setActiveCallout(ev);
    if (calloutTimerRef.current !== null) {
      window.clearTimeout(calloutTimerRef.current);
    }
    calloutTimerRef.current = window.setTimeout(() => {
      setActiveCallout((curr) => (curr && curr.id === ev.id ? null : curr));
    }, 960);
  }, []);

  const handleGameOver = useCallback(
    (score: number, height: number, bestCombo: number, perfectCount: number) => {
      const { next, run, isNewRecord } = recordRun(
        statsRef.current,
        score,
        height,
        bestCombo,
        perfectCount
      );
      setStats(next);
      setHud((prev) => ({
        ...prev,
        isNewRecord,
        lastRun: run,
      }));
      engineRef.current?.setRecords(next.bestScore, next.bestHeight);

      // Emit score event for seamless embedding inside Rchat (chat.html)
      if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
        window.parent.postMessage(
          {
            type: 'rchat_pile_score',
            score,
            height,
            bestCombo,
            perfectCount,
          },
          window.location.origin
        );
      }
    },
    []
  );

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let engine: RchatPile3DEngine | null = null;
    try {
      engine = new RchatPile3DEngine(mount, {
        onHudUpdate: (snapshot) => {
          setHud((prev) => ({
            ...snapshot,
            isNewRecord: snapshot.gameState === 'GAME_OVER' ? prev.isNewRecord : snapshot.isNewRecord,
            lastRun: snapshot.gameState === 'GAME_OVER' ? prev.lastRun : null,
          }));
          if (snapshot.callout) {
            showCallout(snapshot.callout);
          }
        },
        onGameOver: handleGameOver,
        onContextLost: () => setWebglError(true),
      });
      engine.setRecords(statsRef.current.bestScore, statsRef.current.bestHeight);
      engineRef.current = engine;
    } catch {
      setWebglError(true);
      return;
    }

    const onResize = () => engine?.resize();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      if (calloutTimerRef.current !== null) {
        window.clearTimeout(calloutTimerRef.current);
      }
      engine?.dispose();
      engineRef.current = null;
    };
  }, [handleGameOver, showCallout]);

  const toggleMute = useCallback(() => {
    setStats((prev) => {
      const nextMuted = !prev.muted;
      soundEngine.setMuted(nextMuted);
      const next = { ...prev, muted: nextMuted };
      saveStats(next);
      return next;
    });
  }, []);

  // Global keyboard shortcuts (Space / Enter to drop or start, M to mute, Esc to close modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeModal) {
        setActiveModal(null);
        return;
      }

      if (activeModal) return;

      if (e.code === 'Space' || e.code === 'Enter') {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
          return;
        }
        e.preventDefault();
        if (e.repeat) return;
        engineRef.current?.handleAction();
      }

      if (e.key === 'm' || e.key === 'M') {
        toggleMute();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, toggleMute]);

  const handleResetHistory = () => {
    const next: StoredStats = {
      bestScore: 0,
      bestHeight: 0,
      bestCombo: 0,
      totalRuns: 0,
      muted: stats.muted,
      history: [],
    };
    saveStats(next);
    setStats(next);
    engineRef.current?.setRecords(0, 0);
  };

  const handleStartOrRestart = () => {
    setCopiedShare(false);
    setActiveCallout(null);
    setActiveModal(null);
    engineRef.current?.startGame();
  };

  const handleArenaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeModal) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (hud.gameState === 'PLAYING') {
      engineRef.current?.handleAction();
    }
  };

  const handleCopyShare = async () => {
    const text = buildShareMessage(hud.score, hud.height, hud.bestComboThisRun);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className="flex flex-col h-dvh w-full overflow-hidden bg-[#0b1221] text-slate-50 select-none">
      {/* Top Bar Contract: Brand — 3 text links — 1 primary action */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-8 px-5 sm:px-8 border-b border-white/8 bg-[#0a101d]">
        <span className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
          Rchat Pile
        </span>

        <nav className="flex items-center gap-5 sm:gap-7 text-sm font-medium text-slate-400">
          <button
            type="button"
            onClick={() => setActiveModal('rules')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
          >
            Règles
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('history')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
          >
            Historique
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('embed')}
            className="hidden sm:inline-block hover:text-white transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
          >
            Intégrer
          </button>
        </nav>

        <button
          type="button"
          onClick={handleStartOrRestart}
          className="px-4 py-2 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          {hud.gameState === 'TITLE_MENU' ? 'Jouer' : 'Rejouer'}
        </button>
      </header>

      {/* Main 3D Viewport */}
      <main className="relative flex-1 min-h-0 w-full overflow-hidden">
        {/* Isolated Three.js WebGL mount container */}
        <div
          ref={mountRef}
          onPointerDown={handleArenaPointerDown}
          className="absolute inset-0 w-full h-full"
          aria-label="Zone de jeu 3D Rchat Pile"
        />

        {webglError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0b1221] p-6 text-center">
            <div className="max-w-sm">
              <p className="font-display text-lg font-semibold text-white">
                Affichage 3D indisponible
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Ce navigateur a interrompu le rendu WebGL. Recharge la page pour relancer Rchat Pile.
              </p>
            </div>
          </div>
        )}

        {/* Quiet top-right sound toggle */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={stats.muted ? 'Activer le son' : 'Couper le son'}
          title={stats.muted ? 'Activer le son (M)' : 'Couper le son (M)'}
          className="absolute top-4 right-4 sm:top-5 sm:right-6 z-20 flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {stats.muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>

        {/* Quiet editorial record readout (desktop bottom-left) */}
        {stats.bestScore > 0 && hud.gameState !== 'GAME_OVER' && (
          <div className="pointer-events-none hidden lg:flex absolute bottom-6 left-8 z-10 items-center gap-2 text-xs text-slate-300/80 tabular-nums">
            <span>Record {stats.bestScore.toLocaleString('fr-FR')}</span>
            <span aria-hidden="true">·</span>
            <span>Hauteur {stats.bestHeight}</span>
            {stats.bestCombo >= 2 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Combo ×{stats.bestCombo}</span>
              </>
            )}
          </div>
        )}

        {/* Active Play HUD: minimal crisp score + floating callout */}
        {hud.gameState === 'PLAYING' && (
          <div className="pointer-events-none absolute top-5 sm:top-7 inset-x-0 z-10 flex flex-col items-center">
            <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-white tabular-nums drop-shadow-[0_2px_14px_rgba(2,6,23,0.65)]">
              {hud.score.toLocaleString('fr-FR')}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs font-medium text-slate-200/90 tabular-nums">
              <span>{hud.height} {hud.height > 1 ? 'bulles' : 'bulle'}</span>
              {hud.combo >= 2 && (
                <>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className="text-amber-300 font-semibold">Combo ×{hud.combo}</span>
                </>
              )}
            </div>

            {activeCallout && (
              <div
                key={activeCallout.id}
                className="mt-3 flex flex-col items-center animate-callout-pop"
              >
                <span
                  className={`font-display text-base sm:text-lg font-bold tracking-tight ${
                    activeCallout.tone === 'expand'
                      ? 'text-sky-300'
                      : 'text-amber-300'
                  }`}
                >
                  {activeCallout.text}
                </span>
                {activeCallout.subtext && (
                  <span className="text-xs font-semibold text-white/90 tabular-nums">
                    {activeCallout.subtext}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Title Screen overlay floating cleanly in upper viewport so 3D stack shines */}
        {hud.gameState === 'TITLE_MENU' && (
          <div className="absolute inset-x-0 top-0 z-20 flex flex-col items-center text-center px-6 pt-7 sm:pt-10 pointer-events-none animate-fade-in">
            <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.6rem)] font-bold leading-[1.06] tracking-tight text-white text-balance drop-shadow-[0_2px_16px_rgba(2,6,23,0.5)]">
              Empile les bulles en 3D
            </h1>
            <p className="mt-2.5 max-w-md text-sm sm:text-base leading-relaxed text-slate-200/90 text-balance">
              Touche l&apos;écran ou appuie sur Espace au bon moment. Quatre Parfaits d&apos;affilée élargissent la bulle.
            </p>
            <div className="mt-5 flex items-center gap-3 pointer-events-auto">
              <button
                type="button"
                onClick={handleStartOrRestart}
                className="px-7 py-3 text-sm sm:text-base font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 active:scale-[0.98] rounded-xl transition-all shadow-lg shadow-slate-950/40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
              >
                Jouer
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('embed')}
                className="sm:hidden px-4 py-3 text-sm font-medium text-slate-100 bg-slate-900/80 border border-white/12 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Intégrer
              </button>
            </div>
            {stats.bestScore > 0 && (
              <p className="mt-3.5 text-xs text-slate-300/85 tabular-nums">
                Record {stats.bestScore.toLocaleString('fr-FR')} pts · {stats.bestHeight} bulles
              </p>
            )}
          </div>
        )}

        {/* Quiet bottom hint on the very first drop */}
        {hud.gameState === 'PLAYING' && hud.height === 0 && (
          <div className="pointer-events-none absolute bottom-6 inset-x-0 z-10 flex justify-center">
            <span className="text-xs font-medium text-slate-200/85">
              Clique, touche l&apos;écran ou appuie sur Espace pour poser
            </span>
          </div>
        )}

        {/* Game Over compact bottom panel so the orbiting 3D tower stays clearly visible above! */}
        {hud.gameState === 'GAME_OVER' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-8 z-20 flex justify-center px-4 animate-fade-in">
            <div className="pointer-events-auto w-full max-w-md rounded-2xl bg-[#0e1628]/92 border border-white/12 p-5 sm:p-6 text-center shadow-2xl animate-modal-in">
              <div className="flex items-baseline justify-center gap-3">
                <span className="text-xs font-medium text-slate-400">
                  {hud.isNewRecord ? 'Nouveau record' : 'Score final'}
                </span>
                <span
                  className={`font-display text-4xl sm:text-5xl font-bold tracking-tight tabular-nums ${
                    hud.isNewRecord ? 'text-amber-300' : 'text-white'
                  }`}
                >
                  {hud.score.toLocaleString('fr-FR')}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-center gap-2.5 text-xs sm:text-sm text-slate-300 tabular-nums">
                <span>{hud.height} {hud.height > 1 ? 'bulles' : 'bulle'}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>Combo ×{hud.bestComboThisRun}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>Record {stats.bestScore.toLocaleString('fr-FR')}</span>
              </div>

              <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleStartOrRestart}
                  className="inline-flex flex-1 items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 active:scale-[0.99] rounded-xl transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  <RotateCcw className="h-4 w-4" />
                  Rejouer
                </button>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-100 hover:text-white bg-white/8 hover:bg-white/14 border border-white/12 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  {copiedShare ? (
                    <>
                      <Check className="h-4 w-4 text-amber-300" />
                      Copié pour Rchat
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copier pour Rchat
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Optional Modals */}
      {activeModal === 'rules' && <RulesModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'history' && (
        <HistoryModal
          stats={stats}
          onReset={handleResetHistory}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'embed' && <EmbedModal onClose={() => setActiveModal(null)} />}
    </div>
  );
}
