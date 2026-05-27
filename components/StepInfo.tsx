'use client';

import { SolveStep, GROUPS, PROFESSORS, ROOMS, slotToTime, DAYS } from '@/lib/minConflicts';

interface Props {
  step: SolveStep;
}

const PHASE_STYLE = {
  init:   'bg-blue-50  border-blue-300  text-blue-800',
  moving: 'bg-white    border-gray-200  text-gray-800',
  solved: 'bg-green-50 border-green-300 text-green-800',
};

export default function StepInfo({ step }: Props) {
  const currentEvent = step.currentId
    ? step.events.find(e => e.id === step.currentId)
    : null;

  const prof  = currentEvent ? PROFESSORS.find(p => p.id === currentEvent.professorId) : null;
  const group = currentEvent ? GROUPS.find(g => g.id === currentEvent.groupId) : null;
  const room  = currentEvent ? ROOMS.find(r => r.id === currentEvent.assignment.roomId) : null;
  const t     = currentEvent ? slotToTime(currentEvent.assignment.slotIndex) : null;

  return (
    <div className={`rounded-2xl border shadow-sm p-4 transition-colors ${PHASE_STYLE[step.phase]}`}>
      {/* Titre phase */}
      <h3 className="text-xs font-bold uppercase tracking-widest mb-3 opacity-60">
        {step.phase === 'solved' ? '✅ Résolu' : step.phase === 'init' ? '🎲 Initialisation' : '⚙️ En cours…'}
      </h3>

      {/* Grand compteur de conflits */}
      <div className={`rounded-xl py-4 text-center mb-3 transition-all ${
        step.conflictCount === 0
          ? 'bg-green-100'
          : step.conflictCount <= 5
            ? 'bg-yellow-50'
            : 'bg-red-50'
      }`}>
        <div className={`text-5xl font-black tabular-nums ${
          step.conflictCount === 0 ? 'text-green-600' : 'text-red-600'
        }`}>
          {step.conflictCount}
        </div>
        <div className="text-sm font-medium mt-1 text-gray-600">
          conflit{step.conflictCount !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Description */}
      <p className="text-xs leading-relaxed mb-3">{step.description}</p>

      {/* Détail du déplacement en cours */}
      {currentEvent && prof && group && room && t && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-xs space-y-1">
          <div className="font-bold text-yellow-800 mb-1">Cours déplacé :</div>
          <div className="flex items-center gap-2">
            <span className="text-yellow-600">📚</span>
            <span><strong>{currentEvent.subject}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-yellow-600">👤</span>
            <span>{prof.name} → {group.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-yellow-600">📍</span>
            <span>{DAYS[t.day]} {t.hour}:00 — {room.name}</span>
          </div>
        </div>
      )}

      {/* Explication pédagogique */}
      {step.phase === 'moving' && (
        <div className="mt-3 bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-800">
          <p className="font-bold mb-1">Principe Min-Conflits :</p>
          <ol className="list-decimal list-inside space-y-0.5 text-blue-700">
            <li>Sélectionner aléatoirement un cours en conflit</li>
            <li>Évaluer tous les créneaux possibles</li>
            <li>Choisir celui qui minimise les conflits</li>
          </ol>
        </div>
      )}

      {step.phase === 'solved' && (
        <div className="mt-3 bg-green-100 border border-green-300 rounded-xl p-3 text-xs text-green-800 text-center">
          <div className="text-2xl mb-1">🎉</div>
          <strong>Solution trouvée en {step.iteration} itération{step.iteration !== 1 ? 's' : ''} !</strong>
        </div>
      )}
    </div>
  );
}
