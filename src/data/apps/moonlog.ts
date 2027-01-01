import type { AppConfig } from '../types';
import icon from '../../assets/icons/moonlog.png';

const app: AppConfig = {
  slug: 'moonlog',
  name: { zh: 'MoonLog', en: 'MoonLog' },
  headline: { zh: '每一笔交易，都值得被复盘', en: 'Every trade deserves a review' },
  tagline: {
    zh: 'AI 交易复盘日志。不荐股，只帮你守纪律。',
    en: "An AI trading journal. It won't pick stocks; it keeps you disciplined.",
  },
  summary: {
    zh: 'MoonLog 是交易者的纪律教练。不连接券商，也不推荐股票：你记录计划和每一笔交易，AI 从收益、策略、纪律、心理四个维度复盘，用月相纪律评分告诉你执行得怎么样。',
    en: 'MoonLog is a discipline coach for traders. No broker connection, no stock tips: you log plans and trades, and AI reviews them across returns, strategy, discipline and psychology, scoring your execution with a moon-phase rating.',
  },
  icon,
  appStoreId: '6758563196',
  features: [
    {
      icon: 'notebook-pen',
      title: { zh: '交易记录', en: 'Trade log' },
      body: {
        zh: '开仓前先定好策略和止损，加仓时沿用原计划。1.4.5 起，可以从一张截图中选一笔成交，核对价格、数量和时间。',
        en: 'Set a strategy and stop loss before opening a position. Keep the same plan when adding to it. In 1.4.5 and later, pick a fill from a screenshot and check its price, quantity and time.',
      },
    },
    {
      icon: 'brain-circuit',
      title: { zh: 'AI 四维复盘', en: 'Four-angle AI review' },
      body: {
        zh: '从收益、策略、纪律、心理四个维度复盘，指出做得好和需要改的地方。',
        en: 'Reviews across returns, strategy, discipline and psychology, pointing out what went well and what to change.',
      },
    },
    {
      icon: 'moon-star',
      title: { zh: '月相纪律评分', en: 'Moon-phase discipline score' },
      body: {
        zh: '用 7 大核心指标衡量执行力，从新月到满月，一眼看出这段时间守没守住纪律。',
        en: 'Seven core metrics measure execution, from new moon to full moon, so you can see at a glance whether you kept to your rules.',
      },
    },
    {
      icon: 'chart-candlestick',
      title: { zh: '股票与 CME 期货', en: 'Stocks and CME futures' },
      body: {
        zh: '同时支持股票和 CME 期货，持仓周期可以按自己的交易风格自定义。',
        en: 'Works with both stocks and CME futures, with holding periods you can set to match your style.',
      },
    },
  ],
  promises: [
    {
      icon: 'cloud',
      title: { zh: '本机存储与 iCloud 同步', en: 'Local storage and iCloud sync' },
      body: {
        zh: '记录保存在设备上，可通过 iCloud 同步。使用截图识别或 AI 复盘时，所选图片或分析所需的数据会发送到相应服务。',
        en: 'Your journal is stored on your device and can sync through iCloud. Scanning sends the selected image to the recognition service. AI reviews send the data needed for analysis.',
      },
    },
    {
      icon: 'shield-check',
      title: { zh: '不连券商，不荐股', en: 'No broker, no tips' },
      body: {
        zh: '不需要券商账号授权，也不会给你任何买卖建议。',
        en: 'No broker login required, and no buy or sell recommendations, ever.',
      },
    },
    {
      icon: 'eye-off',
      title: { zh: '无广告，无追踪', en: 'No ads, no tracking' },
      body: {
        zh: '不接入广告 SDK 和第三方追踪，数据永不出售。',
        en: 'No ad SDKs or third-party trackers, and your data is never sold.',
      },
    },
  ],
  contactEmail: 'hongsikunjob@gmail.com',
};

export default app;
