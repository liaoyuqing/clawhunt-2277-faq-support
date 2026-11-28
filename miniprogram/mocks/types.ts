/** FAQ 的数据形状。字段与后端将来返回的结构保持一一对应，页面只读不改。 */

export interface FaqCategory {
  id: string;
  name: string;
  /** 分类下条目数，由 mock 现算，避免两处写死对不上 */
  count: number;
}

export interface FaqItem {
  id: string;
  categoryId: string;
  question: string;
  /** 富文本答案：由 <p> / <ul><li> / <strong> 组成的受限片段，交给 rich-text 渲染 */
  answerHtml: string;
  hot: boolean;
}

export type FeedbackReason = 'not_solved' | 'not_understood' | 'outdated';

export interface FeedbackPayload {
  faqId: string;
  useful: boolean;
  reason: FeedbackReason | null;
}

export interface SearchOutcome {
  keyword: string;
  items: FaqItem[];
}
