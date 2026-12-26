import type { AppConfig } from '../types';
import icon from '../../assets/icons/yikeo.png';

const app: AppConfig = {
  slug: 'yikeo',
  name: { zh: '一颗小事', en: 'Yikeo' },
  headline: { zh: '把这一刻，折成一颗', en: 'Fold a moment into a star' },
  tagline: {
    zh: '把想留下的小事折成纸星。摇一摇玻璃罐，再遇见其中一颗。',
    en: 'Keep a little memory in a paper star. Shake the jar to find one again.',
  },
  summary: {
    zh: '今天又画了一只猫。给它挑张纸，顺着折痕推几下，捏鼓最后一角，放进玻璃罐。过些日子再抽到它，也许你会想看看，这次画的猫跟上次哪里不一样。',
    en: 'You drew a cat today. Pick a paper, fold it over, pinch the last corner and drop your star into the jar. When you draw it again, you might want to see how your cat has changed since the first sketch.',
  },
  icon,
  appStoreId: '6852390026',
  comingSoon: true,
  features: [
    {
      icon: 'pencil-line',
      title: { zh: '一句话，一张照片，一小段声音', en: 'A line, a photo, a few seconds of sound' },
      body: {
        zh: '记下刚听到的笑话，画两笔猫耳朵，或录下窗外的雨声。挑一张喜欢的纸，也可以直接把照片做成星面。',
        en: 'Jot down a joke, draw a pair of cat ears or record the rain outside. Pick a paper you like, or put a photo on the face of the star.',
      },
    },
    {
      icon: 'trash-2',
      title: { zh: '有些话，写下来就够了', en: 'Some notes can go' },
      body: {
        zh: '把还在惦记的烦心事写下来，揉成纸团，扔出去。它不会进罐子。刚松手时还有一点时间撤回。',
        en: 'Write down a worry, crumple the paper and toss it away. It stays out of the jar. You have a moment to undo the toss.',
      },
    },
    {
      icon: 'shuffle',
      title: { zh: '摇一摇，抽一颗', en: 'Let the jar choose' },
      body: {
        zh: '点罐口的标签，选所有星星、带照片的星星，或自己起名的罐子。轻摇一下，拉开纸尾。看完放回去，以后还能抽到。',
        en: 'Tap the label to switch between all stars, photos or a jar you named. Rock the jar, then pull the paper tail. Put the star back to find it again another time.',
      },
    },
    {
      icon: 'sparkles',
      title: { zh: '让角角出个主意', en: 'Ask Jiao for an idea' },
      body: {
        zh: '没想好记什么？点罐边的小纸星角角，挑一张邀请。画一只猫，或者把镜头放到杯口的高度拍桌面。你留下的画和声音，也会让角角学到新动作。',
        en: 'Tap Jiao, the little star beside the jar. Pick a card to draw a cat or photograph the table from the rim of a cup. Saving sketches and sounds teaches Jiao new tricks.',
      },
    },
    {
      icon: 'book-open',
      title: { zh: '把喜欢的事接着做', en: 'See what you came back to' },
      body: {
        zh: '给上次画的猫接一颗新星。把几次画的猫串起来，翻着看，也能做成一本可以打印的口袋书。',
        en: 'Add a new sketch to the cat you drew last time. String your cats together, flip through the drawings and make a pocket book to print.',
      },
    },
  ],
  guideGroups: [
    { key: 'start', name: { zh: '写下和放下', en: 'Keep or let go' } },
    { key: 'return', name: { zh: '抽星与整理', en: 'Revisit and organize' } },
    { key: 'care', name: { zh: '陪伴与收藏', en: 'Jiao and your collection' } },
  ],
  contactEmail: 'hongsikunjob@gmail.com',
};

export default app;
