/**
 * FAQ 详情页（pages/support/faq-detail/index?id=）：标题、rich-text 答案、相关问题 3 条、
 * 底部「这条回答有帮助吗？」有用 / 没用按钮、原因选择弹层、已反馈态、固定「仍未解决？转人工」。
 *
 * 反馈相关的一切判定都在 logic.ts → utils/feedback.ts，页面只把 state 摊平成 data。
 */
import { getFaq, listRelated, submitFeedback } from '../../../mocks/api';
import { DEMO_DETAIL, DEMO_FAQ_ID } from '../../../utils/demo';
import type { FeedbackReason } from '../../../utils/feedback';
import { FEEDBACK_REASONS } from '../../../utils/feedback';
import { detailHandoffUrl, detailUrl, readParam } from '../../../utils/query';
import type { DetailLogicState } from './logic';
import { createDetailLogic } from './logic';

interface PageData {
  faqId: string;
  question: string;
  answerHtml: string;
  related: Array<{ id: string; question: string }>;
  feedbackTitle: string;
  reasonSheetOpen: boolean;
  reasonDraft: string;
  tappable: boolean;
  submittedTip: string;
  reasons: Array<{ key: string; label: string }>;
  notFound: boolean;
  handoffUrl: string;
  demo: string;
}

function toData(state: DetailLogicState, demo: string): PageData {
  return {
    faqId: state.faqId,
    question: state.question,
    answerHtml: state.answerHtml,
    related: state.related.map((item) => ({ id: item.id, question: item.question })),
    feedbackTitle: state.feedbackTitle,
    reasonSheetOpen: state.reasonSheetOpen,
    reasonDraft: state.reasonDraft ?? '',
    tappable: state.tappable,
    submittedTip: state.submittedTip,
    reasons: FEEDBACK_REASONS.map((item) => ({ key: item.key, label: item.label })),
    notFound: state.question === '',
    handoffUrl: detailHandoffUrl(state.faqId),
    demo,
  };
}

Page<PageData, WechatMiniprogram.Page.CustomOption>({
  data: {
    faqId: '',
    question: '',
    answerHtml: '',
    related: [],
    feedbackTitle: '这条回答有帮助吗？',
    reasonSheetOpen: false,
    reasonDraft: '',
    tappable: true,
    submittedTip: '',
    reasons: FEEDBACK_REASONS.map((item) => ({ key: item.key, label: item.label })),
    notFound: false,
    handoffUrl: '',
    demo: '',
  },

  onLoad(options: Record<string, unknown>) {
    const demo = readParam(options, 'demo');
    // 取证入口可用固定 id，真实入口用 id=
    const faqId = readParam(options, 'id') || (demo === '' ? '' : DEMO_FAQ_ID);
    const logic = createDetailLogic({ getFaq, listRelated, submitFeedback }, faqId);
    (this as unknown as { logic: typeof logic }).logic = logic;
    logic.attach((state) => {
      this.setData(toData(state, demo));
    });
    logic.load().then(() => {
      if (demo === DEMO_DETAIL.FEEDBACK) {
        // 预置：点「没用」→ 选「没解决」，与真实点击走同一个状态机
        logic.tapNotUsefulButton();
        logic.chooseReason('not_solved');
        return;
      }
      if (demo === DEMO_DETAIL.SUBMITTED) {
        logic.jumpToSubmitted('not_solved');
      }
    });
  },

  getLogic(): ReturnType<typeof createDetailLogic> {
    return (this as unknown as { logic: ReturnType<typeof createDetailLogic> }).logic;
  },

  onUseful() {
    this.getLogic().tapUsefulButton();
  },

  onNotUseful() {
    this.getLogic().tapNotUsefulButton();
  },

  onReasonTap(event: WechatMiniprogram.BaseEvent) {
    const raw = String(event.currentTarget.dataset.key || '');
    if (raw === '') {
      return;
    }
    this.getLogic().chooseReason(raw as FeedbackReason);
  },

  onSubmitFeedback() {
    this.getLogic().submit();
  },

  onRelatedTap(event: WechatMiniprogram.BaseEvent) {
    const id = String(event.currentTarget.dataset.id || '');
    if (id === '') {
      return;
    }
    wx.redirectTo({ url: detailUrl(id) });
  },

  onHandoff() {
    wx.navigateTo({ url: detailHandoffUrl(this.getLogic().getState().faqId) });
  },
});
