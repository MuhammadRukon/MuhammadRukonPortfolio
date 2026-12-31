"use client";

/** Both labels are rendered and CSS shows one, so the server HTML is right for either theme. */
export function ThemeToggle({ className }: { className: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => (root.dataset.theme = next);
    try {
      localStorage.setItem("rukon-look", next);
    } catch {}
    if (document.startViewTransition) {
      document.startViewTransition(apply);
    } else {
      root.classList.add("theme-fade");
      apply();
      setTimeout(() => root.classList.remove("theme-fade"), 500);
    }
  };

  return (
    <button type="button" className={className} onClick={toggle}>
      <span className="sr-only">Switch to </span>
      <span className="to-light">Light</span>
      <span className="to-dark">Dark</span>
      <span className="sr-only"> mode</span>
    </button>
  );
}
