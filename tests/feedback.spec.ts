import { describe, expect, it } from 'vitest';
import {
  FEEDBACK_REASONS,
  IDLE,
  canTap,
  feedbackLabel,
  isSubmitted,
  pickReason,
  showReasonSheet,
  submitFail,
  submitOk,
  submitStart,
  tapNotUseful,
  tapUseful,
} from '../miniprogram/utils/feedback';
import type { FeedbackState } from '../miniprogram/utils/feedback';

/** 走到「已反馈」的完整路径：点没用 → 选没解决 → 提交 → 成功 */
function toSubmitted(): FeedbackState {
  let state: FeedbackState = IDLE;
  state = tapNotUseful(state);
  state = pickReason(state, 'not_solved');
  state = submitStart(state);
  state = submitOk(state, false);
  return state;
}

describe('AC3 有用 / 没用状态机', () => {
  it('原因选项恰好三项，文案是没解决 / 看不懂 / 信息过时', () => {
    expect(FEEDBACK_REASONS.map((item) => item.key)).toEqual(['not_solved', 'not_understood', 'outdated']);
    expect(FEEDBACK_REASONS.map((item) => item.label)).toEqual(['没解决', '看不懂', '信息过时']);
  });

  it('idle → picking：点「没用」弹出原因选择，初始未选', () => {
    const state = tapNotUseful(IDLE);
    expect(state.status).toBe('picking');
    expect(state.status === 'picking' ? state.draft : 'x').toBeNull();
    expect(showReasonSheet(state)).toBe(true);
    expect(canTap(state)).toBe(true);
  });

  it('pickReason 记下选择，未选原因时 submitStart 原样返回（不发起提交）', () => {
    const picking = tapNotUseful(IDLE);
    const stillNoDraft = submitStart(picking);
    expect(stillNoDraft).toBe(picking);
    const picked = pickReason(picking, 'not_understood');
    expect(picked.status === 'picking' ? picked.draft : null).toBe('not_understood');
    const submitting = submitStart(picked);
    expect(submitting.status).toBe('submitting');
    expect(submitting.status === 'submitting' ? submitting.reason : null).toBe('not_understood');
  });

  it('走完全流程后进入 submitted，按钮文案变「已反馈」', () => {
    const state = toSubmitted();
    expect(state.status).toBe('submitted');
    expect(state.status === 'submitted' ? state.useful : null).toBe(false);
    expect(state.status === 'submitted' ? state.reason : null).toBe('not_solved');
    expect(feedbackLabel(state)).toBe('已反馈');
    expect(isSubmitted(state)).toBe(true);
    expect(canTap(state)).toBe(false);
    expect(showReasonSheet(state)).toBe(false);
  });

  it('提交中（submitting）拒绝一切新动作，也不会被再次提交', () => {
    const submitting: FeedbackState = { status: 'submitting', reason: 'outdated' };
    expect(tapUseful(submitting)).toBe(submitting);
    expect(tapNotUseful(submitting)).toBe(submitting);
    expect(pickReason(submitting, 'not_solved')).toBe(submitting);
    expect(submitStart(submitting)).toBe(submitting);
    expect(canTap(submitting)).toBe(false);
    expect(feedbackLabel(submitting)).toBe('提交中');
  });

  it('已反馈后连点 3 次「没用」：每次都返回同一个对象（=== 同一）', () => {
    const submitted = toSubmitted();
    const a = tapNotUseful(submitted);
    const b = tapNotUseful(submitted);
    const c = tapNotUseful(submitted);
    expect(a).toBe(submitted);
    expect(b).toBe(submitted);
    expect(c).toBe(submitted);
    expect(a.status).toBe('submitted');
  });

  it('已反馈后 pickReason / submitStart / submitFail / tapUseful 全部原样返回', () => {
    const submitted = toSubmitted();
    expect(pickReason(submitted, 'outdated')).toBe(submitted);
    expect(submitStart(submitted)).toBe(submitted);
    expect(submitFail(submitted)).toBe(submitted);
    expect(tapUseful(submitted)).toBe(submitted);
    expect(submitOk(submitted, true)).toBe(submitted);
  });

  it('点「有用」直接进 submitting 且不带原因，成功后 submitted.useful=true', () => {
    const submitting = tapUseful(IDLE);
    expect(submitting.status).toBe('submitting');
    expect(submitting.status === 'submitting' ? submitting.reason : 'x').toBeNull();
    const done = submitOk(submitting, true);
    expect(done.status === 'submitted' ? done.useful : null).toBe(true);
    expect(done.status === 'submitted' ? done.reason : 'x').toBeNull();
    expect(feedbackLabel(done)).toBe('已反馈');
  });

  it('提交失败可从 failed 重试，reason 保留原选择', () => {
    let state: FeedbackState = IDLE;
    state = tapNotUseful(state);
    state = pickReason(state, 'outdated');
    state = submitStart(state);
    const failed = submitFail(state);
    expect(failed.status).toBe('failed');
    expect(failed.status === 'failed' ? failed.reason : null).toBe('outdated');
    expect(canTap(failed)).toBe(true);
    const retry = submitStart(failed);
    expect(retry.status).toBe('submitting');
    expect(retry.status === 'submitting' ? retry.reason : null).toBe('outdated');
    const ok = submitOk(retry, false);
    expect(ok.status).toBe('submitted');
  });

  it('submitOk 只接受 submitting 态；idle / picking 调它不会凭空变成已反馈', () => {
    expect(submitOk(IDLE, true)).toBe(IDLE);
    const picking = tapNotUseful(IDLE);
    expect(submitOk(picking, false)).toBe(picking);
    expect(submitFail(IDLE)).toBe(IDLE);
    expect(submitFail(picking)).toBe(picking);
  });

  it('已反馈是一个吸收态：从任何状态反复施加任何动作都不会离开', () => {
    const submitted = toSubmitted();
    const actions = [tapUseful, tapNotUseful];
    let state: FeedbackState = submitted;
    for (let round = 0; round < 3; round += 1) {
      for (const action of actions) {
        state = action(state);
        expect(state.status).toBe('submitted');
        expect(state).toBe(submitted);
      }
    }
  });
});
