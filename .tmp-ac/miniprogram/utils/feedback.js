"use strict";
/**
 * 「这条回答有帮助吗？」的有用 / 没用状态机（AC3 的核心）。
 *
 * 五个状态：
 *   idle        还没表态
 *   picking     点了「没用」，等用户选原因（draft 是当前高亮的选项，可为 null）
 *   submitting  请求在途（有用时 reason 为 null，没用时是用户选的原因）
 *   submitted   已反馈，终态
 *   failed      提交失败，可重试
 *
 * 幂等口径：进入 submitted 之后，tapUseful / tapNotUseful / pickReason / submitStart / submitFail
 * 一律**原样返回同一个对象**（调用方用 === 断言），因此界面不可能被二次点击改回去，
 * 也不会因为重复点击再发一次请求。
 *
 * 与交底给出签名的唯一差异：`submitting` 的 reason 放宽成 `FeedbackReason | null`。
 * 交底原签名要求 reason 必填，但「有用」这条路径根本没有原因可选；强行填一个原因会让提交载荷
 * 出现与用户真实选择不符的字段（例如把「有用」记成「没解决」）。放宽成可空后，
 * useful=true 时 reason=null，useful=false 时才带上三选一的原因。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.IDLE = exports.FEEDBACK_REASONS = void 0;
exports.canTap = canTap;
exports.feedbackLabel = feedbackLabel;
exports.tapUseful = tapUseful;
exports.tapNotUseful = tapNotUseful;
exports.pickReason = pickReason;
exports.submitStart = submitStart;
exports.submitOk = submitOk;
exports.submitFail = submitFail;
exports.isSubmitted = isSubmitted;
exports.showReasonSheet = showReasonSheet;
exports.FEEDBACK_REASONS = [
    { key: 'not_solved', label: '没解决' },
    { key: 'not_understood', label: '看不懂' },
    { key: 'outdated', label: '信息过时' },
];
exports.IDLE = { status: 'idle' };
/** 已反馈 / 提交中都不接受任何新动作 */
function canTap(state) {
    return state.status !== 'submitted' && state.status !== 'submitting';
}
/** 按钮区文案：已反馈后固定为「已反馈」，不再区分有用还是没用 */
function feedbackLabel(state) {
    if (state.status === 'submitted') {
        return '已反馈';
    }
    if (state.status === 'submitting') {
        return '提交中';
    }
    return '这条回答有帮助吗？';
}
function tapUseful(state) {
    if (!canTap(state)) {
        return state;
    }
    // 「有用」直接进 submitting，由页面发起提交；没有原因可选
    return { status: 'submitting', reason: null };
}
function tapNotUseful(state) {
    if (!canTap(state)) {
        return state;
    }
    return { status: 'picking', draft: null };
}
function pickReason(state, reason) {
    if (!canTap(state)) {
        return state;
    }
    if (state.status !== 'picking') {
        return state;
    }
    return { status: 'picking', draft: reason };
}
function submitStart(state) {
    if (!canTap(state)) {
        return state;
    }
    if (state.status === 'picking') {
        if (state.draft === null) {
            // 没选原因不许提交：原样返回，页面据 draft === null 提示「请选择原因」
            return state;
        }
        return { status: 'submitting', reason: state.draft };
    }
    if (state.status === 'failed') {
        return { status: 'submitting', reason: state.reason };
    }
    return state;
}
function submitOk(state, useful) {
    if (state.status !== 'submitting') {
        return state;
    }
    return { status: 'submitted', reason: useful ? null : state.reason, useful };
}
function submitFail(state) {
    if (state.status !== 'submitting') {
        return state;
    }
    return { status: 'failed', reason: state.reason };
}
function isSubmitted(state) {
    return state.status === 'submitted';
}
/** 页面读取用：当前该不该展开原因选择面板 */
function showReasonSheet(state) {
    return state.status === 'picking';
}
