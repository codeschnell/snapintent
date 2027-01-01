"use client";

import { useSyncExternalStore, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

function subscribe(refresh: () => void) {
  const observer = new MutationObserver(refresh);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

export function ThemePicker() {
  const theme = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme ?? "system",
    () => "system",
  );
  const [temporary, setTemporary] = useState(false);
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  return (
    <div className="theme-picker">
      <label>
        <Icon aria-hidden="true" />
        Theme
        <select
          value={theme}
          onChange={(event) => {
            const choice = event.target.value;
            const root = document.documentElement;
            if (choice === "system") delete root.dataset.theme;
            else root.dataset.theme = choice;
            try {
              if (choice === "system")
                localStorage.removeItem("snapintent.theme");
              else localStorage.setItem("snapintent.theme", choice);
              setTemporary(false);
            } catch {
              setTemporary(true);
            }
          }}
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      {temporary && <small role="status">Theme applies until reload.</small>}
    </div>
  );
}
