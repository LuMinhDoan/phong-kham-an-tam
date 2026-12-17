"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const modes = [
  ["light", "Sáng", Sun],
  ["system", "Theo hệ thống", Monitor],
  ["dark", "Tối", Moon],
] as const;
type Mode = (typeof modes)[number][0];
const key = "antam.appearance";
const eventName = "antam:appearance";
const fallback = (): Mode => "system";

function snapshot(): Mode {
  const value = document.documentElement.dataset.appearance;
  return value === "light" || value === "dark" ? value : "system";
}

function apply(mode: Mode) {
  const html = document.documentElement;
  html.dataset.appearance = mode;
  html.dataset.scheme = mode === "system"
    ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : mode;
  window.dispatchEvent(new Event(eventName));
}

function subscribe(notify: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const refresh = () => apply(snapshot());
  function sync(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    const value = event.newValue;
    apply(value === "light" || value === "dark" ? value : "system");
  }
  window.addEventListener(eventName, notify);
  window.addEventListener("storage", sync);
  media.addEventListener("change", refresh);
  refresh();
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener("storage", sync);
    media.removeEventListener("change", refresh);
  };
}

export function Appearance() {
  const selected = useSyncExternalStore(subscribe, snapshot, fallback);
  function choose(mode: Mode) {
    apply(mode);
    try { localStorage.setItem(key, mode); } catch { /* Keep the selection in this tab. */ }
  }
  return (
    <div className="appearance" role="group" aria-label="Chế độ hiển thị">
      {modes.map(([mode, label, Icon]) => (
        <button key={mode} type="button" aria-label={label} title={label}
          aria-pressed={mode === selected} onClick={() => choose(mode)}>
          <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
