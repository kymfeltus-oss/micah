export function queryAll<T extends Element>(selector: string): T[] {
  return Array.from(document.querySelectorAll<T>(selector));
}

export function queryOne<T extends Element>(selector: string): T | null {
  return document.querySelector<T>(selector);
}
