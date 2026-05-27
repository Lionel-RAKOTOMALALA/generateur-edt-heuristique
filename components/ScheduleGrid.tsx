'use client';

import { SolveStep, DAYS, HOURS, GROUPS, PROFESSORS, ROOMS, slotToTime } from '@/lib/minConflicts';

// Tailwind classes par groupe (doit être statique pour que Tailwind les inclue)
const GROUP_STYLE: Record<string, { bg: string; border: string; text: string; badge: string }> = {
  G1: { bg: 'bg-blue-50',    border: 'border-blue-400',    text: 'text-blue-900',    badge: 'bg-blue-500'    },
  G2: { bg: 'bg-emerald-50', border: 'border-emerald-400', text: 'text-emerald-900', badge: 'bg-emerald-500' },
  G3: { bg: 'bg-violet-50',  border: 'border-violet-400',  text: 'text-violet-900',  badge: 'bg-violet-500'  },
  G4: { bg: 'bg-amber-50',   border: 'border-amber-400',   text: 'text-amber-900',   badge: 'bg-amber-500'   },
  G5: { bg: 'bg-rose-50',    border: 'border-rose-400',    text: 'text-rose-900',    badge: 'bg-rose-500'    },
};

interface Props {
  step: SolveStep;
  filterGroup?: string | null;
}

export default function ScheduleGrid({ step, filterGroup }: Props) {
  // Map slotIndex → events
  const slotMap = new Map<number, typeof step.events>();
  for (const ev of step.events) {
    if (filterGroup && ev.groupId !== filterGroup) continue;
    const list = slotMap.get(ev.assignment.slotIndex) ?? [];
    list.push(ev);
    slotMap.set(ev.assignment.slotIndex, list);
  }

  const conflictSet = new Set(step.conflictedIds);
  const isSolved    = step.phase === 'solved';

  return (
    <div className="bg-white rounded-2xl shadow border border-gray-200 overflow-hidden">
      {/* ── Barre de titre ── */}
      <div className="px-5 py-3 bg-gradient-to-r from-slate-50 to-gray-100 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">📅</span>
          <span className="font-semibold text-gray-700 text-sm">Emploi du Temps Hebdomadaire</span>
          {filterGroup && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${GROUP_STYLE[filterGroup].badge} text-white font-medium`}>
              {GROUPS.find(g => g.id === filterGroup)?.name}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">Étape {step.iteration}</span>
          <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
            isSolved
              ? 'bg-green-100 text-green-700 ring-1 ring-green-400'
              : step.conflictCount === 0
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700 ring-1 ring-red-300'
          }`}>
            {isSolved ? '✅' : step.conflictCount === 0 ? '✅' : '⚠️'}
            {step.conflictCount} conflit{step.conflictCount !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* ── Grille ── */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr>
              <th className="w-14 sticky left-0 z-10 bg-slate-100 border border-gray-200 text-gray-500 font-medium p-2 text-center">
                Heure
              </th>
              {DAYS.map(day => (
                <th key={day} className="bg-slate-100 border border-gray-200 text-gray-700 font-semibold p-2 text-center min-w-[130px]">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HOURS.map((hour, hi) => (
              <tr key={hour}>
                {/* Colonne heure */}
                <td className="sticky left-0 z-10 bg-slate-50 border border-gray-200 text-center text-gray-500 font-medium p-2 whitespace-nowrap">
                  {hour}:00
                </td>

                {/* Cellules jour */}
                {DAYS.map((_, di) => {
                  const slotIndex = di * HOURS.length + hi;
                  const cellEvents = slotMap.get(slotIndex) ?? [];

                  return (
                    <td
                      key={di}
                      className={`border border-gray-200 p-1 align-top h-[68px] ${
                        cellEvents.length > 0 ? '' : 'bg-gray-50/50'
                      }`}
                    >
                      <div className="flex flex-col gap-0.5">
                        {cellEvents.map(ev => {
                          const isConflict = conflictSet.has(ev.id);
                          const isCurrent  = ev.id === step.currentId;
                          const s          = GROUP_STYLE[ev.groupId];
                          const prof       = PROFESSORS.find(p => p.id === ev.professorId)!;
                          const room       = ROOMS.find(r => r.id === ev.assignment.roomId)!;
                          const groupName  = GROUPS.find(g => g.id === ev.groupId)?.name ?? ev.groupId;

                          return (
                            <div
                              key={ev.id}
                              className={[
                                'rounded-lg border-l-4 px-1.5 py-1 leading-snug transition-all duration-300',
                                isConflict
                                  ? 'bg-red-50 border-l-red-500 ring-1 ring-red-400 shadow-sm animate-pulse-conflict'
                                  : isCurrent
                                    ? `${s.bg} ${s.border} ring-2 ring-yellow-400 shadow-md scale-[1.02]`
                                    : `${s.bg} ${s.border}`,
                                isConflict ? 'text-red-800' : s.text,
                              ].join(' ')}
                            >
                              <div className="font-bold truncate">{ev.subject}</div>
                              <div className="opacity-70 truncate">{prof.name}</div>
                              <div className="flex items-center justify-between mt-0.5">
                                <span className="opacity-60">{room.name}</span>
                                <span className={`text-[9px] px-1 py-0.5 rounded-sm ${s.badge} text-white font-medium`}>
                                  {groupName}
                                </span>
                              </div>
                              {isConflict && (
                                <div className="text-[9px] text-red-600 font-semibold mt-0.5">⚠ CONFLIT</div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Pied de page ── */}
      {isSolved && (
        <div className="px-5 py-3 bg-green-50 border-t border-green-200 text-center">
          <span className="text-green-700 font-semibold text-sm">
            ✅ Emploi du temps valide — aucun conflit de professeur, salle ou groupe !
          </span>
        </div>
      )}
    </div>
  );
}
