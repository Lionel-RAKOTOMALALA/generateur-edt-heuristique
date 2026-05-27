// ============================================================
//  Min-Conflits — Générateur d'Emploi du Temps
//  UF-ENI : Aide à la décision & Optimisation multi-critère
// ============================================================

export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'] as const;
export const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16] as const;
export const NUM_SLOTS = DAYS.length * HOURS.length; // 45 créneaux

// ─── Données fixes du problème ────────────────────────────

export interface Professor {
  id: string;
  name: string;
  /** Domaine principal (utilisé dans la légende) */
  domain: string;
}

export interface Room {
  id: string;
  name: string;
}

export interface Group {
  id: string;
  name: string;
  color: string; // Tailwind color key (blue, emerald, …)
}

export const PROFESSORS: Professor[] = [
  { id: 'P1', name: 'Dr. Cyprien',      domain: 'Génie Logiciel'        },
  { id: 'P2', name: 'Pr. Fontaine',     domain: 'Sécurité & Systèmes'   },
  { id: 'P3', name: 'Dr. Venot',        domain: 'Développement Web'      },
  { id: 'P4', name: 'Dr. Ralaivao',     domain: 'Maths & Données'        },
  { id: 'P5', name: 'Dr. Andry Bertin', domain: 'Langues & Management'   },
];

export const ROOMS: Room[] = [
  { id: 'S1', name: 'Salle 004' },
  { id: 'S2', name: 'Salle 012' },
  { id: 'S3', name: 'Salle 112' },
  { id: 'S4', name: 'Salle 210' },
];

export const GROUPS: Group[] = [
  { id: 'G1', name: 'L1GB', color: 'blue'    },
  { id: 'G2', name: 'L2GB', color: 'emerald' },
  { id: 'G3', name: 'L3GB', color: 'violet'  },
  { id: 'G4', name: 'M1GB', color: 'amber'   },
  { id: 'G5', name: 'M2GB', color: 'rose'    },
];

/**
 * Matière enseignée par chaque professeur à chaque groupe.
 * COURSE_SUBJECTS[groupId][professorId] → intitulé du cours
 */
export const COURSE_SUBJECTS: Record<string, Record<string, string>> = {
  G1: {
    P1: 'Algo',
    P2: 'Séc. Windows',
    P3: 'JavaScript',
    P4: 'Probastat',
    P5: 'Anglais',
  },
  G2: {
    P1: 'Algo Avancé',
    P2: 'Séc. Avancée',
    P3: 'VueJS',
    P4: 'Merise',
    P5: 'Anglais',
  },
  G3: {
    P1: 'UML',
    P2: 'SE Linux',
    P3: 'NodeJS',
    P4: 'Patron Conception',
    P5: 'Anglais',
  },
  G4: {
    P1: 'SID',
    P2: 'Python',
    P3: 'WebSIG',
    P4: 'Analyse Données',
    P5: 'Ingé. Besoins',
  },
  G5: {
    P1: 'Agile',
    P2: 'Python ML',
    P3: 'React Native',
    P4: 'Sciences Données',
    P5: 'Anglais',
  },
};

// ─── Types de l'algorithme ────────────────────────────────

export interface Assignment {
  slotIndex: number; // 0–44  (dayIndex * 9 + hourIndex)
  roomId: string;
}

export interface CourseEvent {
  id: string;         // e.g. "G1-P3"
  groupId: string;
  professorId: string;
  subject: string;
  assignment: Assignment;
}

export interface SolveStep {
  events: CourseEvent[];
  conflictCount: number;   // nb d'événements impliqués dans au moins 1 conflit
  conflictedIds: string[]; // ids des événements en conflit
  currentId: string | null; // événement en cours de déplacement
  description: string;
  iteration: number;
  phase: 'init' | 'moving' | 'solved';
}

// ─── Utilitaires ──────────────────────────────────────────

export function slotToTime(slotIndex: number): { day: number; hour: number } {
  return {
    day:  Math.floor(slotIndex / HOURS.length),
    hour: HOURS[slotIndex % HOURS.length],
  };
}

/** Nombre de conflits si `event` reçoit `candidate` comme affectation. */
function countConflictsFor(
  event: CourseEvent,
  candidate: Assignment,
  allEvents: CourseEvent[],
): number {
  let count = 0;
  for (const other of allEvents) {
    if (other.id === event.id) continue;
    if (other.assignment.slotIndex !== candidate.slotIndex) continue;
    if (other.groupId      === event.groupId)       count++; // même groupe
    if (other.professorId  === event.professorId)   count++; // même prof
    if (other.assignment.roomId === candidate.roomId) count++; // même salle
  }
  return count;
}

/** IDs des événements impliqués dans au moins un conflit. */
function getConflictedIds(events: CourseEvent[]): string[] {
  const conflicted = new Set<string>();
  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      const a = events[i];
      const b = events[j];
      if (a.assignment.slotIndex !== b.assignment.slotIndex) continue;
      const sameGroup = a.groupId     === b.groupId;
      const sameProf  = a.professorId === b.professorId;
      const sameRoom  = a.assignment.roomId === b.assignment.roomId;
      if (sameGroup || sameProf || sameRoom) {
        conflicted.add(a.id);
        conflicted.add(b.id);
      }
    }
  }
  return Array.from(conflicted);
}

function randInt(max: number): number {
  return Math.floor(Math.random() * max);
}

function deepClone(events: CourseEvent[]): CourseEvent[] {
  return events.map(e => ({ ...e, assignment: { ...e.assignment } }));
}

/**
 * Trouve le meilleur créneau+salle pour `event` (min conflits).
 * En cas d'égalité, choix aléatoire parmi les candidats optimaux.
 */
function findBestAssignment(event: CourseEvent, allEvents: CourseEvent[]): Assignment {
  let minC = Infinity;
  const best: Assignment[] = [];

  // On parcourt TOUS les créneaux et toutes les salles sans break anticipé,
  // afin que les candidats à 0 conflit couvrent les 5 jours et que le choix
  // aléatoire final répartisse les cours sur toute la semaine.
  for (let s = 0; s < NUM_SLOTS; s++) {
    for (const room of ROOMS) {
      const cand: Assignment = { slotIndex: s, roomId: room.id };
      const c = countConflictsFor(event, cand, allEvents);
      if (c < minC) {
        minC = c;
        best.length = 0;
        best.push({ ...cand });
      } else if (c === minC) {
        best.push({ ...cand });
      }
    }
  }

  // Parmi tous les candidats optimaux (même nombre de conflits minimal),
  // on tire au sort → répartition équitable sur tous les jours.
  return best[randInt(best.length)];
}

// ─── Algorithme principal ─────────────────────────────────

/**
 * Lance Min-Conflits et retourne un tableau d'étapes pour l'animation.
 *
 * Strategie d'initialisation : chaque professeur voit ses 5 cours places sur
 * le MEME creneau aleatoire (different pour chaque prof, reparti sur les 5 jours).
 * Cela garantit : (a) 25 conflits initiaux, (b) une dispersion sur toute la semaine
 * des la resolution, car les creneaux de depart sont deja varies.
 */
export function solveMinConflicts(maxIterations = 500): SolveStep[] {
  const steps: SolveStep[] = [];

  // 1. Initialisation : chaque prof -> 1 creneau aleatoire (sur les 45)
  //    Les 5 cours du prof commencent au meme creneau -> conflit immediat
  //    Mais les 5 creneaux (1 par prof) sont repartis sur toute la semaine.
  const profSlot: Record<string, number> = {};
  for (const prof of PROFESSORS) {
    profSlot[prof.id] = randInt(NUM_SLOTS);
  }

  const events: CourseEvent[] = [];
  for (const group of GROUPS) {
    for (const prof of PROFESSORS) {
      events.push({
        id: `${group.id}-${prof.id}`,
        groupId:     group.id,
        professorId: prof.id,
        subject:     COURSE_SUBJECTS[group.id][prof.id],
        assignment: {
          slotIndex: profSlot[prof.id],             // meme creneau -> conflit garanti
          roomId:    ROOMS[randInt(ROOMS.length)].id,
        },
      });
    }
  }

  let conflictedIds = getConflictedIds(events);
  steps.push({
    events:       deepClone(events),
    conflictCount: conflictedIds.length,
    conflictedIds,
    currentId:    null,
    description:  `🎲 Initialisation aléatoire — ${conflictedIds.length} conflit(s) détecté(s). L'algorithme Min-Conflits va maintenant résoudre itérativement ces conflits.`,
    iteration:    0,
    phase:        'init',
  });

  let prevCount = conflictedIds.length;

  // 2. Boucle Min-Conflits
  for (let iter = 1; iter <= maxIterations; iter++) {
    conflictedIds = getConflictedIds(events);
    if (conflictedIds.length === 0) break;

    // Sélection aléatoire d'un événement en conflit
    const pickedId    = conflictedIds[randInt(conflictedIds.length)];
    const pickedEvent = events.find(e => e.id === pickedId)!;
    const group       = GROUPS.find(g => g.id === pickedEvent.groupId)!;
    const prof        = PROFESSORS.find(p => p.id === pickedEvent.professorId)!;

    // Recherche de la meilleure affectation
    const newAssignment = findBestAssignment(pickedEvent, events);
    pickedEvent.assignment = newAssignment;

    const newConflictedIds = getConflictedIds(events);
    const newCount         = newConflictedIds.length;
    const delta            = prevCount - newCount;

    // Enregistrer l'étape (toutes les étapes + étapes remarquables)
    const t    = slotToTime(newAssignment.slotIndex);
    const room = ROOMS.find(r => r.id === newAssignment.roomId)!;
    const deltaStr =
      delta > 0  ? ` (↓ ${delta} conflit${delta > 1 ? 's' : ''} résolu${delta > 1 ? 's' : ''})` :
      delta < 0  ? ` (↑ ${Math.abs(delta)} conflit${Math.abs(delta) > 1 ? 's' : ''} ajouté${Math.abs(delta) > 1 ? 's' : ''})` :
      ' (aucun changement)';

    steps.push({
      events:        deepClone(events),
      conflictCount: newCount,
      conflictedIds: newConflictedIds,
      currentId:     pickedId,
      description:   `Itération ${iter} : "${pickedEvent.subject}" (${group.name}) → ${DAYS[t.day]} ${t.hour}h, ${room.name}${deltaStr}. ${newCount} conflit(s) restant(s).`,
      iteration:     iter,
      phase:         newCount === 0 ? 'solved' : 'moving',
    });

    prevCount = newCount;
    if (newCount === 0) break;
  }

  // 3. Étape finale si solution trouvée
  const last = steps[steps.length - 1];
  if (last.conflictCount === 0 && last.phase !== 'solved') {
    steps.push({
      ...last,
      currentId:   null,
      description: '✅ Emploi du temps résolu ! 0 conflit — Min-Conflits a trouvé une solution valide pour les 5 groupes, 5 professeurs et 4 salles.',
      phase:       'solved',
    });
  }

  return steps;
}
