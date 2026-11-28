import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_WAIT_MS, createFakeClock, debounce } from '../miniprogram/utils/debounce';

describe('AC1 防抖调度器：窗口内只执行最后一次', () => {
  it('默认等待 400ms（验收标准写死的数字）', () => {
    expect(DEFAULT_WAIT_MS).toBe(400);
  });

  it('单次调用：推进 399ms 不执行，推进到 400ms 恰好执行一次', () => {
    const clock = createFakeClock();
    const fn = vi.fn();
    const d = debounce(fn, 400, clock);
    d('a');
    clock.advance(399);
    expect(fn).toHaveBeenCalledTimes(0);
    clock.advance(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('a');
  });

  it('连续 5 次输入（间隔 0/100/200/300ms）：到 399ms 仍 0 次，到 400ms 恰好 1 次，参数是最后一次', () => {
    const clock = createFakeClock();
    const calls: string[] = [];
    const d = debounce((value: string) => calls.push(value), 400, clock);
    d('i1');
    clock.advance(100);
    d('i2');
    clock.advance(100);
    d('i3');
    clock.advance(100);
    d('i4');
    clock.advance(100);
    d('i5');
    // 从最后一次输入算起，只过了 399ms
    clock.advance(399);
    expect(calls.length).toBe(0);
    clock.advance(1);
    expect(calls).toEqual(['i5']);
  });

  it('每来一个新字符都重置计时：间隔 200ms 连打两次，最终仍只执行一次', () => {
    const clock = createFakeClock();
    const calls: string[] = [];
    const d = debounce((value: string) => calls.push(value), 400, clock);
    d('会员');
    clock.advance(200);
    d('会员 权益');
    clock.advance(399);
    expect(calls.length).toBe(0);
    clock.advance(1);
    expect(calls).toEqual(['会员 权益']);
  });

  it('cancel() 之后推进 10 秒也不再触发', () => {
    const clock = createFakeClock();
    const fn = vi.fn();
    const d = debounce(fn, 400, clock);
    d('x');
    d.cancel();
    clock.advance(10000);
    expect(fn).toHaveBeenCalledTimes(0);
    expect(d.pending()).toBe(false);
  });

  it('flush() 立即补发挂起的那一次，且不会再被计时器二次触发', () => {
    const clock = createFakeClock();
    const calls: string[] = [];
    const d = debounce((value: string) => calls.push(value), 400, clock);
    d('pending');
    expect(d.pending()).toBe(true);
    d.flush();
    expect(calls).toEqual(['pending']);
    expect(d.pending()).toBe(false);
    clock.advance(10000);
    expect(calls).toEqual(['pending']);
  });

  it('两次互不重叠的调用会各自执行一次', () => {
    const clock = createFakeClock();
    const calls: string[] = [];
    const d = debounce((value: string) => calls.push(value), 400, clock);
    d('first');
    clock.advance(400);
    d('second');
    clock.advance(400);
    expect(calls).toEqual(['first', 'second']);
  });

  it('没有挂起时 flush() 是空操作，不会凭空执行', () => {
    const clock = createFakeClock();
    const fn = vi.fn();
    const d = debounce(fn, 400, clock);
    d.flush();
    expect(fn).toHaveBeenCalledTimes(0);
  });
});
