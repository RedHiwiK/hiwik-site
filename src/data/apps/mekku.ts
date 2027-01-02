import type { AppConfig } from '../types';
import icon from '../../assets/icons/mekku.png';

const app: AppConfig = {
  slug: 'mekku',
  name: { zh: 'Mekku', en: 'Mekku' },
  headline: { zh: '想贴什么，就拍什么', en: 'Peel a sticker from a photo' },
  tagline: {
    zh: '把照片变成贴纸，随手贴成一本手账。',
    en: 'A photo sticker journal that arranges the page as you go.',
  },
  summary: {
    zh: '早上拍下阳台新开的花，傍晚再贴一只路过的猫。给猫写段故事，加个「遇见的猫」标签。过几个月，顺着标签就能翻回这一天。',
    en: 'Start with the first bloom on your balcony. Add the cat you met on your evening walk. Give each sticker its own story, then tap your “Cats I’ve met” tag months later to find that day again.',
  },
  icon,
  appStoreId: '6852303343',
  features: [
    {
      icon: 'sticker',
      title: { zh: '揭下一朵花，或留下整片阳台', en: 'Keep the flower or the whole balcony' },
      body: {
        zh: '拍照或选一张旧照片。选「主体」把花单独揭下来，选「相纸」保留整张照片。还没松手时，往回拖就能取消。',
        en: 'Take a photo or pick one from your library. Choose Subject for a cutout or Print for the entire picture. Drag back before you let go to cancel.',
      },
    },
    {
      icon: 'book-open',
      title: { zh: '一天可以回来贴很多次', en: 'Come back to the same day' },
      body: {
        zh: '什么时候想记，就添一张贴纸或续写几句。Mekku 自动调整图文位置。切到自由排版，还能自己挪动、缩放和旋转贴纸。',
        en: 'Add a sticker now and a few lines later. Mekku makes room for both. Choose Freeform to move, resize or rotate stickers yourself.',
      },
    },
    {
      icon: 'tags',
      title: { zh: '每张贴纸都有自己的故事', en: 'A story for each sticker' },
      body: {
        zh: '点开一枚贴纸，写下猫的名字，加上自己的标签。这段小故事和当天的正文分开保存。',
        en: 'Tap a sticker, jot down the cat’s name and add a tag. Each story stays separate from the day’s main entry.',
      },
    },
    {
      icon: 'panels-top-left',
      title: { zh: '沿着标签找回那一天', en: 'Find a day by its stickers' },
      body: {
        zh: '按周、月或年翻看贴纸墙，按标签找出不同月份遇见的猫。点开其中一只，就能翻回当天。',
        en: 'Browse the sticker wall by week, month or year. Find cats from different months by tag, then open a sticker to revisit its page.',
      },
    },
    {
      icon: 'star',
      title: { zh: '喜欢的图案，下次再贴', en: 'Save a favorite for later' },
      body: {
        zh: '在贴纸墙点开贴纸，点亮星标。下次从收藏里取出同一张图案，可以给它写一个全新的故事。',
        en: 'Star a sticker on the wall to keep it in your library. Use it on another page with a new story and fresh tags.',
      },
    },
  ],
  guideGroups: [
    { key: 'start', name: { zh: '拍下并贴上', en: 'Capture and stick' } },
    { key: 'revisit', name: { zh: '翻回与寻找', en: 'Revisit and find' } },
    { key: 'share', name: { zh: '收藏、分享与同步', en: 'Reuse, share and sync' } },
  ],
  contactEmail: 'hongsikunjob@gmail.com',
};

export default app;
