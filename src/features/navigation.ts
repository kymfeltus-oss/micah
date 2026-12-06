import { getActiveScreen, setActiveScreen } from "../state/navigation";
import type { ScreenKey } from "../state/navigation";
import { queryAll } from "../shared/dom";

interface ScreenDefinition {
  id: string;
  title: string;
}

interface NavigationOptions {
  updateHistory?: boolean;
  replaceHistory?: boolean;
  resetScroll?: boolean;
}

const screens: Record<ScreenKey, ScreenDefinition> = {
  home: {
    id: "screen-home",
    title: "Home | M.R.-Gen-C Psychiatry",
  },
  "meet-micah": {
    id: "screen-meet-micah",
    title: "Meet Micah | M.R.-Gen-C Psychiatry",
  },
  "our-approach": {
    id: "screen-our-approach",
    title: "Our Approach | M.R.-Gen-C Psychiatry",
  },
  conditions: {
    id: "screen-conditions",
    title: "Conditions | M.R.-Gen-C Psychiatry",
  },
  "how-it-works": {
    id: "screen-how-it-works",
    title: "How It Works | M.R.-Gen-C Psychiatry",
  },
  "resources-faqs": {
    id: "screen-resources-faqs",
    title: "Resources & FAQs | M.R.-Gen-C Psychiatry",
  },
};
const screenKeys: readonly ScreenKey[] = [
  "home",
  "meet-micah",
  "our-approach",
  "conditions",
  "how-it-works",
  "resources-faqs",
];

const screenElements = queryAll<HTMLElement>(".app-screen[data-screen]");
const navTriggers = queryAll<HTMLElement>("[data-nav-target]");

function normalizeKey(rawKey: string | null | undefined): ScreenKey {
  const key = String(rawKey || "home").replace(/^#/, "").trim().toLowerCase();
  return screenKeys.find((screenKey) => screenKey === key) ?? "home";
}

function setScreen(screenKey: string | null | undefined, options: NavigationOptions = {}): void {
  const targetKey = normalizeKey(screenKey);

  screenElements.forEach((section) => {
    const isTarget = section.dataset.screen === targetKey;
    section.hidden = !isTarget;
    section.classList.toggle("is-active", isTarget);
    if (isTarget) {
      section.removeAttribute("aria-hidden");
    } else {
      section.setAttribute("aria-hidden", "true");
    }
  });

  navTriggers.forEach((link) => {
    if (link.dataset.navTarget === targetKey) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  document.title = screens[targetKey].title;
  setActiveScreen(targetKey);

  if (options.updateHistory !== false) {
    const targetHash = `#${targetKey}`;
    if (window.location.hash !== targetHash) {
      const method = options.replaceHistory ? "replaceState" : "pushState";
      window.history[method]({ screen: targetKey }, "", targetHash);
    }
  }

  if (options.resetScroll !== false) {
    window.scrollTo(0, 0);
  }

  document.dispatchEvent(
    new CustomEvent("mrgen:screenchange", { detail: { screen: targetKey } }),
  );
}

function syncFromLocation(): void {
  const targetKey = normalizeKey(window.location.hash);
  if (targetKey !== getActiveScreen()) {
    setScreen(targetKey, { updateHistory: false });
  }
}

declare global {
  interface Window {
    MRGenCNavigation: {
      goTo: (screenKey: string) => void;
      getActiveScreen: () => ScreenKey | null;
      screens: readonly ScreenKey[];
    };
  }
}

export function initializeNavigation(): void {
  document.addEventListener("click", (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest<HTMLElement>("[data-nav-target]");
    if (
      !trigger ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    setScreen(trigger.dataset.navTarget);
  });

  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("hashchange", syncFromLocation);

  window.MRGenCNavigation = {
    goTo: (screenKey) => setScreen(screenKey),
    getActiveScreen,
    screens: screenKeys,
  };

  setScreen(window.location.hash, {
    updateHistory: true,
    replaceHistory: true,
    resetScroll: false,
  });
}
