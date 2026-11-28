/**
 * 分类列表的触底加载（纯函数）。
 *
 * 三件事：按 id 去重合并、hasMore=false 之后不再请求、加载中不并发。
 * 组件里只调用这里返回的「请求闸门」，页面自己不做判断。
 */

export interface FaqPage<T> {
  items: T[];
  page: number;
  hasMore: boolean;
}

export interface MergeResult<T> {
  items: T[];
  /** 本次新增（去重后真正追加的条数） */
  added: number;
  /** 本次因重复被丢掉的条数 */
  dropped: number;
  hasMore: boolean;
  page: number;
}

/**
 * 合并下一页：按 id 去重，保留先出现的顺序，page / hasMore 取下一页的值。
 * 后端翻页抖动（同一批数据重复下发、或有条目跨页位移）时不会渲染出重复行。
 */
export function mergePage<T extends { id: string }>(prev: FaqPage<T>, next: FaqPage<T>): MergeResult<T> {
  const seen = new Set<string>();
  const items: T[] = [];
  for (const item of prev.items.concat(next.items)) {
    if (seen.has(item.id)) {
      continue;
    }
    seen.add(item.id);
    items.push(item);
  }
  const total = prev.items.length + next.items.length;
  const added = items.length - prev.items.length;
  return {
    items,
    added: added < 0 ? 0 : added,
    dropped: total - items.length,
    hasMore: next.hasMore,
    page: next.page,
  };
}

export interface LoadGateInput {
  loading: boolean;
  hasMore: boolean;
}

/**
 * 触底是否该真的发请求：加载中不并发，没有下一页不再请求。
 * 页面在 onReachBottom 里只做 `if (!shouldLoadMore(this.data.gate)) return;`。
 */
export function shouldLoadMore(input: LoadGateInput): boolean {
  return !input.loading && input.hasMore;
}

/** 空分类占位：分类下一条都没有时才显示「这个分类还没有问题」 */
export function isEmptyCategory(items: ReadonlyArray<unknown>): boolean {
  return items.length === 0;
}
