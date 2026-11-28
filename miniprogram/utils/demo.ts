/**
 * 截图取证用的入口参数 `demo`（**只用于取证，不是业务参数**）。
 *
 * 真实入参只有三组：详情页 `id`、转人工 `faq_id` / `from` / `q`、管家对话 `q`。
 * 本机微信开发者工具的模拟器里 `automation_element_action --action input` 不落值、
 * `setData` 的 JSON 参数又会被命令行引号吃掉，没法在模拟器里真打字，所以搜索态、原因弹层、
 * 已反馈态这些「需要一次真实交互才出现」的画面，改为由 onLoad 读 `demo` 走对应的预置分支。
 *
 * 预置分支只写 page data 的初始值，之后仍然走与真实交互完全相同的函数：
 * 搜索预置把关键词写进 data 后照常调用防抖调度器，反馈预置把状态机推进到 picking / submitted
 * 用的是 feedback.ts 里的同名导出函数。所以截图里的画面不是「另画一份」，而是同一套逻辑算出来的。
 */

export const DEMO_FAQ = {
  /** 搜「会员」，下拉 10 条，命中处高亮 */
  SEARCH_HIT: 'search-hit',
  /** 搜一个必然无结果的词，展示「没找到答案」与两个出口 */
  SEARCH_EMPTY: 'search-empty',
  /** 首页默认态：搜索框 + 热门问题 10 条 */
  HOT: 'hot',
  /** 分类浏览：左分类右列表，第一页 */
  CATEGORY: 'category',
  /** 分类浏览：已触底加载第二页，共 9 条 */
  CATEGORY_MORE: 'category-more',
} as const;

export const DEMO_DETAIL = {
  /** 详情默认态：标题 + 富文本答案 + 相关问题 3 条 + 底部有用/没用 */
  IDLE: 'detail-idle',
  /** 点了「没用」，原因选择面板已弹出且「没解决」高亮 */
  FEEDBACK: 'detail-feedback',
  /** 已反馈：按钮区变为「已反馈」且不再可点 */
  SUBMITTED: 'detail-submitted',
} as const;

export type DemoFaqValue = (typeof DEMO_FAQ)[keyof typeof DEMO_FAQ];
export type DemoDetailValue = (typeof DEMO_DETAIL)[keyof typeof DEMO_DETAIL];

/** 首页可接受的 demo 取值全集 */
export const FAQ_DEMO_VALUES: readonly string[] = Object.values(DEMO_FAQ);

/** 详情页可接受的 demo 取值全集 */
export const DETAIL_DEMO_VALUES: readonly string[] = Object.values(DEMO_DETAIL);

/** 两页合计：截图索引里出现的每个 demo 值都必须落在这个集合里 */
export const ALL_DEMO_VALUES: readonly string[] = [...FAQ_DEMO_VALUES, ...DETAIL_DEMO_VALUES];

/** 无结果页搜索词：只作为取证用的固定串，真实场景是用户当次输入 */
export const DEMO_EMPTY_KEYWORD = 'zzz不存在';

/** 搜索命中演示用的关键词：命中「会员权益」等 10 条 */
export const DEMO_HIT_KEYWORD = '会员';

/** 分类浏览演示用的分类：会员权益（9 条，第一页 8 条、第二页 1 条） */
export const DEMO_CATEGORY_ID = 'member-benefit';

/** 详情页演示用的条目：会员权益如何查看 */
export const DEMO_FAQ_ID = 'FAQ-1010';

export function isFaqDemo(value: string): boolean {
  return FAQ_DEMO_VALUES.indexOf(value) >= 0;
}

export function isDetailDemo(value: string): boolean {
  return DETAIL_DEMO_VALUES.indexOf(value) >= 0;
}
