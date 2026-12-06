export type ScreenKey =
  | "home"
  | "meet-micah"
  | "our-approach"
  | "conditions"
  | "how-it-works"
  | "resources-faqs";

let activeScreenKey: ScreenKey | null = null;

export function getActiveScreen(): ScreenKey | null {
  return activeScreenKey;
}

export function setActiveScreen(screenKey: ScreenKey): void {
  activeScreenKey = screenKey;
}
