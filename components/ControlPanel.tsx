'use client';

interface Props {
  onGenerate:   () => void;
  loading:      boolean;
  isPlaying:    boolean;
  setIsPlaying: (v: boolean) => void;
  speed:        number;
  setSpeed:     (v: number) => void;
  currentStep:  number;
  totalSteps:   number;
  onStepChange: (v: number) => void;
  conflictCount: number;
  maxConflict:   number;
}

export default function ControlPanel({
  onGenerate, loading, isPlaying, setIsPlaying,
  speed, setSpeed, currentStep, totalSteps, onStepChange,
  conflictCount, maxConflict,
}: Props) {
  const progress = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : 0;
  const conflictProgress = maxConflict > 0 ? ((maxConflict - conflictCount) / maxConflict) * 100 : 100;

  return (
    <div className="bg-white rounded-2xl shadow border border-gray-200 p-5 space-y-5">
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Contrôles</h2>

        {/* ── Bouton Générer ── */}
        <button
          onClick={onGenerate}
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm active:scale-95"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              Calcul en cours…
            </span>
          ) : (
            '🚀 Générer l\'emploi du temps'
          )}
        </button>
      </div>

      {totalSteps > 0 && (
        <>
          {/* ── Barre de progression conflits ── */}
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Résolution des conflits</span>
              <span className={conflictCount === 0 ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                {conflictCount} restant{conflictCount !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  conflictCount === 0 ? 'bg-green-500' : 'bg-gradient-to-r from-red-500 via-orange-400 to-yellow-400'
                }`}
                style={{ width: `${conflictProgress}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
              <span>0 ({maxConflict} au départ)</span>
              <span>{Math.round(conflictProgress)}% résolu</span>
            </div>
          </div>

          {/* ── Contrôles lecture ── */}
          <div className="flex gap-2">
            <button
              onClick={() => onStepChange(0)}
              title="Début"
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors"
            >
              ⏮
            </button>
            <button
              onClick={() => onStepChange(Math.max(0, currentStep - 1))}
              title="Précédent"
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors"
            >
              ◀
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex-1 py-2 px-3 rounded-lg font-semibold text-sm transition-all ${
                isPlaying
                  ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                  : 'bg-green-100 text-green-800 hover:bg-green-200'
              }`}
            >
              {isPlaying ? '⏸ Pause' : '▶ Lecture'}
            </button>
            <button
              onClick={() => onStepChange(Math.min(totalSteps - 1, currentStep + 1))}
              title="Suivant"
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors"
            >
              ▶
            </button>
            <button
              onClick={() => onStepChange(totalSteps - 1)}
              title="Fin"
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors"
            >
              ⏭
            </button>
          </div>

          {/* ── Slider étape ── */}
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Étape {currentStep + 1} / {totalSteps}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={totalSteps - 1}
              value={currentStep}
              onChange={e => onStepChange(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* ── Vitesse ── */}
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Vitesse d&apos;animation</span>
              <span className="font-medium">{speed} ms/étape</span>
            </div>
            <input
              type="range"
              min={80}
              max={800}
              step={40}
              value={speed}
              onChange={e => setSpeed(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
              <span>⚡ Rapide</span>
              <span>🐢 Lent</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
