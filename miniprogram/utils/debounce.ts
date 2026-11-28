/**
 * 尾部触发的防抖调度器（AC1 的核心）。
 *
 * 语义只有三条：
 *   1. 窗口内每次新调用都重置计时，只有「最后一次」会真正执行（trailing edge）；
 *   2. cancel() 丢掉挂起的那一次，此后推进多久都不再触发；
 *   3. flush() 立即执行挂起的那一次并清掉计时器。
 *
 * 计时器由参数注入（默认全局 setTimeout/clearTimeout），单元测试用假计时器推进时间，不真 sleep。
 */

export interface Timers {
  setTimeout: (handler: () => void, ms: number) => number;
  clearTimeout: (id: number) => void;
}

export interface Debounced<T extends unknown[]> {
  (...args: T): void;
  /** 丢掉挂起的那一次，不再触发 */
  cancel(): void;
  /** 立即执行挂起的那一次 */
  flush(): void;
  /** 是否有挂起未执行的那一次 */
  pending(): boolean;
}

export const DEFAULT_WAIT_MS = 400;

function resolveTimers(timers?: Timers): Timers {
  if (timers) {
    return timers;
  }
  return {
    setTimeout: (handler: () => void, ms: number) => setTimeout(handler, ms) as unknown as number,
    clearTimeout: (id: number) => {
      clearTimeout(id as unknown as ReturnType<typeof setTimeout>);
    },
  };
}

export function debounce<T extends unknown[]>(
  fn: (...args: T) => void,
  wait: number = DEFAULT_WAIT_MS,
  timers?: Timers,
): Debounced<T> {
  const clock = resolveTimers(timers);
  let timerId: number | null = null;
  let lastArgs: T | null = null;

  const clear = (): void => {
    if (timerId !== null) {
      clock.clearTimeout(timerId);
      timerId = null;
    }
  };

  const debounced = ((...args: T): void => {
    // 窗口内的新调用一律重置计时：既清掉旧计时器，也把参数换成最新一次
    clear();
    lastArgs = args;
    timerId = clock.setTimeout(() => {
      timerId = null;
      const pendingArgs = lastArgs;
      lastArgs = null;
      if (pendingArgs) {
        fn(...pendingArgs);
      }
    }, wait);
  }) as Debounced<T>;

  debounced.cancel = (): void => {
    clear();
    lastArgs = null;
  };

  debounced.flush = (): void => {
    if (timerId === null) {
      return;
    }
    clear();
    const pendingArgs = lastArgs;
    lastArgs = null;
    if (pendingArgs) {
      fn(...pendingArgs);
    }
  };

  debounced.pending = (): boolean => timerId !== null;

  return debounced;
}

/** 假计时器：把 setTimeout 变成手动推进，供单元测试使用，不依赖真实等待 */
export interface FakeClock extends Timers {
  advance(ms: number): void;
  /** 当前挂起的计时器数量 */
  size(): number;
}

export function createFakeClock(): FakeClock {
  interface Entry {
    id: number;
    at: number;
    handler: () => void;
  }
  let now = 0;
  let seq = 0;
  let entries: Entry[] = [];

  return {
    setTimeout(handler: () => void, ms: number): number {
      seq += 1;
      entries.push({ id: seq, at: now + ms, handler });
      return seq;
    },
    clearTimeout(id: number): void {
      entries = entries.filter((item) => item.id !== id);
    },
    advance(ms: number): void {
      const target = now + ms;
      // 按到期时间顺序逐个触发；同一批里新挂上的计时器按自身到期时间参与后续判断
      for (;;) {
        const due = entries
          .filter((item) => item.at <= target)
          .sort((a, b) => a.at - b.at || a.id - b.id)[0];
        if (!due) {
          break;
        }
        entries = entries.filter((item) => item.id !== due.id);
        now = due.at;
        due.handler();
      }
      now = target;
    },
    size(): number {
      return entries.length;
    },
  };
}
