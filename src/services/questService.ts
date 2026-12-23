import { BOOK_BY_OSIS } from '../data/bibleBooks';
import { QUEST_DEFINITIONS } from '../data/quests';
import { audioService } from './audioService';
import { useBibleStore } from '../stores/useBibleStore';
import { useGameStore } from '../stores/useGameStore';
import { useProgressionStore } from '../stores/useProgressionStore';
import type { QuestDefinition, QuestRuntimeState, WorldId } from '../types';

function computeQuestProgress(def: QuestDefinition): number {
  const bible = useBibleStore.getState();
  const prog = useProgressionStore.getState();

  switch (def.conditionType) {
    case 'discover_book':
      return bible.discoveredBooks.includes(String(def.targetValue)) ? 1 : 0;

    case 'read_chapter':
      return bible.readChapters.includes(String(def.targetValue)) ? 1 : 0;

    case 'discover_testament': {
      const targetTestament = String(def.targetValue);
      const count = bible.discoveredBooks.filter(
        (osis) => BOOK_BY_OSIS[osis]?.testament === targetTestament,
      ).length;
      return Math.min(def.requiredCount, count);
    }

    case 'search_keyword': {
      const target = String(def.targetValue).toLowerCase();
      return bible.searchedKeywords.some((k) => k.includes(target)) ? 1 : 0;
    }

    case 'bookmark_verse':
      return bible.bookmarks.length > 0 ? 1 : 0;

    case 'discover_hidden':
      return Math.min(def.requiredCount, prog.discoveredHiddenIds.length);

    case 'complete_quiz':
      return prog.quizAttempts.length > 0 ? 1 : 0;

    case 'visit_world':
      return prog.visitedWorlds.includes(def.targetValue as WorldId) ? 1 : 0;

    case 'discover_all_books':
      return Math.min(def.requiredCount, bible.discoveredBooks.length);

    default:
      return 0;
  }
}

export function evaluateAllQuests(): void {
  const prog = useProgressionStore.getState();
  const game = useGameStore.getState();

  const nextQuests: Record<string, QuestRuntimeState> = { ...prog.quests };
  let nextPoints = prog.points;
  const nextBadges = [...prog.badges];
  const nextTitles = [...prog.titles];
  const nextWorlds = [...prog.unlockedWorlds];
  let nextActiveQuest = prog.activeQuestId;
  let anyCompletedNow = false;

  // Iterate twice so chained prerequisites unlock immediately if already met
  for (let pass = 0; pass < 2; pass++) {
    for (const def of QUEST_DEFINITIONS) {
      const current = nextQuests[def.id] ?? {
        id: def.id,
        status: 'locked',
        progress: 0,
      };

      if (current.status === 'completed') continue;

      const prereqsMet = def.prerequisiteIds.every(
        (pid) => nextQuests[pid]?.status === 'completed',
      );

      if (!prereqsMet) {
        nextQuests[def.id] = { ...current, status: 'locked', progress: 0 };
        continue;
      }

      const progress = computeQuestProgress(def);
      const isComplete = progress >= def.requiredCount;

      if (isComplete) {
        nextQuests[def.id] = {
          id: def.id,
          status: 'completed',
          progress: def.requiredCount,
          completedAt: Date.now(),
        };
        nextPoints += def.rewardPoints;
        if (!nextBadges.includes(def.rewardBadge)) {
          nextBadges.push(def.rewardBadge);
        }
        if (def.rewardTitle && !nextTitles.includes(def.rewardTitle)) {
          nextTitles.push(def.rewardTitle);
        }
        if (def.unlocksWorld && !nextWorlds.includes(def.unlocksWorld)) {
          nextWorlds.push(def.unlocksWorld);
        }
        anyCompletedNow = true;

        game.pushNotification({
          kind: 'quest',
          title: `Quest Completed: ${def.title}`,
          subtitle: `+${def.rewardPoints} pts · Badge: ${def.rewardBadge}${
            def.unlocksWorld ? ` · World Unlocked!` : ''
          }`,
        });
      } else {
        const nextStatus =
          current.status === 'in_progress' || progress > 0
            ? 'in_progress'
            : 'available';
        nextQuests[def.id] = {
          ...current,
          status: nextStatus,
          progress,
        };
      }
    }
  }

  if (anyCompletedNow) {
    audioService.playQuestComplete();
  }

  // Pick a sensible active quest if current one completed
  if (
    !nextActiveQuest ||
    nextQuests[nextActiveQuest]?.status === 'completed' ||
    nextQuests[nextActiveQuest]?.status === 'locked'
  ) {
    const candidate = QUEST_DEFINITIONS.find(
      (d) =>
        nextQuests[d.id]?.status === 'in_progress' ||
        nextQuests[d.id]?.status === 'available',
    );
    nextActiveQuest = candidate?.id ?? null;
  }

  prog.applyEvaluatedState({
    quests: nextQuests,
    activeQuestId: nextActiveQuest,
    points: nextPoints,
    badges: nextBadges,
    titles: nextTitles,
    unlockedWorlds: nextWorlds,
  });
}
