"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_WAIT_MS = void 0;
exports.debounce = debounce;
exports.createFakeClock = createFakeClock;
exports.DEFAULT_WAIT_MS = 400;
function resolveTimers(timers) {
    if (timers) {
        return timers;
    }
    return {
        setTimeout: (handler, ms) => setTimeout(handler, ms),
        clearTimeout: (id) => {
            clearTimeout(id);
        },
    };
}
function debounce(fn, wait = exports.DEFAULT_WAIT_MS, timers) {
    const clock = resolveTimers(timers);
    let timerId = null;
    let lastArgs = null;
    const clear = () => {
        if (timerId !== null) {
            clock.clearTimeout(timerId);
            timerId = null;
        }
    };
    const debounced = ((...args) => {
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
    });
    debounced.cancel = () => {
        clear();
        lastArgs = null;
    };
    debounced.flush = () => {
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
    debounced.pending = () => timerId !== null;
    return debounced;
}
function createFakeClock() {
    let now = 0;
    let seq = 0;
    let entries = [];
    return {
        setTimeout(handler, ms) {
            seq += 1;
            entries.push({ id: seq, at: now + ms, handler });
            return seq;
        },
        clearTimeout(id) {
            entries = entries.filter((item) => item.id !== id);
        },
        advance(ms) {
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
        size() {
            return entries.length;
        },
    };
}
