# 截图取证索引（2277 · FAQ 客服页）

全部截图由本机微信开发者工具（版本与本机 CLI 一致，基础库 3.17.5，iPhone 15 Pro 模拟器视口 429×926）实拍，
取图命令固定为 `runtime simulator_screenshot`，状态由页面 `demo` 入口参数构造。
页面里没有任何「假数据分支」：`demo` 只是把同一套逻辑模块的公开方法按顺序调一遍，
所以截图里的每个数字、每条文案都是运行时算出来的，和单元测试断言的是同一份代码。

## 一、文件 / 入口参数 / 画面文案原文

| 文件名 | 入口参数 | 画面文案与数值原文 |
| --- | --- | --- |
| ac0-mine-entry.jpg | pages/mine/index（无参数） | 导航标题「我的」；会员卡片「示例企业」「会员空间平台 · 小程序会员端」；三个入口「帮助中心」「会员权益」「发票管理」，右侧均带 chevron |
| ac1-hot-questions.jpg | pages/support/faq/index?demo=hot | 导航「帮助中心」；搜索框占位「搜索问题关键词」；区块标题「热门问题」，右上角「近 7 天最多人查看」；编号 1–10 共 10 条：1 首次登录会员空间平台用什么账号、2 会员权益如何查看、3 会议室免费时长怎么计算、4 工位权益包含哪些内容、5 如何对接其他会员企业、6 对接申请多久有回复、7 商机是怎么分配给业务员的、8 商机多久未跟进会被回收、9 会员费发票怎么开、10 小程序打不开或一直白屏；下方「分类浏览」，右上角「8 条 · 上滑加载更多」；左侧分类「账号与登录」（选中态，蓝色加粗）、「会员权益」、「资源对接」 |
| ac1-category-browse.jpg | pages/support/faq/index?demo=category | 与上图同页；左侧分类选中项变为「会员权益」（蓝色加粗带左侧竖条），右侧列表随之为「会员权益如何查看」「会议室免费时长怎么计算」「工位权益包含哪些内容」「权益能否转给关联企业使用」；右上角仍是「8 条 · 上滑加载更多」 |
| ac1-category-load-more.jpg | pages/support/faq/index?demo=category-more | 触底加载第二页之后：右上角计数由「8 条 · 上滑加载更多」变成「9 条 · 已全部加载」，右侧列表比上一张多出 1 条；左侧仍选中「会员权益」 |
| ac3-detail-rich-text.jpg | pages/support/faq-detail/index?id=FAQ-1011 | 导航「问题详情」；问题「会议室免费时长怎么计算」；答案里 `<strong>` 渲染为加粗的「8 小时免费会议室时长」，并渲染出三行无序列表：按实际使用时长四舍五入到 30 分钟 / 取消预订不扣时长，未到场超过 15 分钟视同使用 / 时长为月度清零，不跨月累计；下方「相关问题」三条与底部「仍未解决？转人工」 |
| ac2-search-highlight.jpg | pages/support/faq/index?demo=search-hit | 搜索框内为「会员」，右侧出现清除按钮；下拉标题「搜索结果 · 最多显示 10 条」；10 行结果，每行里的「会员」二字为蓝色 #0052d9 加粗：首次登录会员空间平台用什么账号 / 同一个人能否属于两个会员企业 / 会员权益如何查看 / 会员档位如何升级 / 会员到期后未续费会怎样 / 会员权益里的活动名额怎么用 / 如何对接其他会员企业 / 会员费发票怎么开 / 一个企业可以开几个成员账号 / 会议室免费时长怎么计算 |
| ac3-detail-idle.jpg | pages/support/faq-detail/index?demo=detail-idle | 导航「问题详情」；问题「会员权益如何查看」；答案「进入小程序「我的 - 会员权益」即可看到本企业当前档位与全部权益项。权益按自然年计算，每年 1 月 1 日重置。」；「相关问题」三条：会议室免费时长怎么计算 / 工位权益包含哪些内容 / 权益能否转给关联企业使用；反馈区「这条回答有帮助吗？」，下方「有用」「没用」两个按钮；底部固定按钮「仍未解决？转人工」 |
| ac3-detail-picking.jpg | pages/support/faq-detail/index?demo=detail-feedback | 在上图基础上展开原因面板：标题「请选择没帮到你的原因」，三个选项「没解决」（已选中，蓝色边框 + 浅蓝底 + 右侧对勾）「看不懂」「信息过时」，下方「提交」按钮；底部固定按钮此时让位隐藏 |
| ac3-detail-submitted.jpg | pages/support/faq-detail/index?demo=detail-submitted | 反馈区标题变为「已反馈」，下方绿色对勾 + 「感谢反馈，我们会持续改进」；「有用」「没用」两个按钮与原因面板均已消失；底部「仍未解决？转人工」仍在 |
| ac4-search-empty.jpg | pages/support/faq/index?demo=search-empty | 搜索框内为「zzz不存在」；空状态卡标题「没找到答案」，副文案「换个词试试，或者直接找人问」；并排两个按钮，蓝色主按钮「转人工」、灰色次按钮「问问管家」 |
| ac4-handoff-entry.jpg | pages/support/handoff/index?faq_id=FAQ-1010 | 导航「转人工」；标题「转人工」，说明「这里会把来源信息一起带给管家，不用重复描述问题。」；信息行「来源」=「来自 FAQ FAQ-1010」、「faq_id」=「FAQ-1010」；底部按钮「提交工单」 |
| ac4-butler-entry.jpg | pages/butler/chat/index?q=zzz不存在 | 导航「管家对话」；页头左侧「管家对话」、右侧蓝色「帮助中心 ›」入口（进入 FAQ 首页）；右侧蓝色气泡「zzz不存在」；左侧白气泡「你想问的是「zzz不存在」，我来帮你查一下。」；下方灰色小字「管家对话（另一工单实现），此处只回显带入的搜索词」 |

## 二、这些截图对应哪条 AC

| AC | 取证截图 | 说明 |
| --- | --- | --- |
| AC1 连续输入只在停止 400ms 后发一次搜索 | ac1-hot-questions.jpg、ac1-category-browse.jpg、ac1-category-load-more.jpg | 页面默认态与分类态，证明「输入前」的基线；400ms 的时间断言由 tests/debounce.spec.ts 与 tests/page-faq.spec.ts 用假时钟精确到毫秒验证 |
| AC2 搜索结果关键词高亮 | ac2-search-highlight.jpg | 10 条结果里「会员」全部蓝色加粗，与 tests/highlight.spec.ts 的分段断言同源 |
| AC3 「没用」+ 选原因 → 已反馈且不可重复提交 | ac3-detail-idle.jpg → ac3-detail-picking.jpg → ac3-detail-submitted.jpg（另附 ac3-detail-rich-text.jpg 证明富文本答案） | 三张连起来是完整链路；「不可重复提交」由 tests/feedback.spec.ts 与 tests/page-detail.spec.ts 断言（已反馈后再点不改变状态、不发请求） |
| AC4 无结果时两个入口且跳转参数正确 | ac4-search-empty.jpg、ac4-handoff-entry.jpg、ac4-butler-entry.jpg | 空状态两个入口 + 两个落地页回显；参数正确性由 tests/navigation.spec.ts 与 tests/query.spec.ts 断言 |

## 三、复现步骤

```
wechatide -c dsh      project_import      --project <仓库绝对路径>
wechatide -c ide      open_project_window --project <仓库绝对路径>      # 等 3 秒再往下
wechatide -c compiler simulator_open_page --project <仓库绝对路径> --page <页面> --query '<入口参数>'
wechatide -c runtime  simulator_screenshot --project <仓库绝对路径> --path <输出文件> --wait 2
```

注意两点：一是 `--query` 只能带一个键值对，`&` 会被命令行吞掉，所以多参数场景改用单个 `faq_id` 或单个 `q`；
二是模拟器的元素级 `input` 指令在本机不可用，因此输入类状态一律通过 `demo` 入口参数构造，而不是靠脚本往输入框里打字。
