'use client';

export default function AlgorithmInfo() {
  return (
    <div className="bg-white rounded-2xl shadow border border-gray-200 p-4 text-xs">
      <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">
        📖 Algorithme Min-Conflits
      </h3>

      {/* Pseudocode */}
      <div className="bg-slate-900 rounded-xl p-3 text-green-400 font-mono text-[10px] leading-relaxed mb-3">
        <div className="text-slate-500 mb-1">{'// Pseudocode Min-Conflits'}</div>
        <div><span className="text-yellow-400">fonction</span> minConflicts(CSP, maxIter):</div>
        <div className="pl-3">current ← assignation_aléatoire()</div>
        <div className="pl-3"><span className="text-yellow-400">pour</span> i = 1 à maxIter:</div>
        <div className="pl-6"><span className="text-yellow-400">si</span> aucun conflit: <span className="text-yellow-400">retourner</span> current</div>
        <div className="pl-6">v ← variable_en_conflit_aléatoire()</div>
        <div className="pl-6">val ← argmin_conflits(v, current)</div>
        <div className="pl-6">current[v] ← val</div>
        <div className="pl-3"><span className="text-yellow-400">retourner</span> échec</div>
      </div>

      {/* Complexité */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 text-center">
          <div className="font-bold text-blue-700 text-sm">O(n × d)</div>
          <div className="text-blue-600 mt-0.5">par itération</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-2 text-center">
          <div className="font-bold text-purple-700 text-sm">Local</div>
          <div className="text-purple-600 mt-0.5">recherche locale</div>
        </div>
      </div>

      {/* Avantages */}
      <div className="space-y-1">
        <p className="font-semibold text-gray-600">✅ Avantages :</p>
        <ul className="list-disc list-inside text-gray-600 space-y-0.5 ml-1">
          <li>Très rapide sur les grands CSPs</li>
          <li>Converge souvent en O(n)</li>
          <li>Facile à implémenter</li>
        </ul>
        <p className="font-semibold text-gray-600 mt-2">⚠️ Limites :</p>
        <ul className="list-disc list-inside text-gray-600 space-y-0.5 ml-1">
          <li>Peut rester coincé (min. local)</li>
          <li>Non complet (pas de garantie)</li>
        </ul>
      </div>
    </div>
  );
}
