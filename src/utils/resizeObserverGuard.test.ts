import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GuardTargetWindow,
  installResizeObserverGuard,
  isBenignResizeObserverError,
  ResizeObserverConstructorLike,
} from './resizeObserverGuard';

describe('resizeObserverGuard', () => {
  it('matches only benign ResizeObserver loop spec warnings and leaves real errors untouched', () => {
    assert.equal(
      isBenignResizeObserverError(
        'ResizeObserver loop completed with undelivered notifications.'
      ),
      true
    );
    assert.equal(
      isBenignResizeObserverError('ResizeObserver loop limit exceeded'),
      true
    );
    assert.equal(isBenignResizeObserverError('TypeError: Cannot read properties of null'), false);
    assert.equal(isBenignResizeObserverError(null), false);
    assert.equal(isBenignResizeObserverError(undefined), false);
  });

  it('defers ResizeObserver callbacks to rAF, cancels on disconnect, and stays idempotent', () => {
    let triggeredNativeCb: ResizeObserverCallback | null = null;
    const queuedFrames = new Map<number, FrameRequestCallback>();
    let nextFrameId = 1;
    let disconnectedCount = 0;

    class MockResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        triggeredNativeCb = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {
        disconnectedCount += 1;
      }
    }

    const errorListeners: Array<
      (event: {
        message?: unknown;
        preventDefault?: () => void;
        stopImmediatePropagation?: () => void;
      }) => void
    > = [];

    const mockWin: GuardTargetWindow = {
      ResizeObserver: MockResizeObserver as unknown as ResizeObserverConstructorLike,
      requestAnimationFrame(cb) {
        const id = nextFrameId++;
        queuedFrames.set(id, cb);
        return id;
      },
      cancelAnimationFrame(id) {
        queuedFrames.delete(id);
      },
      addEventListener(type, listener) {
        if (type === 'error') errorListeners.push(listener);
      },
    };

    assert.equal(installResizeObserverGuard(mockWin), true);
    assert.equal(installResizeObserverGuard(mockWin), false);

    let callCount = 0;
    const obs = new mockWin.ResizeObserver!(() => {
      callCount += 1;
    });
    obs.observe({} as Element);

    // Triggering native callback twice in same frame coalesces to 1 rAF delivery
    triggeredNativeCb!([], obs as unknown as ResizeObserver);
    triggeredNativeCb!([], obs as unknown as ResizeObserver);
    assert.equal(callCount, 0);
    assert.equal(queuedFrames.size, 1);

    for (const cb of queuedFrames.values()) {
      cb(16);
    }
    queuedFrames.clear();
    assert.equal(callCount, 1);

    // Disconnecting cancels pending rAF delivery cleanly
    triggeredNativeCb!([], obs as unknown as ResizeObserver);
    assert.equal(queuedFrames.size, 1);
    obs.disconnect();
    assert.equal(disconnectedCount, 1);
    assert.equal(queuedFrames.size, 0);

    // Error listener stops only benign ResizeObserver errors
    let prevented = false;
    let stopped = false;
    errorListeners[0]({
      message: 'ResizeObserver loop completed with undelivered notifications.',
      preventDefault: () => {
        prevented = true;
      },
      stopImmediatePropagation: () => {
        stopped = true;
      },
    });
    assert.equal(prevented, true);
    assert.equal(stopped, true);

    let realPrevented = false;
    errorListeners[0]({
      message: 'ReferenceError: x is not defined',
      preventDefault: () => {
        realPrevented = true;
      },
      stopImmediatePropagation: () => {
        realPrevented = true;
      },
    });
    assert.equal(realPrevented, false);
  });
});
