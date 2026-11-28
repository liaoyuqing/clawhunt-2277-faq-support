/** 页面上几处固定文案与数字，集中在文件里，截图索引与测试都引这里，避免两处不一致。 */
import { SUGGEST_LIMIT } from '../../../mocks/faq-data';

export const SEARCH_PLACEHOLDER = '搜索问题关键词';

export function suggestLimitText(): string {
  return '最多显示 ' + String(SUGGEST_LIMIT) + ' 条';
}

export const HOT_TITLE = '热门问题';
export const CATEGORY_TITLE = '分类浏览';
export const EMPTY_TITLE = '没找到答案';
export const EMPTY_HANDOFF = '转人工';
export const EMPTY_BUTLER = '问问管家';
export const FEEDBACK_TITLE = '这条回答有帮助吗？';
export const FEEDBACK_USEFUL = '有用';
export const FEEDBACK_NOT_USEFUL = '没用';
export const FEEDBACK_SUBMIT = '提交';
export const FEEDBACK_SUBMITTED = '已反馈';
export const DETAIL_HANDOFF = '仍未解决？转人工';

export function relatedTitle(): string {
  return '相关问题';
}
