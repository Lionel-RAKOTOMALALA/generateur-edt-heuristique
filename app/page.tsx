'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { SolveStep } from '@/lib/minConflicts';
import { GROUPS } from '@/lib/minConflicts';
import ScheduleGrid from '@/components/ScheduleGrid';
import ControlPanel from '@/components/ControlPanel';
import StepInfo from '@/components/StepInfo';
import Legend from '@/components/Legend';
import AlgorithmInfo from '@/components/AlgorithmInfo';

const GROUP_BADGE: Record<string, string> = {
  G1: 'bg-blue-500',
  G2: 'bg-emerald-500',
  G3: 'bg-violet-500',
  G4: 'bg-amber-500',
  G5: 'bg-rose-500',
};

export default function Home() {
  const [steps, setSteps]             = useState<SolveStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying]     = useState(false);
  const [speed, setSpeed]             = useState(300);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<string | null>(null);
  const [filterGroup, setFilterGroup] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Lancer l'algorithme ──────────────────────────────────
  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError(null);
    setIsPlaying(false);
    setCurrentStep(0);
    if (intervalRef.current) clearInterval(intervalRef.current);

    try {
      const res  = await fetch('/api/solve', { method: 'POST' });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSteps(data.steps as SolveStep[]);
      setTimeout(() => setIsPlaying(true), 400);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Animation ────────────────────────────────────────────
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!isPlaying || steps.length === 0) return;

    intervalRef.current = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speed);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, speed, steps.length]);

  const step        = steps[currentStep] ?? null;
  const maxConflict = steps.length > 0 ? steps[0].conflictCount : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50">
      {/* ══ HEADER ══ */}
      <header className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white shadow-lg">
        <div className="max-w-screen-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
              🗓️ Générateur d&apos;Emploi du Temps
              <span className="ml-2 text-xs bg-white/20 px-2 py-0.5 rounded-full font-normal">
                Min-Conflits
              </span>
            </h1>
            <p className="text-blue-200 text-xs mt-0.5">
              UF-ENI — Aide à la décision &amp; Optimisation multi-critère · Méthodes heuristiques
            </p>
          </div>
          {step && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              step.conflictCount === 0
                ? 'bg-green-500/80 text-white'
                : 'bg-red-500/80 text-white animate-pulse'
            }`}>
              {step.conflictCount === 0 ? '✅' : '⚠️'}
              {step.conflictCount} conflit{step.conflictCount !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-4 py-5">
        {/* ══ FILTRE GROUPES ══ */}
        {step && (
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="text-xs text-gray-500 font-medium mr-1">Filtrer :</span>
            <button
              onClick={() => setFilterGroup(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filterGroup === null
                  ? 'bg-gray-800 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-300 hover:border-gray-400'
              }`}
            >
              Tous les groupes
            </button>
            {GROUPS.map(g => (
              <button
                key={g.id}
                onClick={() => setFilterGroup(filterGroup === g.id ? null : g.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  filterGroup === g.id
                    ? `${GROUP_BADGE[g.id]} text-white shadow-sm`
                    : 'bg-white text-gray-600 border border-gray-300 hover:border-gray-400'
                }`}
              >
                {g.name}
              </button>
            ))}
            {step.phase === 'solved' && (
              <span className="ml-auto text-green-600 font-bold text-sm flex items-center gap-1">
                🎉 Résolu en {step.iteration} itération{step.iteration !== 1 ? 's' : ''} !
              </span>
            )}
          </div>
        )}

        <div className="flex gap-5 items-start">
          {/* ══ PANNEAU GAUCHE ══ */}
          <aside className="w-72 flex-shrink-0 flex flex-col gap-4">
            <ControlPanel
              onGenerate={handleGenerate}
              loading={loading}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              speed={speed}
              setSpeed={setSpeed}
              currentStep={currentStep}
              totalSteps={steps.length}
              onStepChange={setCurrentStep}
              conflictCount={step?.conflictCount ?? 0}
              maxConflict={maxConflict}
            />
            {step && <StepInfo step={step} />}
            <AlgorithmInfo />
          </aside>

          {/* ══ CONTENU PRINCIPAL ══ */}
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            {step ? (
              <>
                <ScheduleGrid step={step} filterGroup={filterGroup} />
                <Legend />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-80 bg-white rounded-2xl border-2 border-dashed border-gray-300 text-center px-8">
                <div className="text-6xl mb-4">📅</div>
                <h2 className="text-xl font-bold text-gray-700 mb-2">
                  Prêt à générer l&apos;emploi du temps
                </h2>
                <p className="text-gray-500 text-sm max-w-sm mb-6">
                  Cliquez sur <strong>&quot;Générer l&apos;emploi du temps&quot;</strong> pour lancer
                  l&apos;algorithme Min-Conflits et visualiser sa résolution pas à pas.
                </p>
                <div className="grid grid-cols-3 gap-3 text-xs text-gray-500">
                  <div className="bg-gray-50 rounded-xl p-3 text-center">
                    <div className="text-2xl mb-1">👥</div>
                    <div className="font-semibold">5 Groupes</div>
                    <div className="text-gray-400">A, B, C, D, E</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 text-center">
                    <div className="text-2xl mb-1">👨‍🏫</div>
                    <div className="font-semibold">5 Professeurs</div>
                    <div className="text-gray-400">5 matières</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 text-center">
                    <div className="text-2xl mb-1">🏛️</div>
                    <div className="font-semibold">4 Salles</div>
                    <div className="text-gray-400">45 créneaux</div>
                  </div>
                </div>
                {error && (
                  <div className="mt-4 text-red-600 text-sm bg-red-50 border border-red-200 px-4 py-2 rounded-lg">
                    ❌ {error}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ══ FOOTER ══ */}
        <footer className="mt-8 text-center text-xs text-gray-400 pb-4">
          UF-ENI — Aide à la décision &amp; Optimisation multi-critère ·
          Méthodes heuristiques spécifiques : <strong>Min-Conflits (CSP)</strong> ·
          Next.js 14 + TypeScript + Tailwind CSS
        </footer>
      </main>
    </div>
  );
}
