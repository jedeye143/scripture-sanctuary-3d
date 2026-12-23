import React from 'react';
import { RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { useGameStore } from '../../stores/useGameStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import type { GraphicsQuality } from '../../types';

export const SettingsModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);

  const settings = useSettingsStore();

  if (activePanel !== 'settings') return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex h-full max-h-[88vh] w-full max-w-2xl flex-col border border-[#c9a252]/35 bg-[#17110d] text-[#f3ebd9] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#c9a252]/20 px-6 py-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a252]">
              Experience Preferences
            </div>
            <h2 className="font-serif-scripture text-2xl font-semibold">
              Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="p-1.5 text-[#cbbba0] hover:text-[#f6efe2]"
            aria-label="Close Settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#c9a252]/15 px-6 py-4 text-xs">
          {/* Graphics */}
          <section className="py-4 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c9a252]">
              Graphics &amp; Performance
            </h3>
            <div className="flex items-center justify-between gap-4">
              <span>Quality Preset</span>
              <div className="flex border border-[#c9a252]/30">
                {(['auto', 'low', 'medium', 'high'] as GraphicsQuality[]).map((q, i) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => settings.setGraphicsQuality(q)}
                    className={`px-3 py-1.5 capitalize ${
                      i > 0 ? 'border-l border-[#c9a252]/20' : ''
                    } ${
                      settings.graphicsQuality === q
                        ? 'bg-[#c9a252]/25 text-[#fbf6ec]'
                        : 'text-[#cbbba0] hover:bg-white/5'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span>Display FPS Counter</span>
              <input
                type="checkbox"
                checked={settings.showFps}
                onChange={(e) =>
                  settings.updateSettings({ showFps: e.target.checked })
                }
                className="accent-[#c9a252]"
              />
            </label>
          </section>

          {/* Audio */}
          <section className="py-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c9a252]">
                Audio Atmosphere
              </h3>
              <button
                type="button"
                onClick={() =>
                  settings.updateSettings({ muted: !settings.muted })
                }
                className="flex items-center gap-1.5 border border-[#c9a252]/30 px-2.5 py-1 text-xs hover:bg-white/5"
              >
                {settings.muted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-red-300" /> Muted
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#c9a252]" /> Sound On
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span>Ambient Library Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.ambientVolume}
                onChange={(e) =>
                  settings.updateSettings({
                    ambientVolume: Number.parseFloat(e.target.value),
                  })
                }
                className="w-44 accent-[#c9a252]"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>Footsteps &amp; Effects Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(e) =>
                  settings.updateSettings({
                    sfxVolume: Number.parseFloat(e.target.value),
                  })
                }
                className="w-44 accent-[#c9a252]"
              />
            </div>
          </section>

          {/* Controls */}
          <section className="py-4 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c9a252]">
              First-Person Controls
            </h3>
            <div className="flex items-center justify-between gap-4">
              <span>
                Mouse Sensitivity ({settings.mouseSensitivity.toFixed(1)}x)
              </span>
              <input
                type="range"
                min={0.4}
                max={2.2}
                step={0.1}
                value={settings.mouseSensitivity}
                onChange={(e) =>
                  settings.updateSettings({
                    mouseSensitivity: Number.parseFloat(e.target.value),
                  })
                }
                className="w-44 accent-[#c9a252]"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>
                Movement Speed ({settings.movementSpeed.toFixed(1)}x)
              </span>
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.1}
                value={settings.movementSpeed}
                onChange={(e) =>
                  settings.updateSettings({
                    movementSpeed: Number.parseFloat(e.target.value),
                  })
                }
                className="w-44 accent-[#c9a252]"
              />
            </div>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span>Invert Mouse Y-Axis</span>
              <input
                type="checkbox"
                checked={settings.invertMouse}
                onChange={(e) =>
                  settings.updateSettings({ invertMouse: e.target.checked })
                }
                className="accent-[#c9a252]"
              />
            </label>

            <div className="mt-2 grid grid-cols-2 gap-1.5 border border-[#c9a252]/15 bg-[#1d1510] p-3 text-[11px] text-[#cbbba0]">
              <div>W / A / S / D — Walk</div>
              <div>Mouse — Look Around</div>
              <div>Shift — Sprint</div>
              <div>Space — Jump</div>
              <div>E — Interact</div>
              <div>ESC — Release Cursor / Close</div>
            </div>
          </section>

          {/* Accessibility */}
          <section className="py-4 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c9a252]">
              Accessibility &amp; Interface
            </h3>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span>Reduced Motion (Disable Camera Bob &amp; FOV Shift)</span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) =>
                  settings.updateSettings({ reducedMotion: e.target.checked })
                }
                className="accent-[#c9a252]"
              />
            </label>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span>Show In-World HUD</span>
              <input
                type="checkbox"
                checked={settings.showHud}
                onChange={(e) =>
                  settings.updateSettings({ showHud: e.target.checked })
                }
                className="accent-[#c9a252]"
              />
            </label>
            <div className="flex items-center justify-between gap-4">
              <span>Reader Font Size ({settings.readerFontSize}px)</span>
              <input
                type="range"
                min={15}
                max={28}
                step={1}
                value={settings.readerFontSize}
                onChange={(e) =>
                  settings.updateSettings({
                    readerFontSize: Number.parseInt(e.target.value, 10),
                  })
                }
                className="w-44 accent-[#c9a252]"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>UI Scale ({Math.round(settings.uiScale * 100)}%)</span>
              <input
                type="range"
                min={0.9}
                max={1.15}
                step={0.05}
                value={settings.uiScale}
                onChange={(e) =>
                  settings.updateSettings({
                    uiScale: Number.parseFloat(e.target.value),
                  })
                }
                className="w-44 accent-[#c9a252]"
              />
            </div>
          </section>
        </div>

        <div className="flex items-center justify-between border-t border-[#c9a252]/20 bg-[#1d1510] px-6 py-3">
          <button
            type="button"
            onClick={() => settings.resetSettings()}
            className="flex items-center gap-1.5 text-xs text-[#cbbba0] hover:text-[#f6efe2]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="border border-[#c9a252] bg-[#c9a252]/20 px-4 py-1.5 text-xs font-medium text-[#fbf6ec]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
