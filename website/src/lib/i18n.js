// Chinese / English interface strings and English versions of the published notes' metadata.
// Note bodies stay in Chinese; content.json is unchanged.
import {useSyncExternalStore} from 'react';

const KEY = 'lang';
const listeners = new Set();

function initial() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {}
  return /^zh/i.test(navigator.language || 'zh') ? 'zh' : 'en';
}

let current = typeof window === 'undefined' ? 'zh' : initial();

export const getLang = () => current;
export function setLang(lang) {
  if (lang === current) return;
  current = lang;
  try { localStorage.setItem(KEY, lang); } catch {}
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  listeners.forEach(listener => listener());
}
const subscribe = listener => { listeners.add(listener); return () => listeners.delete(listener); };
export const useLang = () => useSyncExternalStore(subscribe, getLang, getLang);

const strings = {
  zh: {
    skip: '跳到主要内容',
    loading: '正在加载…',
    'nav.home': '首页', 'nav.blog': '博客', 'nav.notes': '博客', 'nav.lab': '实验室', 'nav.about': '关于',
    'nav.projects': '项目',
    'projects.title': '和 AI 一起做出来的东西',
    'projects.lede': '我负责把想法讲清楚、做判断，AI 和我一起把它写成真正能用的工具。这里是已经上线、还在继续用的项目。',
    'projects.promptLabel': '一句话需求',
    'projects.prompts': ['把 PyTorch 代码画成能转动的 3D 结构，改一行就重建。', '代码写错的时候，告诉我是哪一行。', '左边原文右边中文讲解，每条结论都能跳回原文页码高亮。', '选中英文用本机显卡直接翻译，不联网也不占额度。'],
    'projects.index': '项目目录', 'projects.tocDemo': '演示', 'projects.tocIntro': '简介与数据', 'projects.top': '回到顶部', 'projects.more': '了解这个项目', 'projects.others': '更多项目', 'projects.source': 'GitHub 源码',
    'projects.play': '播放演示', 'projects.pause': '暂停演示', 'projects.stack': '技术栈',
    'projects.videoLabel': name => `${name} 演示：修改代码，3D 结构随之更新`, 'projects.shotLabel': name => `${name} 网站截图`,
    'projects.howAtlas': '一行代码怎样变成 3D', 'projects.howSoclook': '工作流怎样运转',
    'home.projects': '我做的工具', 'home.projectsLede': 'Vibe coding：我把想法讲清楚、做判断，和 AI 一起写成已经上线、还在用的工具。', 'home.allProjects': '全部项目',
    'meta.projects': '项目', 'meta.projectsDescription': 'Vibe coding 项目：Model Atlas 3D 模型架构实验室与 PaperLab 论文精读工作台。',
    'nav.main': '主导航', 'nav.menu': '菜单', 'nav.openMenu': '打开菜单', 'nav.closeMenu': '关闭菜单',
    'search.button': '搜索', 'search.aria': key => `搜索网站（${key}）`,
    'theme.group': '颜色模式', 'theme.system': '跟随系统', 'theme.light': '浅色', 'theme.dark': '深色',
    'lang.switch': 'Switch to English', 'lang.short': 'EN', 'lang.name': 'English',
    tagline: '从理解到行动',
    'hero.topics': '研究方向', 'hero.read': '阅读博客', 'hero.about': '关于我',
    'hero.intro': '致力于探索物理智能——让机器在真实世界中理解、预测并行动。',
    'hero.projects': '看看我做了什么', 'hero.contact': '联系我',
    'featured.label': '精选项目', 'featured.more': '项目详情', 'featured.others': '还有这些',
    'terminal.label': '终端：whoami，输出 m0NSYuke / embodied AI；ls ./shipped，输出 atlas paperlab',
    'home.directions': '研究方向', 'home.directionsLede': '从规则的结构出发，经过扭转与扰动，最后长成一张会起伏的曲面。三个方向，也是这样一点点展开的。',
    'home.latest': '技术博客', 'home.blogLede': '技术报告、论文拆解与方向导览，记录从理解到行动的每一步。', 'home.allBlog': '全部文章', 'home.allNotes': '全部文章',
    'home.about': '关于我', 'home.aboutLede': '一条还很短、正在延长的时间线。',
    'home.contact': '一起聊聊', 'home.contactLede': '在做具身智能、VLA、世界模型或视频生成？欢迎来信，聊论文、实验，或者一起做点东西。',
    'morph.label': '形态演变：从立方体到曲面',
    'morph.stages': ['结构', '扭转', '扰动', '曲面'],
    'morph.play': '播放演变', 'morph.pause': '暂停演变',
    'map.title': '研究地图', 'map.lede': '每条线从一份学习框架出发，沿途的站点是接下来要写的章节。点任意一站，直接读到那一节。',
    'map.origin': '起点', 'map.framework': '学习框架',
    'timeline.study': '求学', 'timeline.studyText': (s) => `${s.university} · ${s.major}专业`,
    'timeline.focus': '方向', 'timeline.focusText': '具身智能与视频生成',
    'timeline.launch': '网站上线', 'timeline.launchText': n => `写下 VLA、WAM 与视频生成的 ${n} 份学习导览`,
    'timeline.shipped': '工具与技术报告', 'timeline.shippedText': n => `上线 Model Atlas 与 PaperLab，开启 Fast-WAM 等 ${n} 篇技术报告`,
    'timeline.next': '下一步', 'timeline.nextText': n => `深入 WAM 推理加速研究，并持续完善 ${n} 个方向章节`,
    'blog.title': '博客', 'blog.lede': '关于深度学习、具身智能与视频生成的长期思考、技术报告与阅读笔记。',
    'blog.filter': '按方向筛选', 'blog.typeFilter': '按类型筛选', 'blog.all': '全部', 'blog.allTypes': '全部类型',
    'blog.count': n => `${n} 篇文章`, 'blog.live': (tag, n) => tag ? `${tag}：${n} 篇文章` : `全部 ${n} 篇文章`,
    'blog.empty': '这个方向的技术文章正在写作中。',
    'notes.title': '技术博客', 'notes.lede': 'VLA、WAM 与视频生成的技术报告、论文拆解与基础知识。',
    'notes.filter': '按方向筛选', 'notes.all': '全部',
    'notes.count': n => `${n} 篇文章`, 'notes.live': (tag, n) => tag ? `${tag}：${n} 篇文章` : `全部 ${n} 篇文章`,
    'notes.empty': '这个方向的技术文章正在写作中。',
    'notes.explore': '沿着章节继续读', 'notes.exploreLede': '所有方向的章节都在这里流动。悬停暂停，点一个就跳到那一节。',
    'note.minutes': n => `${n} 分钟`, 'note.read': '阅读',
    'section.report': '技术报告', 'section.foundation': '基础知识', 'section.blog': '技术博客',
    'about.eyebrow': '关于', 'about.title': '关于我', 'about.hello': '你好，我是 m0NSYuke。',
    'about.intro': '四川大学自动化专业，研究具身智能与视频生成。',
    'about.interests': '研究兴趣', 'about.path': '经历', 'about.contact': '一起聊聊',
    'about.readingEyebrow': '自用索引', 'about.reading': '常读博客', 'about.readingLede': '平时闲暇翻看的技术博客与个人站，留给自己随手查阅。', 'about.readingFilter': '按方向筛选常读博客',
    'about.contactLede': '欢迎交流论文、实验，或者任何还没有答案的问题。',
    'about.copyEmail': '复制邮箱地址', 'about.emailCopied': '邮箱已复制', 'about.rss': 'RSS 订阅', 'about.xhs': '小红书',
    'footer.line': '保持好奇，继续构建。', 'footer.explore': '浏览', 'footer.follow': '关注', 'footer.mail': '邮件',
    'search.title': '搜索网站', 'search.input': '搜索项目或文章', 'search.placeholder': '搜索项目、技术报告、博客或关键词', 'search.close': '关闭搜索', 'search.project': '项目', 'search.reading': '常读博客',
    'search.count': n => `${n} 条结果`, 'search.results': '搜索结果', 'search.none': q => `没有找到「${q}」`,
    'search.browse': '试试按研究方向浏览：', 'search.select': '选择', 'search.open': '打开', 'search.esc': '关闭',
    'article.all': '全部文章', 'article.minutes': n => `约 ${n} 分钟`, 'article.updated': '更新于', 'article.growing': '持续更新中',
    'article.toc': '目录', 'article.tocTitle': '本页目录', 'article.tocLabel': '文章目录', 'article.tocSections': n => `${n} 节`, 'article.loading': '正在加载正文',
    'article.pager': '上一篇和下一篇', 'article.prev': '上一篇', 'article.next': '下一篇',
    'article.moreTag': tag => `更多 ${tag} 文章`, 'article.others': '其他方向的文章',
    'article.copied': '代码已复制', 'article.copiedShort': '已复制', 'article.copy': '复制', 'article.linkCopied': '小节链接已复制',
    'article.anchor': text => `复制「${text}」的链接`, 'article.footnotes': '脚注', 'article.backref': '回到正文',
    'article.onlyZh': '', 'article.table': '表格',
    'article.loadError': '内容暂时无法加载，请刷新重试。',
    'lab.title': '实验室', 'lab.lede': '把一个参数改变，看看会发生什么。这里放可以直接上手的小实验，作品整理好后也会放在这里。',
    'lab.heading': '给想法一个形状', 'lab.desc': '改变参数，观察一个简单的公式如何变成可见的结构。',
    'lab.canvas': '实时参数曲面。用方向键旋转视角，或用鼠标拖动、滚轮缩放。', 'lab.help': '拖动或用方向键旋转 · 滚轮缩放',
    'lab.amplitude': '波幅', 'lab.frequency': '频率', 'lab.speed': '速度', 'lab.resume': '继续', 'lab.pause': '暂停', 'lab.reset': '重置参数',
    'lab.noWebgl': '当前设备无法使用 WebGL。你仍然可以阅读技术博客。', 'lab.failed': '实验没有加载成功。刷新页面再试一次。',
    'works.title': '作品', 'works.empty': '项目还在整理。现在可以先去实验室玩一个参数曲面，或者读读技术博客。', 'works.lab': '打开实验室',
    'notFound.title': '这里还没有内容。', 'notFound.article': '这篇内容还没有发布。', 'notFound.text': '链接可能已经失效，或者内容还没有发布。', 'notFound.home': '回到首页',
    'meta.home': 'm0NSYuke · 从理解到行动', 'meta.description': 'm0NSYuke：探索物理智能，研究具身智能与视频生成。作品有 Model Atlas、PaperLab，以及 VLA、WAM 与视频生成的技术博客与技术报告。',
    'meta.blog': '博客', 'meta.blogDescription': '关于深度学习、VLA、WAM 与视频生成的长期思考、技术报告与基础知识。',
    'meta.notes': '博客', 'meta.notesDescription': '关于深度学习、VLA、WAM 与视频生成的长期思考、技术报告与基础知识。',
    'meta.lab': '实验室', 'meta.labDescription': '可以直接上手的参数曲面实验。', 'meta.about': '关于我', 'meta.reading': '常读博客', 'meta.works': '作品', 'meta.admin': '内容管理', 'meta.missing': '页面不存在',
    copied: '已复制',
  },
  en: {
    skip: 'Skip to main content',
    loading: 'Loading…',
    'nav.home': 'Home', 'nav.blog': 'Blog', 'nav.notes': 'Blog', 'nav.lab': 'Lab', 'nav.about': 'About',
    'nav.projects': 'Projects',
    'projects.title': 'Things I built with AI',
    'projects.lede': 'I make the idea clear and make the calls; AI and I write it into a tool that actually works. These are live and still in use.',
    'projects.promptLabel': 'The ask',
    'projects.prompts': ['Draw PyTorch code as a 3D structure I can turn, and rebuild it when I change a line.', 'When my code is wrong, tell me which line.', 'PDF on the left, Chinese explanation on the right, every claim jumping back to its exact page.', 'Select English to translate locally on my GPU, offline and with zero quota.'],
    'projects.index': 'Projects', 'projects.tocDemo': 'Demo', 'projects.tocIntro': 'Overview', 'projects.top': 'Back to top', 'projects.more': 'About this project', 'projects.others': 'More projects', 'projects.source': 'Source on GitHub',
    'projects.play': 'Play demo', 'projects.pause': 'Pause demo', 'projects.stack': 'Built with',
    'projects.videoLabel': name => `${name} demo: editing code updates the 3D structure`, 'projects.shotLabel': name => `${name} screenshot`,
    'projects.howAtlas': 'How a line of code becomes 3D', 'projects.howSoclook': 'How the workflow runs',
    'home.projects': "What I've built", 'home.projectsLede': 'Vibe coding: I make the idea clear and make the calls; AI and I turn it into tools that are live and in use.', 'home.allProjects': 'All projects',
    'meta.projects': 'Projects', 'meta.projectsDescription': 'Vibe coding projects: Model Atlas, a 3D model architecture lab; and PaperLab, a paper reading workspace.',
    'nav.main': 'Main', 'nav.menu': 'Menu', 'nav.openMenu': 'Open menu', 'nav.closeMenu': 'Close menu',
    'search.button': 'Search', 'search.aria': key => `Search the site (${key})`,
    'theme.group': 'Color mode', 'theme.system': 'System', 'theme.light': 'Light', 'theme.dark': 'Dark',
    'lang.switch': '切换到中文', 'lang.short': '中', 'lang.name': '中文',
    tagline: 'From understanding to action',
    'hero.topics': 'Research areas', 'hero.read': 'Read the blog', 'hero.about': 'About me',
    'hero.intro': 'Working toward physical intelligence — machines that understand, predict, and act in the real world.',
    'hero.projects': 'See what I’ve built', 'hero.contact': 'Get in touch',
    'featured.label': 'Featured project', 'featured.more': 'Project details', 'featured.others': 'Also built',
    'terminal.label': 'Terminal: whoami prints m0NSYuke / embodied AI; ls ./shipped lists atlas and paperlab',
    'home.directions': 'Research areas', 'home.directionsLede': 'Start from a regular structure, twist it, disturb it, and it grows into a rolling surface. The three areas unfold the same way, one step at a time.',
    'home.latest': 'Latest posts', 'home.blogLede': 'Technical reports, paper breakdowns, and learning guides from research to practice.', 'home.allBlog': 'All posts', 'home.allNotes': 'All posts',
    'home.about': 'About me', 'home.aboutLede': 'A short timeline that is still growing.',
    'home.contact': "Let's talk", 'home.contactLede': 'Working on embodied AI, VLA, world models or video generation? Write to me — about papers, experiments, or building something together.',
    'morph.label': 'Form study: from a cube to a surface',
    'morph.stages': ['Structure', 'Twist', 'Noise', 'Surface'],
    'morph.play': 'Play the morph', 'morph.pause': 'Pause the morph',
    'map.title': 'Research map', 'map.lede': 'Each line starts from a learning framework; the stops along it are the chapters still to be written. Pick any stop to jump to that section.',
    'map.origin': 'Start', 'map.framework': 'Framework',
    'timeline.study': 'Study', 'timeline.studyText': () => 'Sichuan University · Automation',
    'timeline.focus': 'Focus', 'timeline.focusText': 'Embodied AI and video generation',
    'timeline.launch': 'Site launched', 'timeline.launchText': n => `Published ${n} learning guides for VLA, WAM and video generation`,
    'timeline.shipped': 'Tools & reports', 'timeline.shippedText': n => `Shipped Model Atlas and PaperLab, and started ${n} technical ${n === 1 ? 'report' : 'reports'} including Fast-WAM`,
    'timeline.next': 'Next', 'timeline.nextText': n => `Advance WAM inference acceleration work and expand the ${n} research-map chapters`,
    'blog.title': 'Blog', 'blog.lede': 'Ongoing essays on deep learning, technical reports, and fundamentals on VLA, WAM, and video generation.',
    'blog.filter': 'Filter by area', 'blog.typeFilter': 'Filter by type', 'blog.all': 'All', 'blog.allTypes': 'All types',
    'blog.count': n => `${n} ${n === 1 ? 'post' : 'posts'}`, 'blog.live': (tag, n) => tag ? `${tag}: ${n} ${n === 1 ? 'post' : 'posts'}` : `All ${n} posts`,
    'blog.empty': 'The first post in this area is still being written.',
    'notes.title': 'Blog', 'notes.lede': 'Technical reports, paper breakdowns, and fundamentals on VLA, WAM, and video generation.',
    'notes.filter': 'Filter by area', 'notes.all': 'All',
    'notes.count': n => `${n} ${n === 1 ? 'post' : 'posts'}`, 'notes.live': (tag, n) => tag ? `${tag}: ${n} ${n === 1 ? 'post' : 'posts'}` : `All ${n} posts`,
    'notes.empty': 'The first post in this area is still being written.',
    'notes.explore': 'Keep reading by chapter', 'notes.exploreLede': 'Chapters from every area drift by here. Hover to pause; pick one to jump straight to it.',
    'note.minutes': n => `${n} min read`, 'note.read': 'Read',
    'section.report': 'Technical report', 'section.foundation': 'Fundamentals', 'section.blog': 'Tech blog',
    'about.eyebrow': 'About', 'about.title': 'About me', 'about.hello': "Hi, I'm m0NSYuke.",
    'about.intro': 'I study Automation at Sichuan University and research embodied AI and video generation.',
    'about.interests': 'Research interests', 'about.path': 'Path', 'about.contact': "Let's talk",
    'about.readingEyebrow': 'Personal index', 'about.reading': 'Reading list', 'about.readingLede': 'Technical blogs and personal sites I revisit in my spare time.', 'about.readingFilter': 'Filter reading list',
    'about.contactLede': 'Happy to discuss papers, experiments, or any question that does not have an answer yet.',
    'about.copyEmail': 'Copy email address', 'about.emailCopied': 'Email copied', 'about.rss': 'RSS feed', 'about.xhs': 'Xiaohongshu',
    'footer.line': 'Stay curious. Keep building.', 'footer.explore': 'Explore', 'footer.follow': 'Follow', 'footer.mail': 'Email',
    'search.title': 'Search the site', 'search.input': 'Search projects or posts', 'search.placeholder': 'Search projects, reports, posts or keywords', 'search.close': 'Close search', 'search.project': 'Project', 'search.reading': 'Reading',
    'search.count': n => `${n} ${n === 1 ? 'result' : 'results'}`, 'search.results': 'Search results', 'search.none': q => `Nothing found for “${q}”`,
    'search.browse': 'Try browsing by area:', 'search.select': 'Select', 'search.open': 'Open', 'search.esc': 'Close',
    'article.all': 'All posts', 'article.minutes': n => `${n} min read`, 'article.updated': 'Updated', 'article.growing': 'Growing post',
    'article.toc': 'Contents', 'article.tocTitle': 'On this page', 'article.tocLabel': 'Table of contents', 'article.tocSections': n => `${n} sections`, 'article.loading': 'Loading the post',
    'article.pager': 'Previous and next posts', 'article.prev': 'Previous', 'article.next': 'Next',
    'article.moreTag': tag => `More ${tag} posts`, 'article.others': 'Posts from other areas',
    'article.copied': 'Code copied', 'article.copiedShort': 'Copied', 'article.copy': 'Copy', 'article.linkCopied': 'Section link copied',
    'article.anchor': text => `Copy link to “${text}”`, 'article.footnotes': 'Footnotes', 'article.backref': 'Back to text',
    'article.onlyZh': 'This post is written in Chinese.', 'article.table': 'Table',
    'article.loadError': 'The content could not be loaded. Refresh to try again.',
    'lab.title': 'Lab', 'lab.lede': 'Change one parameter and see what happens. Small hands-on experiments live here, and finished projects will too.',
    'lab.heading': 'Give an idea a shape', 'lab.desc': 'Adjust the parameters and watch a simple formula become a visible structure.',
    'lab.canvas': 'Live parametric surface. Rotate with the arrow keys, drag with the mouse, scroll to zoom.', 'lab.help': 'Drag or use arrow keys to rotate · scroll to zoom',
    'lab.amplitude': 'Amplitude', 'lab.frequency': 'Frequency', 'lab.speed': 'Speed', 'lab.resume': 'Resume', 'lab.pause': 'Pause', 'lab.reset': 'Reset',
    'lab.noWebgl': 'This device cannot run WebGL. You can still read the blog.', 'lab.failed': 'The experiment did not load. Refresh the page to try again.',
    'works.title': 'Projects', 'works.empty': 'Projects are still being put together. Meanwhile, play with a surface in the lab or read the blog.', 'works.lab': 'Open the lab',
    'notFound.title': 'Nothing here yet.', 'notFound.article': 'This post has not been published.', 'notFound.text': 'The link may be outdated, or the content is not published yet.', 'notFound.home': 'Back to home',
    'meta.home': 'm0NSYuke · From understanding to action', 'meta.description': 'm0NSYuke, working toward physical intelligence in embodied AI and video generation. Builder of Model Atlas and PaperLab, with a technical blog and reports on VLA, WAM and video generation.',
    'meta.blog': 'Blog', 'meta.blogDescription': 'Technical reports, blog posts, and fundamentals on VLA, WAM and video generation.',
    'meta.notes': 'Blog', 'meta.notesDescription': 'Technical reports, blog posts, and fundamentals on VLA, WAM and video generation.',
    'meta.lab': 'Lab', 'meta.labDescription': 'A hands-on parametric surface experiment.', 'meta.about': 'About me', 'meta.reading': 'Reading list', 'meta.works': 'Projects', 'meta.admin': 'Content', 'meta.missing': 'Page not found',
    copied: 'Copied',
  },
};

export function translate(lang, key, ...args) {
  const value = strings[lang][key] ?? strings.zh[key] ?? key;
  return typeof value === 'function' ? value(...args) : value;
}
export function useT() {
  const lang = useLang();
  return (key, ...args) => translate(lang, key, ...args);
}
export const t = (key, ...args) => translate(current, key, ...args);

// English metadata for the published posts, tags and chapters. Missing entries fall back to Chinese.
const notes = {
  'deep-learning-understanding': {
    title: 'Understanding Deep Learning',
    summary: 'An ongoing essay on deep learning fundamentals — starting with why neural networks actually work and can be trained.',
  },
  'fast-wam-report': {
    title: 'Fast-WAM Inference Acceleration: Engineering Optimization and Empirical Findings',
    summary: 'A staged engineering report across seven experimental rounds (10,464 closed-loop rollouts on RTX 5090), examining torch.compile, one-step / few-step denoising, and late-only cross-attention across latency and success rate.',
  },
  'video-foundations': {title: 'Video generation: understanding time and motion', summary: 'From image representations to temporal modeling: a learning path for reading papers and putting them into practice.'},
  'vla-foundations': {title: 'VLA: from perception to action', summary: 'Following the thread of vision, language and action to build my own map of the fundamentals.'},
  'wam-foundations': {title: 'WAM: connecting prediction and action', summary: 'Questions about state, action and prediction around the WAM models I study.'},
};
const tags = {'视频生成': 'Video generation', '深度学习': 'Deep Learning'};
const chapters = {
  '基础准备': 'Foundations', '模型阅读': 'Reading models', '数据与评估': 'Data and evaluation',
  '问题定义': 'Problem definition', '表示与建模': 'Representation and modeling', '训练与验证': 'Training and validation',
  '图像与生成基础': 'Image and generation basics', '时序与运动': 'Time and motion', '论文与实践': 'Papers and practice',
};
const directionText = {
  VLA: {name: 'Perceive, understand, act', description: 'Vision, language and action, from basic concepts to reading models.'},
  WAM: {name: 'Finding action in prediction', description: 'Model definitions, state representations, training and evaluation, linking questions to notes.'},
  '视频生成': {name: 'Giving time a shape', description: 'From image generation to time and motion, notes from papers and practice.'},
};

export const noteTitle = (item, lang) => (lang === 'en' && (item.titleEn || notes[item.id]?.title)) || item.title;
export const noteSummary = (item, lang) => (lang === 'en' && (item.summaryEn || notes[item.id]?.summary)) || item.summary;
export const tagLabel = (tag, lang) => (lang === 'en' && tags[tag]) || tag;
export const chapterLabel = (name, lang) => (lang === 'en' && chapters[name]) || name;
export const directionName = (direction, lang) => (lang === 'en' && directionText[direction.tag]?.name) || direction.name;
export const directionDescription = (direction, lang) => (lang === 'en' && directionText[direction.tag]?.description) || direction.description;
export const bioText = (settings, lang) => lang === 'en'
  ? 'I focus on VLA, WAM and video generation. Here I share technical reports, fundamentals, and blog posts from my research and engineering.'
  : settings.bio;

// Every string the display serif can render, so the build can subset the font to it.
export function serifText() {
  const values = [];
  const walk = value => {
    if (typeof value === 'string') values.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (typeof value === 'function') { try { walk(value(0, 0)); walk(value({university: '', major: ''})); } catch {} }
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  walk(strings); walk(notes); walk(tags); walk(chapters); walk(directionText);
  return values.join('');
}
