export const ELFSIGHT_PLATFORM_SCRIPT_SRC =
  'https://elfsightcdn.com/platform.js';
export const ELFSIGHT_GOOGLE_REVIEWS_CLASS =
  'elfsight-app-d0f1c3fc-b09e-4d30-9b04-6bbfddc51960';

export interface ElfsightDomLike {
  head: ElementLike;
  querySelector(selector: string): ElementLike | null;
  createElement(tagName: string): ElementLike;
}

export interface ElementLike {
  src?: string;
  async?: boolean;
  appendChild(child: ElementLike): ElementLike;
}

/**
 * Ensures the Elfsight platform script is injected into <head> at most once.
 */
export function ensureElfsightScript(doc: ElfsightDomLike): ElementLike {
  const existing = doc.querySelector(
    `script[src="${ELFSIGHT_PLATFORM_SCRIPT_SRC}"]`
  );
  if (existing) return existing;

  const script = doc.createElement('script');
  script.src = ELFSIGHT_PLATFORM_SCRIPT_SRC;
  script.async = true;
  doc.head.appendChild(script);
  return script;
}
