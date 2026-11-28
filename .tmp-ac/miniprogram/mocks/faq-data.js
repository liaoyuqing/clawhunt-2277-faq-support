"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEMO_ORG_NAME = exports.SUGGEST_LIMIT = exports.PAGE_SIZE = exports.HOT_LIMIT = exports.HOT_ITEMS = exports.FAQ_CATEGORIES = exports.FAQ_ITEMS = void 0;
const RAW = [
    {
        id: 'account-login',
        name: '账号与登录',
        items: [
            {
                question: '首次登录会员空间平台用什么账号',
                answerHtml: '<p>会员企业开通后会收到一条短信，内含<strong>企业账号</strong>与初始密码。首次登录请用这条邀请短信里的账号，密码可登录后在小程序「我的 - 账号安全」里修改。</p>',
                hot: true,
            },
            {
                question: '忘记密码怎么办',
                answerHtml: '<p>在登录页点「忘记密码」，输入开通时登记的手机号，收到验证码后设置新密码即可。</p>',
                hot: false,
            },
            {
                question: '换了手机号怎么修改绑定',
                answerHtml: '<p>手机号变更需要企业管理员在小程序「我的 - 成员管理」里操作，普通成员无法自行修改。</p>',
                hot: false,
            },
            {
                question: '一个企业可以开几个成员账号',
                answerHtml: '<p>标准会员企业可开通 <strong>20 个</strong>成员账号；需要更多可在「我的 - 成员管理」提交扩容申请。</p>',
                hot: false,
            },
            {
                question: '登录提示账号已停用',
                answerHtml: '<p>账号停用通常是成员已离职被管理员移出。请让企业管理员在成员管理里重新邀请。</p>',
                hot: false,
            },
            {
                question: '能否用微信直接登录',
                answerHtml: '<p>小程序支持微信授权登录，但首次仍需绑定企业账号；绑定后微信只是登录方式，不改变成员身份。</p>',
                hot: false,
            },
            {
                question: '同一个人能否属于两个会员企业',
                answerHtml: '<p>可以。在「我的 - 切换企业」里选择要进入的企业空间，同一微信号最多关联 3 家会员企业。</p>',
                hot: false,
            },
            {
                question: '登录后看不到任何菜单',
                answerHtml: '<p>多半是角色权限未配置。请联系企业管理员在「成员管理 - 角色」里给该成员分配至少一个角色。</p>',
                hot: false,
            },
            {
                question: '账号被锁定了要等多久',
                answerHtml: '<p>连续 5 次输错密码会锁定 30 分钟。锁定期间可点「忘记密码」直接重置，重置后立即解锁。</p>',
                hot: false,
            },
        ],
    },
    {
        id: 'member-benefit',
        name: '会员权益',
        items: [
            {
                question: '会员权益如何查看',
                answerHtml: '<p>进入小程序「我的 - 会员权益」即可看到本企业当前档位与全部权益项。权益按<strong>自然年</strong>计算，每年 1 月 1 日重置。</p>',
                hot: true,
            },
            {
                question: '会议室免费时长怎么计算',
                answerHtml: '<p>标准会员每月含 <strong>8 小时</strong>免费会议室时长，超出部分按小时计费。计算规则：</p><ul><li>按实际使用时长四舍五入到 30 分钟</li><li>取消预订不扣时长，未到场超过 15 分钟视同使用</li><li>时长为月度清零，不跨月累计</li></ul>',
                hot: true,
            },
            {
                question: '工位权益包含哪些内容',
                answerHtml: '<p>包含固定工位一个、储物柜一个、打印额度每月 200 页，以及公共区域无限次使用。</p>',
                hot: true,
            },
            {
                question: '权益能否转给关联企业使用',
                answerHtml: '<p>会议室与活动名额可以转给同一集团下的关联企业，需在预订时选择「使用关联企业额度」；其余权益仅限本企业。</p>',
                hot: false,
            },
            {
                question: '会员档位如何升级',
                answerHtml: '<p>连续 3 个月活跃度达标可在「我的 - 会员权益 - 升级申请」提交，由运营在 3 个工作日内审核。</p>',
                hot: false,
            },
            {
                question: '会员到期后未续费会怎样',
                answerHtml: '<p>到期后有 <strong>15 天</strong>宽限期，期间可正常出入但不能再预订会议室；宽限期结束后门禁权限自动关闭。</p>',
                hot: false,
            },
            {
                question: '打印额度用完了怎么购买',
                answerHtml: '<p>在「我的 - 会员权益 - 增值服务」按 50 页一档购买，购买后即时到账。</p>',
                hot: false,
            },
            {
                question: '会员权益里的活动名额怎么用',
                answerHtml: '<p>每月 2 个活动名额，在活动详情页点「用权益报名」即可抵扣，名额当月有效。</p>',
                hot: false,
            },
            {
                question: '为什么权益页面显示的数据和实际不符',
                answerHtml: '<p>权益数据每 10 分钟同步一次，若刚使用完会议室可能尚未刷新，下拉页面可强制重新拉取。</p>',
                hot: false,
            },
        ],
    },
    {
        id: 'resource-match',
        name: '资源对接',
        items: [
            {
                question: '如何对接其他会员企业',
                answerHtml: '<p>在「资源对接」里按行业或需求标签筛选，向目标企业发起<strong>对接申请</strong>并说明来意；对方同意后系统会开放双方联系人与对接群。</p>',
                hot: true,
            },
            {
                question: '对接申请多久有回复',
                answerHtml: '<p>对方一般会在 3 个工作日内处理。超过 5 个工作日未处理，平台管家会介入提醒一次。</p>',
                hot: true,
            },
            {
                question: '能不能看到对方联系人手机号',
                answerHtml: '<p>对接达成前只显示企业与联系人姓名，不显示手机号；双方同意后才会在小程序内展示完整联系方式。</p>',
                hot: false,
            },
            {
                question: '对接申请被拒绝了还能再发吗',
                answerHtml: '<p>可以，但同一企业对同一目标 30 天内最多发起 3 次，建议调整需求说明后再发。</p>',
                hot: false,
            },
            {
                question: '资源对接里如何发布自己的供给',
                answerHtml: '<p>在「资源对接 - 我的供给」点「发布供给」，填写可提供的资源类型、数量与有效期，审核通过后即出现在列表里。</p>',
                hot: false,
            },
            {
                question: '需求标签是谁维护的',
                answerHtml: '<p>标签由平台运营统一维护。需要新增标签可在「资源对接 - 意见反馈」提交，评估后统一上线。</p>',
                hot: false,
            },
            {
                question: '对接成功后有没有后续跟进',
                answerHtml: '<p>对接成功 7 天后系统会推送一次回访，可填写合作进展；填写后管家会按需安排线下撮合。</p>',
                hot: false,
            },
            {
                question: '能否只在企业内部共享资源信息',
                answerHtml: '<p>可以。发布供给时把可见范围选为「仅本企业」，该条不会出现在其他企业的列表里。</p>',
                hot: false,
            },
            {
                question: '对接记录在哪里查',
                answerHtml: '<p>「资源对接 - 我的对接」按状态分为待处理、已达成、已关闭三组，可查看全部历史记录。</p>',
                hot: false,
            },
        ],
    },
    {
        id: 'leads-flow',
        name: '商机流转',
        items: [
            {
                question: '商机是怎么分配给业务员的',
                answerHtml: '<p>商机进入池子后按<strong>行业匹配度</strong>与业务员当前在手量自动派发；也可由招商主管手动指派。</p>',
                hot: true,
            },
            {
                question: '商机多久未跟进会被回收',
                answerHtml: '<p>领取后 <strong>48 小时</strong>内没有跟进记录会自动回到公共池，并计入一次超时。</p>',
                hot: true,
            },
            {
                question: '商机状态有哪几种',
                answerHtml: '<p>共 5 种：待领取、跟进中、已预约、已成交、已关闭。状态流转在商机详情页顶部的时间线上可查。</p>',
                hot: false,
            },
            {
                question: '能否把商机转给别人',
                answerHtml: '<p>可以。在商机详情页点「转交」，选择接收人并填写原因；转交后原跟进记录一并保留。</p>',
                hot: false,
            },
            {
                question: '重复商机怎么处理',
                answerHtml: '<p>系统按企业名称与联系人手机号做去重提示。确认重复后在详情页点「标记重复」，该条不再派发。</p>',
                hot: false,
            },
            {
                question: '商机跟进记录能导出吗',
                answerHtml: '<p>工作台支持按时间范围导出 CSV，导出内容含跟进时间、方式与结果，不含联系人手机号。</p>',
                hot: false,
            },
            {
                question: '为什么我领不到商机',
                answerHtml: '<p>常见原因有三：在手商机已达上限（20 条）、当前不在派发时段、或所属行业未开通。可在「工作台 - 我的额度」查看。</p>',
                hot: false,
            },
            {
                question: '商机成交后提成怎么算',
                answerHtml: '<p>提成比例由各企业自行设置，平台只做记录。成交后在商机详情页填写成交金额即可进入结算流程。</p>',
                hot: false,
            },
            {
                question: '商机池里的信息多久更新一次',
                answerHtml: '<p>实时更新。新商机进入池子时会给在线业务员推一条订阅消息。</p>',
                hot: false,
            },
        ],
    },
    {
        id: 'invoice-settle',
        name: '发票与结算',
        items: [
            {
                question: '会员费发票怎么开',
                answerHtml: '<p>在「我的 - 发票管理」选择要开票的订单，填写抬头与税号后提交，<strong>3 个工作日</strong>内开出电子发票并推送到填写的邮箱。</p>',
                hot: true,
            },
            {
                question: '发票抬头填错了能重开吗',
                answerHtml: '<p>未开出的可直接修改；已开出的需在发票详情页申请红冲，红冲完成后重新提交开票申请。</p>',
                hot: false,
            },
            {
                question: '能否开专用发票',
                answerHtml: '<p>可以。提交开票申请时选择「增值税专用发票」，需补充开户行与账号信息，审核通过后邮寄纸质发票。</p>',
                hot: false,
            },
            {
                question: '账单在哪里查看',
                answerHtml: '<p>「我的 - 账单」按月份列出全部消费明细，含会议室超时、打印额度购买与增值服务。</p>',
                hot: false,
            },
            {
                question: '结算周期是多久',
                answerHtml: '<p>按月结算，每月 5 日生成上月账单，10 日前完成对账确认。</p>',
                hot: false,
            },
            {
                question: '预充值余额能退吗',
                answerHtml: '<p>未消费的预充值余额可申请退回，需企业管理员提交申请并核对付款账户，7 个工作日内原路退回。</p>',
                hot: false,
            },
            {
                question: '为什么账单里有一笔未认领的费用',
                answerHtml: '<p>多半是会议室未到场扣费或关联企业使用了本企业额度。可在账单明细里点「申诉」由运营核查。</p>',
                hot: false,
            },
            {
                question: '发票和订单对不上怎么办',
                answerHtml: '<p>先在「发票管理」核对开票金额与订单号；仍不一致请提交工单并附订单号，财务会在 2 个工作日内答复。</p>',
                hot: false,
            },
            {
                question: '能否按季度合并开票',
                answerHtml: '<p>可以。在开票申请页勾选「合并开票」并选择季度，系统会把该季度内未开票订单合并为一张。</p>',
                hot: false,
            },
        ],
    },
    {
        id: 'miniapp-usage',
        name: '小程序使用',
        items: [
            {
                question: '小程序打不开或一直白屏',
                answerHtml: '<p>先确认微信版本是否较新，再在微信里「发现 - 小程序」找到本小程序，长按删除后重新搜索进入。仍白屏请附上手机型号与微信版本提交工单。</p>',
                hot: true,
            },
            {
                question: '如何把常用功能放到首页',
                answerHtml: '<p>在「我的 - 首页设置」里勾选要展示的快捷入口，最多 4 个，保存后立即生效。</p>',
                hot: false,
            },
            {
                question: '小程序支持哪些机型',
                answerHtml: '<p>支持 iOS 14 及以上、Android 8 及以上的微信客户端；平板可使用但布局按手机比例显示。</p>',
                hot: false,
            },
            {
                question: '为什么收不到订阅消息',
                answerHtml: '<p>订阅消息需要在微信「设置 - 订阅消息」里允许本小程序推送。若曾点过「拒绝」，需重新进入小程序触发一次授权。</p>',
                hot: false,
            },
            {
                question: '小程序里的数据能同步到工作台吗',
                answerHtml: '<p>会员端与工作台共用同一套数据中台，小程序里的预订、反馈会实时出现在工作台对应模块。</p>',
                hot: false,
            },
            {
                question: '能否离线查看已缓存的 FAQ',
                answerHtml: '<p>FAQ 内容会缓存在本地，断网时仍可浏览最近打开过的条目，但搜索与反馈需要联网。</p>',
                hot: false,
            },
            {
                question: '小程序占用了多少存储',
                answerHtml: '<p>首次加载约 2 MB，之后主要占用来自图片缓存。在微信「设置 - 通用 - 存储空间」里可清理。</p>',
                hot: false,
            },
            {
                question: '分享给同事的链接打不开',
                answerHtml: '<p>分享链接需要在微信内打开，且接收方需已加入同一会员企业；外部浏览器打开会被拦截。</p>',
                hot: false,
            },
            {
                question: '反馈问题后多久能看到处理结果',
                answerHtml: '<p>常见问题反馈 1 个工作日内处理；涉及数据核对的 2 至 3 个工作日，处理结果会通过订阅消息通知。</p>',
                hot: false,
            },
        ],
    },
];
/** 条目 id 由分类序号 + 分类内序号生成，稳定可复现（FAQ-1001 起） */
function buildItems() {
    const out = [];
    let seq = 1001;
    for (const category of RAW) {
        for (const item of category.items) {
            out.push({
                id: 'FAQ-' + String(seq),
                categoryId: category.id,
                question: item.question,
                answerHtml: item.answerHtml,
                hot: item.hot,
            });
            seq += 1;
        }
    }
    return out;
}
exports.FAQ_ITEMS = buildItems();
/** 分类：count 由条目现算，避免分类表与条目表两处数字对不上 */
exports.FAQ_CATEGORIES = RAW.map((category) => ({
    id: category.id,
    name: category.name,
    count: exports.FAQ_ITEMS.filter((item) => item.categoryId === category.id).length,
}));
/** 热门问题恰好 10 条，顺序固定，首页「热门问题」区直接渲染 */
exports.HOT_ITEMS = exports.FAQ_ITEMS.filter((item) => item.hot).slice(0, 10);
exports.HOT_LIMIT = 10;
/** 每页条数：分类浏览触底加载的分页大小 */
exports.PAGE_SIZE = 8;
/** 搜索联想下拉最多显示 10 条 */
exports.SUGGEST_LIMIT = 10;
/** 问答里出现的企业名（虚构），详情页与转人工页共用 */
exports.DEMO_ORG_NAME = '示例企业';
