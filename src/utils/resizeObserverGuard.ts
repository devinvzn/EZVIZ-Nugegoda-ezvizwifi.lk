export const BENIGN_RESIZE_OBSERVER_MESSAGES = [
  'ResizeObserver loop completed with undelivered notifications.',
  'ResizeObserver loop limit exceeded',
] as const;

export function isBenignResizeObserverError(message: unknown): boolean {
  if (typeof message !== 'string') return false;
  const trimmed = message.trim();
  return (
    trimmed.includes('ResizeObserver loop completed with undelivered notifications') ||
    trimmed.includes('ResizeObserver loop limit exceeded')
  );
}

export interface ResizeObserverLike {
  observe(target: Element, options?: ResizeObserverOptions): void;
  unobserve(target: Element): void;
  disconnect(): void;
}

export interface ResizeObserverConstructorLike {
  new (callback: ResizeObserverCallback): ResizeObserverLike;
}

export interface GuardTargetWindow {
  __ezvizResizeObserverGuardInstalled?: boolean;
  ResizeObserver?: ResizeObserverConstructorLike;
  requestAnimationFrame?: (cb: FrameRequestCallback) => number;
  cancelAnimationFrame?: (id: number) => void;
  addEventListener?: (
    type: string,
    listener: (event: {
      message?: unknown;
      preventDefault?: () => void;
      stopImmediatePropagation?: () => void;
    }) => void,
    options?: boolean | AddEventListenerOptions
  ) => void;
}

/**
 * Prevents synchronous same-frame ResizeObserver layout feedback loops (common in
 * third-party dynamic widgets like Elfsight Google Reviews and animated containers)
 * by scheduling observer callbacks on the next animation frame and ignoring only the
 * benign ResizeObserver undelivered-notification spec warning.
 */
export function installResizeObserverGuard(win: GuardTargetWindow): boolean {
  if (!win || win.__ezvizResizeObserverGuardInstalled) {
    return false;
  }
  win.__ezvizResizeObserverGuardInstalled = true;

  const NativeResizeObserver = win.ResizeObserver;
  if (
    typeof NativeResizeObserver === 'function' &&
    typeof win.requestAnimationFrame === 'function' &&
    typeof win.cancelAnimationFrame === 'function'
  ) {
    const BaseResizeObserver = NativeResizeObserver;
    const raf = win.requestAnimationFrame.bind(win);
    const caf = win.cancelAnimationFrame.bind(win);

    class SafeResizeObserver implements ResizeObserverLike {
      private nativeObserver: ResizeObserverLike;
      private rafId: number | null = null;
      private disconnected = false;

      constructor(callback: ResizeObserverCallback) {
        this.nativeObserver = new BaseResizeObserver((entries, observer) => {
          if (this.disconnected) return;
          if (this.rafId !== null) {
            caf(this.rafId);
          }
          this.rafId = raf(() => {
            this.rafId = null;
            if (this.disconnected) return;
            callback(entries, observer);
          });
        });
      }

      observe(target: Element, options?: ResizeObserverOptions): void {
        this.disconnected = false;
        this.nativeObserver.observe(target, options);
      }

      unobserve(target: Element): void {
        this.nativeObserver.unobserve(target);
      }

      disconnect(): void {
        this.disconnected = true;
        if (this.rafId !== null) {
          caf(this.rafId);
          this.rafId = null;
        }
        this.nativeObserver.disconnect();
      }
    }

    win.ResizeObserver = SafeResizeObserver as unknown as ResizeObserverConstructorLike;
  }

  if (typeof win.addEventListener === 'function') {
    win.addEventListener(
      'error',
      (event) => {
        if (isBenignResizeObserverError(event?.message)) {
          event.stopImmediatePropagation?.();
          event.preventDefault?.();
        }
      },
      true
    );
  }

  return true;
}
