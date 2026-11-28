"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDetailState = createDetailState;
exports.applyFeedback = applyFeedback;
exports.createDetailLogic = createDetailLogic;
exports.submittedCount = submittedCount;
/**
 * FAQ 详情页的页面逻辑（纯逻辑，不依赖 Page() 全局、不依赖 wx）。
 *
 * 反馈按钮的每一次点击都走 utils/feedback.ts 的状态机；页面自己不做 if 判断，
 * 只读状态机返回的 state。因此「已反馈后不能重复提交」是状态机的性质，不是页面的手写条件。
 */
const api_1 = require("../../../mocks/api");
const feedback_1 = require("../../../utils/feedback");
function createDetailState(faqId) {
    return {
        faqId,
        question: '',
        answerHtml: '',
        related: [],
        feedback: feedback_1.IDLE,
        feedbackTitle: (0, feedback_1.feedbackLabel)(feedback_1.IDLE),
        reasonSheetOpen: false,
        reasonDraft: null,
        tappable: (0, feedback_1.canTap)(feedback_1.IDLE),
        submittedTip: '',
    };
}
/** 把状态机的新状态合并回页面 state（页面不再自己推导任何反馈相关的布尔值） */
function applyFeedback(state, next) {
    return {
        ...state,
        feedback: next,
        feedbackTitle: (0, feedback_1.feedbackLabel)(next),
        reasonSheetOpen: (0, feedback_1.showReasonSheet)(next),
        reasonDraft: next.status === 'picking' ? next.draft : null,
        tappable: (0, feedback_1.canTap)(next),
        submittedTip: next.status === 'submitted' ? '感谢反馈，我们会持续改进' : '',
    };
}
function createDetailLogic(deps, faqId) {
    let state = createDetailState(faqId);
    const listeners = [];
    const emit = () => {
        for (const listener of listeners) {
            listener(state);
        }
        return state;
    };
    const setFeedback = (next) => {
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
            if (!(0, feedback_1.canTap)(state.feedback)) {
                return Promise.resolve(state);
            }
            // 先推进状态机（idle → submitting），再发请求；已反馈时上面这行直接返回，不会发出请求
            setFeedback((0, feedback_1.tapUseful)(state.feedback));
            return deps
                .submitFeedback({ faqId, useful: true, reason: null })
                .then(() => setFeedback((0, feedback_1.submitOk)(state.feedback, true)))
                .catch(() => setFeedback((0, feedback_1.submitFail)(state.feedback)));
        },
        tapNotUsefulButton() {
            if (!(0, feedback_1.canTap)(state.feedback)) {
                return state;
            }
            return setFeedback((0, feedback_1.tapNotUseful)(state.feedback));
        },
        chooseReason(reason) {
            if (!(0, feedback_1.canTap)(state.feedback)) {
                return state;
            }
            return setFeedback((0, feedback_1.pickReason)(state.feedback, reason));
        },
        submit() {
            if (!(0, feedback_1.canTap)(state.feedback)) {
                return Promise.resolve(state);
            }
            const before = state.feedback;
            const next = (0, feedback_1.submitStart)(before);
            if (next === before) {
                // 没选原因：状态机原样返回，不发请求
                return Promise.resolve(state);
            }
            const reason = next.status === 'submitting' ? next.reason : null;
            setFeedback(next);
            return deps
                .submitFeedback({ faqId, useful: false, reason })
                .then(() => setFeedback((0, feedback_1.submitOk)(state.feedback, false)))
                .catch(() => setFeedback((0, feedback_1.submitFail)(state.feedback)));
        },
        jumpToSubmitted(reason) {
            // 走与真实点击完全相同的三步：点没用 → 选原因 → 提交成功
            setFeedback((0, feedback_1.tapNotUseful)(state.feedback));
            setFeedback((0, feedback_1.pickReason)(state.feedback, reason));
            const started = (0, feedback_1.submitStart)(state.feedback);
            setFeedback(started);
            return setFeedback((0, feedback_1.submitOk)(state.feedback, false));
        },
    };
}
/** 提交次数（AC3 断言「连点 3 次只发 1 次」用的计数来源） */
function submittedCount() {
    return api_1.feedbackCalls.count;
}
