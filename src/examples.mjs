import { readFileSync } from 'node:fs'

const backtest = JSON.parse(readFileSync(new URL('a158.json', import.meta.url), 'utf8'))
const { sessions } = backtest
const holdings = [5, 10, 20]

function buttons(group, label, options, selected) {
  return `<div class="segmented" role="group" aria-label="${label}" data-control="${group}">
    ${options.map(([value, text]) => `<button type="button" value="${value}" aria-pressed="${value === selected}">${text}</button>`).join('')}
  </div>`
}

function chart() {
  // Use the same scale for all portfolios so the curves stay comparable.
  const x = i => 46 + (392 * i / (sessions.length - 1))
  const y = nav => (10 + (1.05 - nav) * 2100).toFixed(2)
  const guides = [1.05, 1.03, 1.01, 0.99, 0.97]
  const series = holdings.map(n => {
    const points = backtest[n].map((v, i) => `${x(i).toFixed(2)},${y(v)}`).join(' ')
    return `<polyline data-top="${n}" points="${points}" class="${n === 5 ? 'primary-line' : ''}"/>`
  })
  return `<svg class="chart" viewBox="0 0 454 216" aria-hidden="true">
    ${guides.map(v => `<path d="M46 ${y(v)}H438"/><text x="0" y="${y(v)}" dy="4">${v.toFixed(2)}</text>`).join('')}
    <text x="46" y="207">Apr 29</text><text x="242" y="207" text-anchor="middle">May 15</text>
    <text x="438" y="207" text-anchor="end">May 31</text>
    ${series.join('')}
    <line x1="438" x2="438" y1="10" y2="178"/>
    <circle cx="438" cy="${y(backtest[5].at(-1))}" r="5"/>
  </svg>`
}

function portfolio(t) {
  return `<div class="preview portfolio">
    <div class="plot-title">
      <div><span>${t('Net value', '账户净值')}</span>
        <output id="nav" for="session">${backtest[5].at(-1).toFixed(4)}</output></div>
      <time>${sessions.at(-1)}</time>
    </div>
    ${chart()}
    <input id="session" type="range" min="0" max="24" value="24" aria-label="${t('Trading session', '交易日')}" aria-valuetext="${sessions.at(-1)}">
    <script type="application/json" id="series">${JSON.stringify(backtest)}</script>
  </div>`
}

function greeting(t) {
  return `<div class="preview greeting">
    ${buttons('client', t('Interface', '调用方式'), [['cli', 'CLI'], ['http', 'HTTP'], ['mcp', 'MCP'], ['python', 'Python']], 'cli')}
    <div class="code">
      <div class="code-head"><span id="source-label">FlowDemo</span>
        <button type="button" class="copy" aria-live="polite">${t('Copy', '复制')}</button>
      </div>
      <pre tabindex="0"><code>flowdemo greet name=Lin language=en</code></pre>
    </div>
    <div class="reply"><span>${t('Answer', '返回结果')}</span><output>Hello, Lin!</output></div>
  </div>`
}

function news(t) {
  const states = [t('No record yet', '尚未收到'), t('Original', '原文'), t('Correction', '更正')]
  return `<div class="preview news">
    <div class="news-head"><span>${t('Archive at', '查询时刻')} <small>UTC+8</small></span>
      <output for="minute">10:05</output>
    </div>
    <input id="minute" type="range" min="2" max="10" value="5" aria-label="${t('Replay time', '回放时间')}" aria-valuetext="10:05">
    <ol>
      ${[2, 3, 9].map((minute, i) => `<li data-minute="${minute}" class="${i === 1 ? 'current' : ''}">
        <time>10:0${minute}</time><span>${states[i]}</span>
      </li>`).join('')}
    </ol>
    <div class="reply"><code>news_read</code><output>Original</output></div>
  </div>`
}

export function examples(t, projects) {
  const items = [
    {
      heading: t('Hold 5 stocks or 20?', '持有 5 只股票，还是 20 只？'),
      text: t('Keep the Alpha158 rankings fixed. Change the number of holdings, then move through 25 sessions to compare net values.',
              '固定 Alpha158 的股票排名，切换持仓数量。拖动时间轴，查看 25 个交易日里各个组合的净值。'),
      controls: buttons('holdings', t('Portfolio size', '持仓数量'), holdings.map(n => [n, `Top ${n}`]), 5),
      note: t('Recorded AxonX backtest on synthetic prices for 24 stocks.', '图中数据来自 AxonX 对 24 只模拟股票的实际回测。'),
      demo: portfolio(t),
      action: t('Run the backtest', '复现回测'),
    },
    {
      heading: t('One greeting, four interfaces.', '一句问候，四种调用方式。'),
      text: t('Switch the greeting language and see how each client calls the same FlowDemo job. The preview shows the expected reply.',
              '切换问候语的语言，看看不同客户端怎样调用同一个 FlowDemo 作业。预览显示示例的预期回复。'),
      controls: buttons('greeting', t('Greeting language', '问候语语言'), [['en', 'English'], ['zh', '中文']], 'en'),
      note: t('Install FlowDemo from source. The CLI, HTTP and MCP examples use a running local service.', '从源码安装 FlowDemo。命令行、HTTP 和 MCP 示例需要先启动本地服务。'),
      demo: greeting(t),
      action: t('Set up FlowDemo', '安装 FlowDemo'),
    },
    {
      heading: t('Which headline was available at 10:05?', '10:05 能看到哪一版新闻？'),
      text: t('The archive received a headline at 10:03 and a correction at 10:09. Move the cutoff to see what an agent could have read.',
              '档案库在 10:03 收到原文，10:09 收到更正。拖动时间轴，看看当时智能体能读到哪个版本。'),
      controls: '',
      note: t('Two synthetic records with the same news ID. Replay uses receipt time.', '两条模拟记录共用一个新闻 ID。回放以收到记录的时间为准。'),
      demo: news(t),
      action: t('Run the offline replay', '运行离线回放'),
    },
  ]

  return `<section id="examples" class="examples band" aria-labelledby="examples-title">
    <div class="wrap">
      <p class="eyebrow">${t('Interactive examples', '交互示例')}</p>
      <h2 id="examples-title">${t('Try a project in your browser.', '打开浏览器，就能上手。')}</h2>
      <p class="intro">${t('Explore sample data without installing anything or entering an API key.', '用示例数据体验三个项目，无需安装，也不需要 API 密钥。')}</p>
      ${buttons('project', t('Choose a project', '选择项目'), projects.map(p => [p.id, `<img src="/assets/${p.id}.svg" width="23" height="23" alt="">${p.name}`]), projects[0].id)}
      ${items.map((item, i) => {
        const p = projects[i]
        return `<article class="workbench" id="${p.id}" aria-label="${p.name}">
          <div class="scenario">
            <h3>${item.heading}</h3>
            <p>${item.text}</p>
            ${item.controls}
            <a class="next" href="${p.example}">${item.action}</a>
            <small>${item.note}</small>
          </div>
          ${item.demo}
        </article>`
      }).join('')}
    </div>
  </section>`
}
