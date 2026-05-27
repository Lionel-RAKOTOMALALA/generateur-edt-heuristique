'use client';

import { GROUPS, PROFESSORS, ROOMS, COURSE_SUBJECTS } from '@/lib/minConflicts';

const GROUP_BADGE: Record<string, string> = {
  G1: 'bg-blue-500',
  G2: 'bg-emerald-500',
  G3: 'bg-violet-500',
  G4: 'bg-amber-500',
  G5: 'bg-rose-500',
};

const GROUP_HEADER: Record<string, string> = {
  G1: 'bg-blue-100 text-blue-800 border-blue-300',
  G2: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  G3: 'bg-violet-100 text-violet-800 border-violet-300',
  G4: 'bg-amber-100 text-amber-800 border-amber-300',
  G5: 'bg-rose-100 text-rose-800 border-rose-300',
};

const GROUP_BG: Record<string, string> = {
  G1: 'bg-blue-50 border-blue-200',
  G2: 'bg-emerald-50 border-emerald-200',
  G3: 'bg-violet-50 border-violet-200',
  G4: 'bg-amber-50 border-amber-200',
  G5: 'bg-rose-50 border-rose-200',
};

export default function Legend() {
  return (
    <div className="bg-white rounded-2xl shadow border border-gray-200 p-4 text-xs space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Légende & Données</h3>

      {/* ── Couleurs des groupes ── */}
      <div>
        <p className="font-semibold text-gray-600 mb-2">👥 Groupes d&apos;étudiants</p>
        <div className="flex flex-wrap gap-1.5">
          {GROUPS.map(g => (
            <span
              key={g.id}
              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full border font-semibold ${GROUP_HEADER[g.id]}`}
            >
              <span className={`w-2 h-2 rounded-full ${GROUP_BADGE[g.id]}`} />
              {g.name}
            </span>
          ))}
        </div>
      </div>

      {/* ── Tableau des matières ── */}
      <div>
        <p className="font-semibold text-gray-600 mb-2">📚 Matières par groupe</p>
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-[10px] border-collapse">
            <thead>
              <tr>
                <th className="bg-gray-100 border-b border-r border-gray-200 px-2 py-1.5 text-left text-gray-600 font-semibold whitespace-nowrap">
                  Professeur
                </th>
                {GROUPS.map(g => (
                  <th
                    key={g.id}
                    className={`border-b border-r border-gray-200 px-2 py-1.5 text-center font-bold ${GROUP_HEADER[g.id]}`}
                  >
                    {g.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PROFESSORS.map((p, pi) => (
                <tr key={p.id} className={pi % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="border-b border-r border-gray-200 px-2 py-1.5 font-semibold text-gray-700 whitespace-nowrap">
                    {p.name}
                  </td>
                  {GROUPS.map(g => (
                    <td
                      key={g.id}
                      className={`border-b border-r border-gray-200 px-2 py-1.5 text-center ${GROUP_BG[g.id]}`}
                    >
                      {COURSE_SUBJECTS[g.id]?.[p.id] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── État des cours ── */}
      <div>
        <p className="font-semibold text-gray-600 mb-2">🎨 État des cours</p>
        <div className="space-y-1">
          <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-red-50 border border-red-300 ring-1 ring-red-400">
            <span className="w-3 h-3 rounded-sm bg-red-500 animate-pulse" />
            <span className="text-red-800 font-medium">Conflit détecté ⚠</span>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-blue-50 border border-blue-300 ring-2 ring-yellow-400">
            <span className="w-3 h-3 rounded-sm bg-yellow-400" />
            <span className="font-medium">En déplacement (actuel)</span>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-gray-50 border border-gray-200">
            <span className="w-3 h-3 rounded-sm bg-gray-300" />
            <span className="text-gray-600">Cours placé (sans conflit)</span>
          </div>
        </div>
      </div>

      {/* ── Salles ── */}
      <div>
        <p className="font-semibold text-gray-600 mb-2">🏛️ Salles disponibles</p>
        <div className="grid grid-cols-2 gap-1">
          {ROOMS.map(r => (
            <div
              key={r.id}
              className="text-center bg-gray-50 border border-gray-200 rounded-lg py-1 font-medium text-gray-700"
            >
              {r.name}
            </div>
          ))}
        </div>
      </div>

      {/* ── Contraintes ── */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-3">
        <p className="font-bold text-orange-800 mb-1">📌 Contraintes</p>
        <ul className="list-disc list-inside text-orange-700 space-y-0.5">
          <li>1 prof = 1 créneau max</li>
          <li>1 salle = 1 cours max</li>
          <li>1 groupe = 1 cours max</li>
        </ul>
      </div>
    </div>
  );
}
