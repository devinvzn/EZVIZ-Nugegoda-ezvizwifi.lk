import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkElfsightWidgetAvailable,
  ELFSIGHT_GOOGLE_REVIEWS_CLASS,
  ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID,
  ELFSIGHT_PLATFORM_SCRIPT_SRC,
  ElfsightDomLike,
  ElementLike,
  ensureElfsightScript,
} from './elfsightHost';

class MockElement implements ElementLike {
  src = '';
  async = false;
  children: MockElement[] = [];

  constructor(public readonly tagName: string) {}

  appendChild(child: ElementLike): ElementLike {
    const node = child as MockElement;
    this.children.push(node);
    return node;
  }
}

function createMockDom(): { doc: ElfsightDomLike; head: MockElement } {
  const head = new MockElement('head');

  const doc: ElfsightDomLike = {
    head,
    querySelector(selector: string) {
      if (selector.startsWith('script[src="')) {
        const src = selector.slice('script[src="'.length, -2);
        return (
          head.children.find((el) => el.tagName === 'script' && el.src === src) ??
          null
        );
      }
      return null;
    },
    createElement(tagName: string) {
      return new MockElement(tagName);
    },
  };

  return { doc, head };
}

test('ensureElfsightScript injects the platform script once and reuses it on repeat calls', () => {
  const { doc, head } = createMockDom();

  const first = ensureElfsightScript(doc);
  const second = ensureElfsightScript(doc);

  assert.equal(first, second);
  assert.equal(head.children.length, 1);
  assert.equal(head.children[0].src, ELFSIGHT_PLATFORM_SCRIPT_SRC);
  assert.equal(head.children[0].async, true);
});

test('ELFSIGHT_GOOGLE_REVIEWS_CLASS matches the configured Elfsight app ID', () => {
  assert.equal(
    ELFSIGHT_GOOGLE_REVIEWS_CLASS,
    'elfsight-app-d0f1c3fc-b09e-4d30-9b04-6bbfddc51960'
  );
});

test('checkElfsightWidgetAvailable detects APP_VIEWS_LIMIT_REACHED without throwing', async () => {
  const mockFetch = (async () =>
    new Response(
      JSON.stringify({
        status: 1,
        data: {
          widgets: {
            [ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID]: {
              status: 0,
              reason: 'APP_VIEWS_LIMIT_REACHED',
            },
          },
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )) as unknown as typeof fetch;

  const res = await checkElfsightWidgetAvailable(
    ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID,
    mockFetch
  );
  assert.equal(res.available, false);
  assert.equal(res.reason, 'APP_VIEWS_LIMIT_REACHED');
});

test('checkElfsightWidgetAvailable returns available=true when Elfsight widget is active', async () => {
  const mockFetch = (async () =>
    new Response(
      JSON.stringify({
        status: 1,
        data: {
          widgets: {
            [ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID]: {
              status: 1,
            },
          },
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )) as unknown as typeof fetch;

  const res = await checkElfsightWidgetAvailable(
    ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID,
    mockFetch
  );
  assert.equal(res.available, true);
});

test('checkElfsightWidgetAvailable degrades cleanly on network failure', async () => {
  const failingFetch = (async () => {
    throw new Error('Network unreachable');
  }) as unknown as typeof fetch;

  const res = await checkElfsightWidgetAvailable(
    ELFSIGHT_GOOGLE_REVIEWS_WIDGET_ID,
    failingFetch
  );
  assert.equal(res.available, false);
  assert.equal(res.reason, 'NETWORK_ERROR');
});
