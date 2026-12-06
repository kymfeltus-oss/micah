import "../tokens.css";
import "../styles.css";
import { initializeNavigation } from "./features/navigation";
import { queryOne } from "./shared/dom";
import { initializeLazyImages } from "./utils/lazyImages";
import { getPlatformName, isNative } from "./utils/platform";

function initializeCopyrightYear(): void {
  const yearElement = queryOne<HTMLElement>("#copyright-year");
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
}

function initializePlatformEnvironment(): void {
  const root = document.documentElement;
  root.dataset.platform = getPlatformName();
  root.classList.toggle("is-native", isNative());
}

initializePlatformEnvironment();
initializeNavigation();
initializeLazyImages();
initializeCopyrightYear();
