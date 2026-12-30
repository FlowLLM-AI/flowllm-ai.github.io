import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { search, walkthrough } from './src/guides.mjs'
import { examples } from './src/examples.mjs'

const root = 'https://flowllm-ai.github.io/'
const github = 'https://github.com/FlowLLM-AI'
const runtime = 'https://github.com/agentscope-ai/ReMe/tree/main/app'
const platform = readFileSync(new URL('src/platform.svg', import.meta.url), 'utf8')

const icons = {
  star: '<path d="m12 2 3 6.4 7 1-5.1 4.9 1.2 7L12 18l-6.2 3.3 1.2-7L2 9.4l7-1Z"/>',
  fork: '<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="12" cy="19" r="2.5"/><path d="M6 8v1q0 3 3 3h6q3 0 3-3V8m-6 4v4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.6"/><path d="m16 16 5 5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .7A11.6 11.6 0 0 0 8.3 23.3c.6.1.8-.3.8-.6v-2.2c-3.3.7-3.9-1.4-3.9-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.4 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.7.9 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.4 5.8.5.4.9 1.1.9 2.2v3.2c0 .3.2.7.8.6A11.6 11.6 0 0 0 12 .7Z"/>',
  moon: '<path d="M20.7 14.6A9 9 0 0 1 9.4 3.3a9 9 0 1 0 11.3 11.3Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6m10.8 10.8L19 19M5 19l1.6-1.6M17.4 6.6 19 5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  play: '<path fill="currentColor" d="m8 5 10 7-10 7Z"/>',
  pause: '<path stroke-width="3" d="M8.5 6v12m7-12v12"/>',
  out: '<path d="M5 19 19 5H7m12 0v12"/>',
}

function icon(key) {
  return `<svg aria-hidden="true" class="icon ${key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`
}

// The page stays usable offline and when GitHub cannot return metrics.
function stats(t, projects) {
  const repos = JSON.parse(process.env.PROJECT_STATS || '[]')
  const rows = projects.map(p => repos.find(repo => repo.name === p.repo))
  if (rows.some(row => !row)) return ''
  const sum = field => rows.reduce((total, repo) => total + Number(repo[field]), 0)
  const label = t('GitHub totals for AxonX, FlowLLM and Finance MCP at build time', '构建时统计的 AxonX、FlowLLM 和 Finance MCP 合计数据')
  return `<a href="${github}" class="stats" title="${label}">
    <span>${icon('star')}<b>${sum('stargazers_count')}</b><small>${t('GitHub stars', 'GitHub 星标')}</small></span>
    <span>${icon('fork')}<b>${sum('forks_count')}</b><small>${t('Forks', '派生仓库')}</small></span>
  </a>`
}

function page(zh) {
  const t = (en, cn) => zh ? cn : en
  const lang = t('en', 'zh')
  const title = t('FlowLLM-AI · Open-source Python projects built on reme-app', 'FlowLLM-AI · 基于 reme-app 的 Python 开源项目')
  const description = t('Run reproducible backtests with AxonX, build Python apps with FlowLLM, and replay financial news with Finance MCP.',
                        '用 AxonX 复现量化回测，用 FlowLLM 构建智能体应用，用 Finance MCP 回放金融快讯。')
  const axonx = `/AxonX/${lang}/`
  const flow = `/flowllm/${t('', 'zh/')}`
  const finance = `/finance-mcp/docs/${lang}/`
  const projects = [
    {
      id: 'axonx', name: 'AxonX', repo: 'AxonX',
      summary: t('Turn a market snapshot into a backtest. Trace the trades, positions, and tasks in read-only Studio.',
                 '从行情快照开始回测，在只读 Studio 里核对交易、持仓和每一步任务。'),
      base: axonx, docs: axonx + 'getting-started/quickstart', example: axonx + 'research/workflow',
      guide: t('Run the A158 backtest', '运行 A158 回测'),
    },
    {
      id: 'flowllm', name: 'FlowLLM', repo: 'flowllm',
      summary: t('Write one Python job and call it through the CLI, HTTP, MCP, or the Python SDK.',
                 '用 Python 编写一次作业，通过命令行、HTTP、MCP 和 Python SDK 调用。'),
      base: flow, docs: flow + 'start/quickstart/', example: flow + 'start/flowdemo/',
      guide: t('Try FlowDemo', '体验 FlowDemo'),
    },
    {
      id: 'finance-mcp', name: 'Finance MCP', repo: 'finance-mcp',
      summary: t('Archive prices, news, and economic calendars. Check for missing data and replay news at a past cutoff.',
                 '归档行情、新闻和财经日历，检查数据缺口，按指定时间回放当时收到的新闻。'),
      base: finance, docs: finance + 'quickstart/', example: finance + 'replay/',
      guide: t('Replay a headline offline', '离线回放新闻'),
    },
  ]
  const brand = `<a class="brand" href="#top"><img src="/assets/flowllm.svg" alt="" width="33" height="32">FlowLLM-AI</a>`
  const exampleTitle = t('Examples', '交互示例')
  const projectTitle = t('Projects', '项目文档')
  const reme = t(runtime, 'https://github.com/agentscope-ai/ReMe/blob/main/app/README_ZH.md')

  return `<!doctype html>
<html lang="${t('en', 'zh-CN')}" id="top">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${root}${t('', 'zh/')}">
  <link rel="canonical" href="${root}${t('', 'zh/')}">
  <link rel="alternate" hreflang="en" href="${root}">
  <link rel="alternate" hreflang="zh-CN" href="${root}zh/">
  <link rel="alternate" hreflang="x-default" href="${root}">
  <link rel="icon" href="/assets/flowllm.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/geist.woff2" as="font" type="font/woff2" crossorigin>
  <script>
    const root = document.documentElement
    const system = matchMedia('(prefers-color-scheme: dark)')
    try { root.dataset.theme = localStorage.getItem('flowllm-ai-theme') || '' } catch {}
    if (!root.dataset.theme) root.dataset.theme = system.matches ? 'dark' : 'light'
  </script>
  <link rel="stylesheet" href="/assets/site.css">
  <script type="module" src="/assets/site.js"></script>
</head>
<body>
  <a class="skip" href="#main">${t('Skip to content', '跳到正文')}</a>
  <header>
    <nav class="wrap" aria-label="${t('Main', '主导航')}">
      ${brand}
      ${search(t, projects, icon)}
      <div class="sections">
        <a href="#examples">${exampleTitle}</a><a href="#walkthrough">${t('Walkthrough', '实战教程')}</a><a href="#projects">${projectTitle}</a>
        <a href="${reme}">reme-app ${icon('out')}</a>
      </div>
      <div class="tools">
        <a class="language" lang="${t('zh-CN', 'en')}" href="${t('/zh/', '/')}">${icon('globe')}${t('简体中文', 'English')}</a>
        <button id="theme" aria-label="${t('Dark mode', '深色模式')}" aria-pressed="false">${icon('sun')}${icon('moon')}</button>
        <a aria-label="FlowLLM-AI on GitHub" href="${github}">${icon('github')}</a>
      </div>
    </nav>
  </header>
  <main id="main">
    <section class="hero">
      <div class="wrap">
        <div class="pitch">
          <p class="eyebrow">${t('Open-source Python', 'Python 开源项目')}</p>
          <h1>${t('Three projects.', '三个项目，')}<span>${t('One runtime.', '一个运行时。')}</span></h1>
          <p>${t('Run a backtest, build an app for AI agents, or replay financial news. All three projects build directly on', '复现量化回测、开发智能体应用、回放金融快讯。三个项目都直接基于')} <a class="inline" href="${reme}">reme-app</a>${t(', the Python runtime from ReMe.', '，共享 ReMe 的 Python 运行时。')}</p>
          <div class="actions">
            <a class="cta" href="#examples">${t('Try the examples', '体验示例')}</a>
            <a class="next" href="#projects">${t('Explore projects', '查看项目')}</a>
          </div>
          ${stats(t, projects)}
        </div>
        <figure aria-label="${t('Jump to an example', '选择交互示例')}">
          ${platform}
          ${projects.map(p => `<a class="app ${p.id}" href="#${p.id}"><img src="/assets/${p.id}.svg" alt="" width="32" height="32">${p.name}</a>`).join('')}
          <button id="motion" aria-label="${t('Pause animation', '暂停动画')}" aria-pressed="false">${icon('pause')}${icon('play')}</button>
        </figure>
      </div>
    </section>
    ${examples(t, projects)}
    ${walkthrough(t, projects[0])}
    <section class="resources band" id="projects" aria-labelledby="projects-title">
      <div class="wrap"><p class="eyebrow">${t('Documentation and source', '文档与源码')}</p>
      <h2 id="projects-title">${t('Run it on your machine.', '在本地跑起来。')}</h2>
      <div class="directory">
        ${projects.map(p => `<article>
          <h3><img src="/assets/${p.id}.svg" alt="" width="44" height="44">${p.name}</h3>
          <p>${p.summary}</p>
          <div class="actions">
            <a class="next" href="${p.docs}" aria-label="${p.name} ${t('quick start', '快速开始')}">${t('Quick start', '快速开始')}</a>
            <a href="${github}/${p.repo}" aria-label="${p.name} GitHub">GitHub ${icon('out')}</a>
          </div>
        </article>`).join('')}
      </div></div>
    </section>
  </main>
  <footer><div class="wrap">
    ${brand}
    <a href="${reme}">reme-app</a>
    <a href="${github}">GitHub</a>
    <a href="${github}/flowllm-ai.github.io">${t('Site source', '本站源码')}</a>
  </div></footer>
</body>
</html>`
}

const dist = fileURLToPath(new URL('dist/', import.meta.url))
rmSync(dist, { recursive: true, force: true })
cpSync(new URL('public/', import.meta.url), dist, { recursive: true })
mkdirSync(`${dist}zh`)
writeFileSync(`${dist}index.html`, page(false))
writeFileSync(`${dist}zh/index.html`, page(true))
