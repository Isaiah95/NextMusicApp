"use client";

import { useEffect, useState } from "react";

type Theme = { bg: string; surface: string; text: string; accent: string };
type Appearance = keyof typeof PRESETS | "Custom";
type SavedProfile = { name: string; theme: Theme };

const PRESETS: Record<string, Theme> = {
  Daylight: { bg: "#f5f7fa", surface: "#ffffff", text: "#17202e", accent: "#2f5bea" },
  Midnight: { bg: "#0f1530", surface: "#1a2247", text: "#e8ebff", accent: "#8ea2ff" },
  Vinyl: { bg: "#171414", surface: "#262120", text: "#f2ece8", accent: "#e8b339" },
  Sunset: { bg: "#2b1636", surface: "#402150", text: "#fff0ea", accent: "#ff7a6b" },
  Forest: { bg: "#10231d", surface: "#19342b", text: "#e6f4ec", accent: "#5fd3a0" },
};

const LABELS: Record<keyof Theme, string> = {
  bg: "Background",
  surface: "Panels",
  text: "Text",
  accent: "Accent",
};

const KEY = "music-theme";
const APPEARANCE_KEY = "music-appearance";
const PROFILES_KEY = "music-theme-profiles";

function isTheme(value: unknown): value is Theme {
  if (!value || typeof value !== "object") return false;
  const colors = value as Record<string, unknown>;
  return (Object.keys(LABELS) as (keyof Theme)[]).every((key) => {
    const color = colors[key];
    return typeof color === "string" && /^#[\da-f]{6}$/i.test(color);
  });
}

function isSavedProfile(value: unknown): value is SavedProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as { name?: unknown; theme?: unknown };
  return typeof profile.name === "string" && profile.name.trim().length > 0 && isTheme(profile.theme);
}

function getAppearance(theme: Theme): Appearance {
  const preset = Object.entries(PRESETS).find(([, colors]) =>
    (Object.keys(LABELS) as (keyof Theme)[]).every((key) => colors[key] === theme[key]),
  );
  return preset ? (preset[0] as keyof typeof PRESETS) : "Custom";
}

// Black or white, whichever reads better on the accent colour.
function readableOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#ffffff";
}

export default function ThemeSettings() {
  const [theme, setTheme] = useState<Theme>(PRESETS.Daylight);
  const [appearance, setAppearance] = useState<Appearance>("Daylight");
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [profileName, setProfileName] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const savedTheme = { ...PRESETS.Daylight, ...JSON.parse(saved) };
        const savedAppearance = localStorage.getItem(APPEARANCE_KEY);
        setTheme(savedTheme);
        setAppearance(
          savedAppearance === "Custom" || (savedAppearance !== null && savedAppearance in PRESETS)
            ? savedAppearance as Appearance
            : getAppearance(savedTheme),
        );
      }
      const savedProfiles = localStorage.getItem(PROFILES_KEY);
      if (savedProfiles) {
        const parsed: unknown = JSON.parse(savedProfiles);
        if (Array.isArray(parsed)) setProfiles(parsed.filter(isSavedProfile));
      }
    } catch {
      // Storage blocked or corrupt: keep the default.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const style = document.documentElement.style;
    style.setProperty("--app-bg", theme.bg);
    style.setProperty("--app-surface", theme.surface);
    style.setProperty("--app-text", theme.text);
    style.setProperty("--app-accent", theme.accent);
    style.setProperty("--app-on-accent", readableOn(theme.accent));
    try {
      localStorage.setItem(KEY, JSON.stringify(theme));
      localStorage.setItem(APPEARANCE_KEY, appearance);
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch {
      // The theme still applies for this visit.
    }
  }, [theme, appearance, profiles, loaded]);

  const saveProfile = () => {
    const name = profileName.trim();
    if (!name) return;
    if (profiles.some((profile) => profile.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setProfileMessage("A profile with that name already exists.");
      return;
    }

    setProfiles([...profiles, { name, theme: { ...theme } }]);
    setProfileName("");
    setProfileMessage(`Saved "${name}".`);
  };

  return (
    <details className="rounded-lg bg-surface text-ink p-4">
      <summary className="cursor-pointer font-semibold">Appearance</summary>

      <div className="mt-4 flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([name, preset]) => {
          const active = appearance === name;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setTheme(preset);
                setAppearance(name as keyof typeof PRESETS);
              }}
              className={`rounded-full border-2 px-4 py-2 text-sm ${active ? "font-bold" : ""}`}
              style={{
                background: preset.bg,
                color: preset.text,
                borderColor: active ? preset.accent : "transparent",
              }}
            >
              {name}
            </button>
          );
        })}
        <button
          type="button"
          aria-pressed={appearance === "Custom"}
          onClick={() => setAppearance("Custom")}
          className={`rounded-full border-2 px-4 py-2 text-sm ${appearance === "Custom" ? "font-bold" : ""}`}
          style={{
            background: theme.accent,
            color: readableOn(theme.accent),
            borderColor: appearance === "Custom" ? theme.text : "transparent",
          }}
        >
          Custom appearance
        </button>
      </div>

      {appearance === "Custom" && (
        <div className="mt-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(Object.keys(LABELS) as (keyof Theme)[]).map((key) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="color"
                  value={theme[key]}
                  onChange={(e) => setTheme({ ...theme, [key]: e.target.value })}
                  className="h-9 w-9 cursor-pointer"
                />
                {LABELS[key]}
              </label>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="theme-profile-name">Profile name</label>
            <input
              id="theme-profile-name"
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveProfile();
              }}
              placeholder="Name this appearance"
              maxLength={40}
              className="theme-field min-w-0 flex-1 rounded px-3 py-2"
            />
            <button
              type="button"
              onClick={saveProfile}
              disabled={!profileName.trim()}
              className="theme-accent rounded px-4 py-2 disabled:opacity-50"
            >
              Save profile
            </button>
          </div>
          {profileMessage && <p role="status" className="theme-muted mt-2 text-sm">{profileMessage}</p>}

          {profiles.length > 0 && (
            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-semibold">Saved appearances</h3>
              {profiles.map((profile) => (
                <div key={profile.name} className="theme-raised flex items-center justify-between gap-3 rounded p-3">
                  <span className="min-w-0 truncate">{profile.name}</span>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTheme(profile.theme);
                        setAppearance("Custom");
                        setProfileMessage(`Applied "${profile.name}".`);
                      }}
                      className="theme-accent rounded px-3 py-1 text-sm"
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfiles(profiles.filter((savedProfile) => savedProfile.name !== profile.name));
                        setProfileMessage(`Deleted "${profile.name}".`);
                      }}
                      className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
                      aria-label={`Delete ${profile.name} appearance`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setTheme(PRESETS.Daylight);
          setAppearance("Daylight");
        }}
        className="mt-4 text-sm underline"
      >
        Reset colors
      </button>
    </details>
  );
}
