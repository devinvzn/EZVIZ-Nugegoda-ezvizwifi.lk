export const ELFSIGHT_PLATFORM_SCRIPT_SRC =
  'https://elfsightcdn.com/platform.js';
export const ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID =
  'd0f1c3fc-b09e-4d30-9b04-6bbfddc51960';
export const ELFSIGHT_GOOGLE_REVIEWS_CLASS = `elfsight-app-${ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID}`;
export const ELFSIGHT_BOOT_ENDPOINT = 'https://core.service.elfsight.com/p/boot/';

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

export interface ElfsightAvailabilityResult {
  available: boolean;
  reason?: string;
}

interface ElfsightBootWidgetEntry {
  status?: number | boolean;
  reason?: string;
}

interface ElfsightBootResponse {
  status?: number | boolean;
  data?: {
    widgets?: Record<string, ElfsightBootWidgetEntry | undefined>;
  };
}

/**
 * Checks whether an Elfsight widget is currently active before loading platform.js,
 * preventing unhandled `eapps.Platform throws: ... APP_VIEWS_LIMIT_REACHED` console
 * errors when the monthly free-tier view cap has been reached.
 */
export async function checkElfsightWidgetAvailable(
  widgetId: string = ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 4000
): Promise<ElfsightAvailabilityResult> {
  if (!widgetId) {
    return { available: false, reason: 'MISSING_WIDGET_ID' };
  }

  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer =
    controller !== null
      ? setTimeout(() => controller.abort(), timeoutMs)
      : null;

  try {
    const url = `${ELFSIGHT_BOOT_ENDPOINT}?w=${encodeURIComponent(widgetId)}`;
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    });

    if (!response.ok) {
      return { available: false, reason: `HTTP_${response.status}` };
    }

    const payload = (await response.json()) as ElfsightBootResponse | null;
    const widget = payload?.data?.widgets?.[widgetId];
    if (!widget) {
      return { available: false, reason: 'WIDGET_NOT_FOUND' };
    }

    const isActive = widget.status === 1 || widget.status === true;
    if (!isActive || widget.reason) {
      return {
        available: false,
        reason: widget.reason || 'WIDGET_UNAVAILABLE',
      };
    }

    return { available: true };
  } catch {
    return { available: false, reason: 'NETWORK_ERROR' };
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
  }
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
