import { useEffect, useRef, useState } from "react";
import { getCurrentWindow, LogicalSize } from "@tauri-apps/api/window";
import "./App.css";

type ThemeChoice = "system" | "light" | "dark";

function applyTheme(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === "light") {
    root.setAttribute("data-theme", "light");
  } else if (choice === "dark") {
    root.setAttribute("data-theme", "dark");
  } else {
    // system: remove explicit override
    root.removeAttribute("data-theme");
  }
}

function App() {
  const containerRef = useRef<HTMLElement | null>(null);
  const [winSize, setWinSize] = useState<{ width: number; height: number } | null>(null);
  const [theme, setTheme] = useState<ThemeChoice>(() => {
    const saved = localStorage.getItem("theme-choice") as ThemeChoice | null;
    return saved ?? "system";
  });

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("theme-choice", theme);
  }, [theme]);

  // React to OS theme changes when in system mode
  useEffect(() => {
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, [theme]);

  // Auto-resize window to fit content
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const ro = new ResizeObserver(async () => {
      // Measure content size (rounded to int for window sizing)
      const rect = node.getBoundingClientRect();
      const width = Math.ceil(rect.width);
      const height = Math.ceil(rect.height + rect.top); // include top padding offset from viewport

      try {
        const win = getCurrentWindow();
        await win.setSize(new LogicalSize(width, height));
        setWinSize({ width, height });
      } catch (e) {
        // ignore if not allowed on platform
      }
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  return (
    <main className="container" ref={containerRef as any}>
      <button className="drag-button" title="Drag the window by holding this button">
        Drag Me
      </button>

      <select
        className="theme-toggle"
        value={theme}
        onChange={(e) => setTheme(e.currentTarget.value as ThemeChoice)}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>

      {winSize && (
        <div className="no-drag" style={{ position: "fixed", top: 8, right: 10, fontSize: 12, opacity: 0.7 }}>
          {winSize.width} × {winSize.height}
        </div>
      )}
    </main>
  );
}

export default App;
