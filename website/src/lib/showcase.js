// The vibe coding column: projects built together with AI, in both languages.
// Media lives in public/assets/projects (screenshots captured from each project's own build).

export const ATLAS_URL = '/atlas/';
export const PAPERLAB_URL = 'https://m0nsyuke.github.io/paperlab-site/';

export const showcase = [
  {
    id: 'model-atlas',
    name: 'Model Atlas',
    repo: 'https://github.com/m0NSYuke/model-atlas',
    live: ATLAS_URL,
    image: lang => `atlas-${lang}`,
    card: lang => `atlas-3d-${lang}`,
    video: 'atlas-demo.mp4',
    tags: ['React', 'Three.js', 'TypeScript', 'Python interpreter', 'MediaPipe'],
    zh: {
      kind: '3D 模型架构实验室',
      tagline: '写下 PyTorch，立刻看见 3D 架构。',
      summary: '改一行代码，层数、通道、注意力头数，3D 结构、张量形状和参数量当场重建；写错了，会指出是哪一行。',
      body: '整个过程都在浏览器里完成：页面自带一个只推算张量形状的小型 Python 解释器，不联网、不用装 PyTorch，代码也不会上传。',
      liveLabel: '在线体验',
      liveNote: '建议在电脑上打开',
      stats: [[20, '+', '个可运行的代码模型'], [38, '', '种 PyTorch 写法，与真实 PyTorch 逐一对照'], [0, '', '次网络请求，完全在本机运行']],
      features: [
        ['实时 3D 架构', '层的大小由输出张量决定；残差从上方绕过，跳连从下方穿过，粒子沿连线流动。'],
        ['张量旅程', '底部列出主路径上每一次形状变化，点一下就定位到那一层。'],
        ['从 GPT 到 π0', 'GPT、ViT、U-Net、DiT、Flow Matching、π0、视频生成，打开就能改。'],
        ['导入自己的项目', '选 model.py 画网络，选 train.py 画出完整的训练步。'],
        ['手势控制', '用 MediaPipe 识别手势转动视角，摄像头画面不离开浏览器。'],
      ],
      pipeline: ['model.py', '词法分析', '语法分析', '只算形状的解释器', '追踪', 'Model IR', '3D 场景'],
    },
    en: {
      kind: '3D model architecture lab',
      tagline: 'Write PyTorch, see its 3D architecture.',
      summary: 'Change one line, the number of layers, channels or attention heads, and the 3D structure, tensor shapes and parameter counts rebuild on the spot. If the code is wrong, it points to the line.',
      body: 'It all runs in the browser: the page ships a small Python interpreter that only infers tensor shapes, so there is no network access, no PyTorch to install, and your code never leaves your machine.',
      liveLabel: 'Try it live',
      liveNote: 'Best on a computer',
      stats: [[20, '+', 'runnable code models'], [38, '', 'PyTorch idioms checked against real PyTorch'], [0, '', 'network requests; it runs on your machine']],
      features: [
        ['Live 3D architecture', 'Blocks are sized by the tensors they output; residuals arc over the top, skips pass underneath, and particles show the data flow.'],
        ['Tensor journey', 'Every shape change along the main path, one click from the layer that made it.'],
        ['From GPT to π0', 'GPT, ViT, U-Net, DiT, Flow Matching, π0 and video generation, ready to edit.'],
        ['Import your own project', 'Pick model.py to draw the network, or train.py to draw a full training step.'],
        ['Gesture control', 'MediaPipe hand tracking turns the view; the camera feed never leaves the browser.'],
      ],
      pipeline: ['model.py', 'Lexer', 'Parser', 'Shape-only interpreter', 'Trace', 'Model IR', '3D scene'],
    },
  },
  {
    id: 'paperlab',
    name: 'PaperLab',
    repo: 'https://github.com/m0NSYuke/PaperLab',
    live: PAPERLAB_URL,
    image: () => 'paperlab',
    card: () => 'paperlab-card',
    tags: ['React', 'TypeScript', 'FastAPI', 'PDF.js', 'llama.cpp', 'Claude Code'],
    zh: {
      kind: '论文精读工作台',
      tagline: '读懂论文，而不只是读完。',
      summary: '一边是原文与公式推导，一边是直击论文「本质、真实增量与潜在缺陷」的中文深度解读报告；公开 arXiv 论文自动同步到在线阅读站，本地版支持离线划词翻译与 PDF 对照。',
      body: '发一条 arXiv 链接即可自动导入、拉取 LaTeX 源码与 PDF、生成带可点击 [p.N] 页码锚点的深度报告并发布。每条页码与引句都经过原文校验；翻译使用本机显卡离线运行，论文与个人笔记全部以普通文件留在本地。',
      liveLabel: '在线阅读站',
      liveNote: 'GitHub Pages 在线浏览 · 也可在本地 Windows 完整运行',
      extraTitle: '一篇论文怎样被读懂',
      stats: [[49, '+', '篇公开 arXiv 论文在线精读'], [0, '', '条没在原文里找到的引句能进入报告'], ['1–2', ' 秒', '本机显卡翻译一句，不占任何额度']],
      features: [
        ['本质优先的深度报告', '按核心本质、第一性原理动机、机制数据流、手算数值微例子、实验公平性审计与批判性分析组织，不止复述摘要。'],
        ['可追溯的页码锚点', '每个关键结论附 [p.N] 原文页码：本地版点一下跳页高亮 PDF，在线阅读站直接打开 arXiv PDF 对应页。'],
        ['离线划词翻译与阅读器', '本地词典与术语库即点即出，整句由本机 Hy-MT2 模型按需翻译；Anthropic 编排风格搭配可折叠目录。'],
        ['一键发布静态阅读站', '自动过滤私有 PDF、个人笔记与自测记录，只把公开 arXiv 论文、知识图谱与全文检索发布到 GitHub Pages。'],
        ['全自动 Agent 工作流', '通过 /paper 自动化技能完成导入、源码精读、Schema 2.0 报告生成与发布，人工笔记和批注永远不会被覆盖。'],
      ],
      pipeline: ['发送 arXiv 链接', '拉取源码与 PDF', '生成深度报告', '校验页码与引句', '对照精读', '发布在线阅读站'],
    },
    en: {
      kind: 'Paper reading workspace',
      tagline: 'Understand papers, not just finish them.',
      summary: 'Deep Chinese reading reports built around essence, real delta, and hidden flaws—published online for public arXiv papers and paired locally with side-by-side PDF viewing and offline translation.',
      body: 'Drop an arXiv link to automatically import the paper, inspect LaTeX source and PDF, write a Schema 2.0 deep report with clickable [p.N] page anchors, and publish. Every page anchor and quote is source-verified; translation runs offline on a local GPU, and all personal notes stay as plain local files.',
      liveLabel: 'Open reading site',
      liveNote: 'Live on GitHub Pages · also runs locally on Windows',
      extraTitle: 'How a paper gets understood',
      stats: [[49, '+', 'public arXiv papers online'], [0, '', 'quotes reach a report without being found in the PDF'], ['1–2', ' s', 'to translate a sentence on a local GPU, no quota used']],
      features: [
        ['Essence-first deep reports', 'Structured around core essence, first-principles motivation, mechanism data flow, hand-worked numerical micro-examples, experimental fairness audits, and sharp critique.'],
        ['Source-verified page anchors', 'Key claims carry clickable [p.N] anchors: jump and highlight inside the local PDF pane, or open the exact arXiv PDF page on the live site.'],
        ['Offline selection translation', 'Words and terms resolve instantly from a local glossary; full sentences run on a local Hy-MT2 model, paired with an Anthropic-style editorial reader.'],
        ['One-command static publishing', 'Automatically filters private PDFs, personal notes, and study data, publishing only public arXiv papers, knowledge graphs, and full-text search to GitHub Pages.'],
        ['End-to-end agent workflow', 'The /paper skill handles import, LaTeX-first reading, Schema 2.0 report generation, and auto-publish without ever overwriting your own notes.'],
      ],
      pipeline: ['Send arXiv link', 'Fetch LaTeX & PDF', 'Write deep report', 'Verify anchors & quotes', 'Read side by side', 'Publish live site'],
    },
  },
];

export const projectText = (project, lang) => project[lang] || project.zh;
