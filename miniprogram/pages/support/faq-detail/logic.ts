/**
 * FAQ 详情页的页面逻辑（纯逻辑，不依赖 Page() 全局、不依赖 wx）。
 *
 * 反馈按钮的每一次点击都走 utils/feedback.ts 的状态机；页面自己不做 if 判断，
 * 只读状态机返回的 state。因此「已反馈后不能重复提交」是状态机的性质，不是页面的手写条件。
 */
import { feedbackCalls } from '../../../mocks/api';
import type { FaqItem, FeedbackReason } from '../../../mocks/types';
import {
  IDLE,
  canTap,
  feedbackLabel,
  pickReason,
  showReasonSheet,
  submitFail,
  submitOk,
  submitStart,
  tapNotUseful,
  tapUseful,
} from '../../../utils/feedback';
import type { FeedbackState } from '../../../utils/feedback';

export interface DetailLogicState {
  faqId: string;
  question: string;
  answerHtml: string;
  related: FaqItem[];
  feedback: FeedbackState;
  /** 按钮区文案：idle 为「这条回答有帮助吗？」，已反馈后为「已反馈」 */
  feedbackTitle: string;
  /** 原因选择面板是否展开 */
  reasonSheetOpen: boolean;
  /** 当前高亮的原因选项 */
  reasonDraft: FeedbackReason | null;
  /** 是否还能点（false 时按钮 disabled） */
  tappable: boolean;
  /** 已反馈后的结果文案：对勾 + 「感谢反馈」 */
  submittedTip: string;
}

export interface DetailLogicDeps {
  getFaq: (id: string) => Promise<FaqItem | null>;
  listRelated: (id: string) => Promise<FaqItem[]>;
  submitFeedback: (payload: { faqId: string; useful: boolean; reason: FeedbackReason | null }) => Promise<{ ok: true }>;
}

export function createDetailState(faqId: string): DetailLogicState {
  return {
    faqId,
    question: '',
    answerHtml: '',
    related: [],
    feedback: IDLE,
    feedbackTitle: feedbackLabel(IDLE),
    reasonSheetOpen: false,
    reasonDraft: null,
    tappable: canTap(IDLE),
    submittedTip: '',
  };
}

/** 把状态机的新状态合并回页面 state（页面不再自己推导任何反馈相关的布尔值） */
export function applyFeedback(state: DetailLogicState, next: FeedbackState): DetailLogicState {
  return {
    ...state,
    feedback: next,
    feedbackTitle: feedbackLabel(next),
    reasonSheetOpen: showReasonSheet(next),
    reasonDraft: next.status === 'picking' ? next.draft : null,
    tappable: canTap(next),
    submittedTip: next.status === 'submitted' ? '感谢反馈，我们会持续改进' : '',
  };
}

export interface DetailLogic {
  getState(): DetailLogicState;
  attach(listener: (state: DetailLogicState) => void): void;
  load(): Promise<DetailLogicState>;
  /** 点「这条回答有帮助吗？- 有用」 */
  tapUsefulButton(): Promise<DetailLogicState>;
  /** 点「没用」→ 展开原因选择 */
  tapNotUsefulButton(): DetailLogicState;
  /** 在原因面板里选一项 */
  chooseReason(reason: FeedbackReason): DetailLogicState;
  /** 点「提交」：没选原因不提交，已反馈不再提交 */
  submit(): Promise<DetailLogicState>;
  /** 直接置为已反馈（截图取证用的 demo 分支也走这里，保证与真实提交同一套状态机） */
  jumpToSubmitted(reason: FeedbackReason): DetailLogicState;
}

export function createDetailLogic(deps: DetailLogicDeps, faqId: string): DetailLogic {
  let state = createDetailState(faqId);
  const listeners: Array<(s: DetailLogicState) => void> = [];

  const emit = (): DetailLogicState => {
    for (const listener of listeners) {
      listener(state);
    }
    return state;
  };

  const setFeedback = (next: FeedbackState): DetailLogicState => {
    state = applyFeedback(state, next);
    return emit();
  };

  return {
    getState: () => state,
    attach(listener) {
      listeners.push(listener);
    },

    load() {
      return Promise.all([deps.getFaq(faqId), deps.listRelated(faqId)]).then(([item, related]) => {
        state = {
          ...state,
          question: item ? item.question : '',
          answerHtml: item ? item.answerHtml : '',
          related: item ? related : [],
        };
        return emit();
      });
    },

    tapUsefulButton() {
      if (!canTap(state.feedback)) {
        return Promise.resolve(state);
      }
      // 先推进状态机（idle → submitting），再发请求；已反馈时上面这行直接返回，不会发出请求
      setFeedback(tapUseful(state.feedback));
      return deps
        .submitFeedback({ faqId, useful: true, reason: null })
        .then(() => setFeedback(submitOk(state.feedback, true)))
        .catch(() => setFeedback(submitFail(state.feedback)));
    },

    tapNotUsefulButton() {
      if (!canTap(state.feedback)) {
        return state;
      }
      return setFeedback(tapNotUseful(state.feedback));
    },

    chooseReason(reason: FeedbackReason) {
      if (!canTap(state.feedback)) {
        return state;
      }
      return setFeedback(pickReason(state.feedback, reason));
    },

    submit() {
      if (!canTap(state.feedback)) {
        return Promise.resolve(state);
      }
      const before = state.feedback;
      const next = submitStart(before);
      if (next === before) {
        // 没选原因：状态机原样返回，不发请求
        return Promise.resolve(state);
      }
      const reason = next.status === 'submitting' ? next.reason : null;
      setFeedback(next);
      return deps
        .submitFeedback({ faqId, useful: false, reason })
        .then(() => setFeedback(submitOk(state.feedback, false)))
        .catch(() => setFeedback(submitFail(state.feedback)));
    },

    jumpToSubmitted(reason: FeedbackReason) {
      // 走与真实点击完全相同的三步：点没用 → 选原因 → 提交成功
      setFeedback(tapNotUseful(state.feedback));
      setFeedback(pickReason(state.feedback, reason));
      const started = submitStart(state.feedback);
      setFeedback(started);
      return setFeedback(submitOk(state.feedback, false));
    },
  };
}

/** 提交次数（AC3 断言「连点 3 次只发 1 次」用的计数来源） */
export function submittedCount(): number {
  return feedbackCalls.count;
}
