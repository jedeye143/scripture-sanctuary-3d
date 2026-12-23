import React, { useState } from 'react';
import { Cloud, LogOut, UserCheck, X } from 'lucide-react';
import { QUEST_DEFINITIONS } from '../../data/quests';
import { useAuthStore } from '../../stores/useAuthStore';
import { useBibleStore } from '../../stores/useBibleStore';
import { useGameStore } from '../../stores/useGameStore';
import { useProgressionStore } from '../../stores/useProgressionStore';

export const ProfileModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);

  const discoveredBooks = useBibleStore((s) => s.discoveredBooks);
  const readChapters = useBibleStore((s) => s.readChapters);
  const bookmarks = useBibleStore((s) => s.bookmarks);

  const points = useProgressionStore((s) => s.points);
  const badges = useProgressionStore((s) => s.badges);
  const titles = useProgressionStore((s) => s.titles);
  const quests = useProgressionStore((s) => s.quests);
  const quizAttempts = useProgressionStore((s) => s.quizAttempts);

  const user = useAuthStore((s) => s.user);
  const syncStatus = useAuthStore((s) => s.syncStatus);
  const lastError = useAuthStore((s) => s.lastError);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const logout = useAuthStore((s) => s.logout);
  const syncProgressToServer = useAuthStore((s) => s.syncProgressToServer);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (activePanel !== 'profile') return null;

  const completedQuests = QUEST_DEFINITIONS.filter(
    (q) => quests[q.id]?.status === 'completed',
  ).length;
  const activeTitle = titles[titles.length - 1] ?? 'Library Pilgrim';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    if (mode === 'login') {
      await login(username, password);
    } else {
      await register(username, password, displayName || username);
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col border border-[#c9a252]/35 bg-[#17110d] text-[#f3ebd9] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#c9a252]/20 px-6 py-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a252]">
              {activeTitle}
            </div>
            <h2 className="font-serif-scripture text-2xl font-semibold">
              {user ? user.displayName : 'Guest Pilgrim'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="p-1.5 text-[#cbbba0] hover:text-[#f6efe2]"
            aria-label="Close Profile"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Progress Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              { label: 'Books Explored', value: `${discoveredBooks.length} / 66` },
              { label: 'Chapters Read', value: `${readChapters.length}` },
              { label: 'Quests Done', value: `${completedQuests} / ${QUEST_DEFINITIONS.length}` },
              { label: 'Points', value: `${points}` },
            ].map((stat) => (
              <div
                key={stat.label}
                className="border border-[#c9a252]/20 bg-[#1d1510] p-3"
              >
                <div className="font-serif-scripture text-xl font-semibold text-[#e1c685]">
                  {stat.value}
                </div>
                <div className="mt-0.5 text-[11px] text-[#b9a37d]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="border border-[#c9a252]/20 bg-[#1d1510]/60 p-4 text-xs space-y-2">
            <div>
              <span className="text-[#c9a252]">Bookmarks Saved:</span>{' '}
              {bookmarks.length}
            </div>
            <div>
              <span className="text-[#c9a252]">Quizzes Completed:</span>{' '}
              {quizAttempts.length}
            </div>
            <div>
              <span className="text-[#c9a252]">Titles Unlocked:</span>{' '}
              {titles.join(' · ')}
            </div>
            <div>
              <span className="text-[#c9a252]">Badges:</span>{' '}
              {badges.length > 0 ? badges.join(' · ') : 'None yet'}
            </div>
          </div>

          {/* Optional Account & Backend Sync */}
          <div className="border border-[#c9a252]/25 bg-[#1b130e] p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif-scripture text-lg font-semibold text-[#f6efe2]">
                  Optional Cloud / Local Server Sync
                </h3>
                <p className="mt-0.5 text-xs text-[#9e8c6e]">
                  Guest progress is automatically saved in your browser. Sign in
                  only if you want to sync across sessions via the backend API.
                </p>
              </div>
            </div>

            {user ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#c9a252]/15 pt-4 text-xs">
                <div className="flex items-center gap-2 text-[#e1c685]">
                  <UserCheck className="h-4 w-4" />
                  Signed in as <strong>@{user.username}</strong> ({syncStatus})
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void syncProgressToServer()}
                    className="flex items-center gap-1.5 border border-[#c9a252]/40 px-3 py-1.5 hover:bg-[#c9a252]/15"
                  >
                    <Cloud className="h-3.5 w-3.5 text-[#c9a252]" />
                    Sync Now
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex items-center gap-1.5 border border-[#c9a252]/25 px-3 py-1.5 text-[#cbbba0] hover:text-red-300"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3 text-xs">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className={`border px-3 py-1 ${
                      mode === 'login'
                        ? 'border-[#c9a252] bg-[#c9a252]/20'
                        : 'border-[#c9a252]/20 text-[#b9a37d]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className={`border px-3 py-1 ${
                      mode === 'register'
                        ? 'border-[#c9a252] bg-[#c9a252]/20'
                        : 'border-[#c9a252]/20 text-[#b9a37d]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    className="border border-[#c9a252]/25 bg-[#130e0b] px-3 py-2 text-[#f3ebd9] outline-none"
                  />
                  {mode === 'register' && (
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Display Name"
                      className="border border-[#c9a252]/25 bg-[#130e0b] px-3 py-2 text-[#f3ebd9] outline-none"
                    />
                  )}
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="border border-[#c9a252]/25 bg-[#130e0b] px-3 py-2 text-[#f3ebd9] outline-none sm:col-span-2"
                  />
                </div>

                {lastError && (
                  <div className="text-[11px] text-amber-300">{lastError}</div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="border border-[#c9a252] bg-[#c9a252]/20 px-4 py-2 font-medium text-[#fbf6ec] hover:bg-[#c9a252]/30 disabled:opacity-45"
                >
                  {submitting
                    ? 'Connecting...'
                    : mode === 'login'
                      ? 'Sign In & Sync'
                      : 'Create Optional Account'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
