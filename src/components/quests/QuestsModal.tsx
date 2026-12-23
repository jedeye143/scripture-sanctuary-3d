import React from 'react';
import { Award, CheckCircle2, Compass, Lock, Sparkles, X } from 'lucide-react';
import { QUEST_DEFINITIONS } from '../../data/quests';
import { BIBLICAL_WORLDS } from '../../data/worlds';
import { useGameStore } from '../../stores/useGameStore';
import { useProgressionStore } from '../../stores/useProgressionStore';

export const QuestsModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const teleportInLibrary = useGameStore((s) => s.teleportInLibrary);
  const enterWorld = useGameStore((s) => s.enterWorld);

  const quests = useProgressionStore((s) => s.quests);
  const activeQuestId = useProgressionStore((s) => s.activeQuestId);
  const startQuest = useProgressionStore((s) => s.startQuest);
  const points = useProgressionStore((s) => s.points);
  const badges = useProgressionStore((s) => s.badges);
  const unlockedWorlds = useProgressionStore((s) => s.unlockedWorlds);
  const recordWorldVisit = useProgressionStore((s) => s.recordWorldVisit);

  if (activePanel !== 'quests') return null;

  const completedCount = QUEST_DEFINITIONS.filter(
    (d) => quests[d.id]?.status === 'completed',
  ).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex h-full max-h-[90vh] w-full max-w-4xl flex-col border border-[#c9a252]/35 bg-[#17110d] text-[#f3ebd9] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#c9a252]/20 px-6 py-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a252]">
              Pilgrim Journey · {completedCount}/{QUEST_DEFINITIONS.length} Completed · {points} Points
            </div>
            <h2 className="font-serif-scripture text-2xl font-semibold">
              Scripture Discovery Quests
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="p-1.5 text-[#cbbba0] hover:text-[#f6efe2]"
            aria-label="Close Quests"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Biblical Worlds Quick Section */}
        <div className="border-b border-[#c9a252]/15 bg-[#1d1510] px-6 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#c9a252]">
                Biblical Worlds (North Apse Portals)
              </div>
              <div className="text-xs text-[#cbbba0]">
                Climb the Grand North Staircase or enter unlocked worlds directly
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(['eden', 'galilee'] as const).map((wid) => {
                const info = BIBLICAL_WORLDS[wid];
                const isUnlocked = unlockedWorlds.includes(wid);
                return (
                  <button
                    key={wid}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => {
                      recordWorldVisit(wid);
                      enterWorld(wid, true);
                    }}
                    className={`flex items-center gap-1.5 border px-3 py-1.5 text-xs ${
                      isUnlocked
                        ? 'border-[#c9a252]/60 bg-[#c9a252]/15 text-[#fbf6ec] hover:bg-[#c9a252]/25'
                        : 'border-[#c9a252]/15 text-[#7a6b54] cursor-not-allowed'
                    }`}
                  >
                    {!isUnlocked && <Lock className="h-3 w-3" />}
                    {info.name}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => teleportInLibrary([0, 5.9, -23.5], 0)}
                className="border border-[#c9a252]/30 px-3 py-1.5 text-xs text-[#dfd3bc] hover:bg-white/5"
              >
                Visit North Apse
              </button>
            </div>
          </div>
        </div>

        {/* Quest List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#c9a252]/12 px-6 py-3">
          {QUEST_DEFINITIONS.map((def) => {
            const state = quests[def.id] ?? {
              id: def.id,
              status: 'locked',
              progress: 0,
            };
            const isActive = activeQuestId === def.id;
            const pct = Math.min(
              100,
              Math.round((state.progress / def.requiredCount) * 100),
            );

            return (
              <div key={def.id} className="py-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      {state.status === 'completed' ? (
                        <CheckCircle2 className="h-4 w-4 text-[#8ec198]" />
                      ) : state.status === 'locked' ? (
                        <Lock className="h-4 w-4 text-[#7c6d56]" />
                      ) : (
                        <Compass className="h-4 w-4 text-[#c9a252]" />
                      )}
                      <h3 className="font-serif-scripture text-lg font-semibold text-[#f6efe2]">
                        {def.title}
                      </h3>
                      <span
                        className={`border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                          state.status === 'completed'
                            ? 'border-[#7ba886]/50 text-[#97c9a3]'
                            : state.status === 'locked'
                              ? 'border-white/10 text-[#7c6d56]'
                              : isActive
                                ? 'border-[#c9a252] bg-[#c9a252]/15 text-[#e6c473]'
                                : 'border-[#c9a252]/25 text-[#cbbba0]'
                        }`}
                      >
                        {state.status === 'in_progress' && isActive
                          ? 'Active'
                          : state.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#cbbba0]">
                      {def.description}
                    </p>
                    <div className="mt-2 text-xs text-[#e1c685]">
                      Objective: {def.objective} ({state.progress}/{def.requiredCount})
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8c7b60]">
                      Hint: {def.hint}
                    </div>

                    {/* Progress bar */}
                    <div className="mt-2.5 h-1 w-full max-w-sm bg-[#2a1d15]">
                      <div
                        className="h-full bg-[#c9a252] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start sm:items-end gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-[#c9a252]">
                      <Award className="h-3.5 w-3.5" />
                      +{def.rewardPoints} pts · {def.rewardBadge}
                    </div>
                    {def.unlocksWorld && (
                      <div className="flex items-center gap-1 text-[11px] text-[#9ec4a3]">
                        <Sparkles className="h-3 w-3" />
                        Unlocks {BIBLICAL_WORLDS[def.unlocksWorld].name}
                      </div>
                    )}

                    {(state.status === 'available' ||
                      state.status === 'in_progress') && (
                      <button
                        type="button"
                        onClick={() => startQuest(def.id)}
                        className={`border px-3 py-1.5 text-xs ${
                          isActive
                            ? 'border-[#c9a252] bg-[#c9a252]/20 text-[#fbf6ec]'
                            : 'border-[#c9a252]/35 text-[#dfd3bc] hover:bg-[#c9a252]/15'
                        }`}
                      >
                        {isActive ? 'Tracked in HUD' : 'Track Quest'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Badges Footer */}
        <div className="border-t border-[#c9a252]/20 bg-[#1d1510] px-6 py-3 text-xs text-[#cbbba0]">
          <span className="text-[#c9a252] font-medium">Earned Badges:</span>{' '}
          {badges.length > 0 ? badges.join(' · ') : 'Complete quests to earn scholarly seals.'}
        </div>
      </div>
    </div>
  );
};
