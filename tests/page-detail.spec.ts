import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createDetailLogic } from '../miniprogram/pages/support/faq-detail/logic';
import * as api from '../miniprogram/mocks/api';
import { DEMO_FAQ_ID } from '../miniprogram/utils/demo';
import type { FaqItem } from '../miniprogram/mocks/types';

beforeEach(() => {
  api.feedbackCalls.reset();
});

function build(faqId = DEMO_FAQ_ID) {
  return createDetailLogic(
    { getFaq: api.getFaq, listRelated: api.listRelated, submitFeedback: api.submitFeedback },
    faqId,
  );
}

describe('详情页：标题、富文本、相关问题', () => {
  it('load() 取到标题与答案，答案里保留 <strong> 与 <ul><li> 结构', async () => {
    const logic = build('FAQ-1011');
    await logic.load();
    const state = logic.getState();
    expect(state.question).toBe('会议室免费时长怎么计算');
    expect(state.answerHtml.indexOf('<strong>')).toBeGreaterThanOrEqual(0);
    expect(state.answerHtml.indexOf('<ul>')).toBeGreaterThanOrEqual(0);
    expect(state.answerHtml.indexOf('<li>')).toBeGreaterThanOrEqual(0);
  });

  it('相关问题恰好 3 条，且不含自己', async () => {
    const logic = build(DEMO_FAQ_ID);
    await logic.load();
    const related = logic.getState().related;
    expect(related.length).toBe(3);
    expect(related.every((item: FaqItem) => item.id !== DEMO_FAQ_ID)).toBe(true);
    expect(related.every((item: FaqItem) => item.categoryId === 'member-benefit')).toBe(true);
  });

  it('id 不存在时 question 为空串（页面显示「问题不存在」而不是白屏）', async () => {
    const logic = build('FAQ-9999');
    await logic.load();
    expect(logic.getState().question).toBe('');
    expect(logic.getState().related.length).toBe(0);
  });
});

describe('AC3 点没用 → 选原因 → 变已反馈且不能重复提交', () => {
  it('完整路径：点没用弹出原因面板，选「没解决」，提交后按钮文案变「已反馈」', async () => {
    const logic = build();
    await logic.load();
    expect(logic.getState().feedbackTitle).toBe('这条回答有帮助吗？');
    logic.tapNotUsefulButton();
    expect(logic.getState().reasonSheetOpen).toBe(true);
    logic.chooseReason('not_solved');
    expect(logic.getState().reasonDraft).toBe('not_solved');
    await logic.submit();
    const state = logic.getState();
    expect(state.feedbackTitle).toBe('已反馈');
    expect(state.reasonSheetOpen).toBe(false);
    expect(state.tappable).toBe(false);
    expect(state.submittedTip.length).toBeGreaterThan(0);
    expect(api.feedbackCalls.count).toBe(1);
  });

  it('已反馈后连点 3 次「没用」+ 3 次「提交」：mock 仍只被调用 1 次', async () => {
    const logic = build();
    await logic.load();
    logic.tapNotUsefulButton();
    logic.chooseReason('not_understood');
    await logic.submit();
    expect(api.feedbackCalls.count).toBe(1);
    for (let i = 0; i < 3; i += 1) {
      logic.tapNotUsefulButton();
      await logic.submit();
    }
    expect(api.feedbackCalls.count).toBe(1);
    expect(logic.getState().feedbackTitle).toBe('已反馈');
    expect(logic.getState().reasonSheetOpen).toBe(false);
  });

  it('没选原因就点提交：不发请求，状态仍停在 picking', async () => {
    const logic = build();
    await logic.load();
    logic.tapNotUsefulButton();
    await logic.submit();
    expect(api.feedbackCalls.count).toBe(0);
    expect(logic.getState().reasonSheetOpen).toBe(true);
    expect(logic.getState().tappable).toBe(true);
  });

  it('三个原因都能走通，提交后按钮文案都是「已反馈」', async () => {
    for (const reason of ['not_solved', 'not_understood', 'outdated'] as const) {
      api.feedbackCalls.reset();
      const logic = build();
      await logic.load();
      logic.tapNotUsefulButton();
      logic.chooseReason(reason);
      await logic.submit();
      expect(logic.getState().feedbackTitle).toBe('已反馈');
      expect(api.feedbackCalls.count).toBe(1);
    }
  });

  it('点「有用」也是一次提交，成功后同样是「已反馈」', async () => {
    const logic = build();
    await logic.load();
    await logic.tapUsefulButton();
    expect(logic.getState().feedbackTitle).toBe('已反馈');
    expect(api.feedbackCalls.count).toBe(1);
    await logic.tapUsefulButton();
    expect(api.feedbackCalls.count).toBe(1);
  });

  it('提交失败可从 failed 重试成功，不会卡在「提交中」', async () => {
    let attempts = 0;
    const flaky = vi.fn(() => {
      attempts += 1;
      if (attempts === 1) {
        return Promise.reject(new Error('network'));
      }
      return Promise.resolve({ ok: true as const });
    });
    const logic = createDetailLogic(
      { getFaq: api.getFaq, listRelated: api.listRelated, submitFeedback: flaky },
      DEMO_FAQ_ID,
    );
    await logic.load();
    logic.tapNotUsefulButton();
    logic.chooseReason('outdated');
    await logic.submit();
    expect(logic.getState().tappable).toBe(true);
    expect(logic.getState().feedbackTitle).not.toBe('已反馈');
    await logic.submit();
    expect(logic.getState().feedbackTitle).toBe('已反馈');
    expect(attempts).toBe(2);
  });
});

describe('demo=detail-feedback / detail-submitted 与真实交互同源', () => {
  it('jumpToSubmitted 走的是「点没用 → 选原因 → 提交成功」三步，状态与真实提交一致', async () => {
    const logic = build();
    await logic.load();
    logic.jumpToSubmitted('not_solved');
    const state = logic.getState();
    expect(state.feedbackTitle).toBe('已反馈');
    expect(state.tappable).toBe(false);
    expect(state.reasonSheetOpen).toBe(false);
    expect(state.feedback.status).toBe('submitted');
    expect(state.feedback.status === 'submitted' ? state.feedback.useful : null).toBe(false);
    expect(state.feedback.status === 'submitted' ? state.feedback.reason : null).toBe('not_solved');
  });

  it('demo=detail-feedback 预置：reasonSheetOpen=true 且 reasonDraft=not_solved', async () => {
    const logic = build();
    await logic.load();
    logic.tapNotUsefulButton();
    logic.chooseReason('not_solved');
    const state = logic.getState();
    expect(state.reasonSheetOpen).toBe(true);
    expect(state.reasonDraft).toBe('not_solved');
    expect(state.feedbackTitle).toBe('这条回答有帮助吗？');
    expect(state.tappable).toBe(true);
  });
});
