const guides = {
  axonx: [
    ['getting-started/studio', 'Read a Studio result', '查看 Studio 回测结果'],
    ['research/tushare', 'Check the seven market inputs', '检查七张行情输入表'],
    ['research/backtest', 'Audit an Alpha158 backtest', '核对 Alpha158 回测'],
    ['plugins/management', 'Register a strategy plugin', '注册策略插件'],
  ],
  flowllm: [
    ['reference/interfaces/', 'CLI, HTTP, MCP and Python SDK', '通过 CLI、HTTP、MCP 和 Python SDK 调用'],
    ['developers/first-app/', 'Build your first app', '开发第一个应用'],
    ['developers/plugins/', 'Write a plugin', '编写插件'],
    ['guide/agents/', 'Connect an agent', '接入智能体'],
  ],
  'finance-mcp': [
    ['tushare/catalog/', 'Tushare data catalog', 'Tushare 数据目录'],
    ['downloads/', 'Schedule downloads', '安排定时下载'],
    ['lifecycle/', 'Trace a news correction', '追踪新闻更正'],
    ['api/', 'Query the archive with Python', '用 Python 查询档案库'],
  ],
}

export function search(t, projects, icon) {
  const label = t('Search guides', '搜索指南')
  return `<button id="open-search" aria-label="${label}" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k">
    ${icon('search')}<span>${label}</span><kbd>Ctrl K</kbd>
  </button>
  <dialog id="guides" aria-label="${label}">
    <form method="dialog">
      ${icon('search')}
      <input type="search" id="query" placeholder="${t('Search projects and guides', '搜索项目和指南')}" aria-label="${label}" autofocus autocomplete="off">
      <button aria-label="${t('Close', '关闭')}" type="submit">${icon('close')}</button>
    </form>
    <div class="hits">
      ${projects.map(p => {
        const items = [
          [p.docs, t('Quick start', '快速开始')],
          [p.example, p.guide],
          ...guides[p.id].map(([path, en, cn]) => [p.base + path, t(en, cn)]),
          [p.docs + '#docker', t('Docker Compose setup', 'Docker Compose 部署')],
        ]
        return `<section>
          <h3><img src="/assets/${p.id}.svg" width="22" height="22" alt="">${p.name}</h3>
          ${items.map(([href, title]) => `<a href="${href}">${title} ${icon('out')}</a>`).join('')}
        </section>`
      }).join('')}
      <p id="empty" role="status" hidden>${t('No matching guide. Try “Studio”, “MCP”, or “Docker”.', '没有匹配的指南。试试「Studio」「MCP」或「Docker」。')}</p>
    </div>
  </dialog>`
}

export function walkthrough(t, axonx) {
  const steps = [
    {
      name: t('Create a market snapshot', '生成行情快照'),
      description: t('The AxonX example uses Finance MCP to write seven Tushare tables with synthetic records for 24 stocks over 110 weekdays. Run once in a fresh checkout.',
                     'AxonX 示例用 Finance MCP 将 24 只模拟股票、110 个工作日的数据写入七张 Tushare 表。在新检出的源码目录里执行一次。'),
      code: `python - <<'PY'
from pathlib import Path
from runpy import run_path

sample = Path(".axonx/sample")
sample.mkdir(parents=True)
market = run_path("tests/test_a158.py")["market"]
days = market(sample)
print(days[0], days[85], days[-1])
PY`,
      result: '20240101 20240429 20240531',
      title: t('Check the input tables', '核对输入表'),
      href: 'research/tushare',
    },
    {
      name: t('Run the five A158 tasks', '运行五个 A158 任务'),
      description: t('AxonX builds features, trains a model, predicts scores, ranks stocks, and backtests three portfolio sizes. All five records share a parent task ID.',
                     'AxonX 依次提取特征、训练模型、预测打分、生成排名和回测三种持仓规模。五条记录都指向同一个父任务。'),
      code: `AXON_MARKET_ROOT="$PWD/.axonx/sample/finance/resource/tushare" \\
  axonx task workspace.root=./.axonx/research a158_research \\
  batch=sample start=20240101 cutoff=20240429 end=20240531 \\
  'tops=[5,10,20]' rounds=4`,
      result: t('5 tasks · 25 sessions per portfolio', '5 个任务 · 每个组合 25 个交易日'),
      title: t('Verify the outputs', '验证输出'),
      href: 'research/workflow',
    },
    {
      name: t('Inspect the results in Studio', '在 Studio 检查结果'),
      description: t('Set a private token at the prompt. Open http://127.0.0.1:8081 and sign in as studio with that token. Select A158, sample and 15:00, then switch Top N.',
                     '按提示输入私密令牌。打开 http://127.0.0.1:8081，用 studio 和令牌登录。选择 A158、sample 和 15:00，切换 Top N。'),
      code: `export AXONX_TOKEN="$(python -c 'import getpass; print(getpass.getpass("AXONX_TOKEN "))')"
axonx start config=studio workspace.root=./.axonx/research`,
      result: t('Read-only Studio · 2 pools × 3 portfolio sizes', '只读 Studio · 2 个股票池 × 3 种持仓数量'),
      title: t('Explore Studio', '查看 Studio 指南'),
      href: 'getting-started/studio',
    },
  ]
  return `<section id="walkthrough" class="walkthrough wrap" aria-labelledby="walkthrough-title">
    <p class="eyebrow">Finance MCP + AxonX</p>
    <h2 id="walkthrough-title">${t('From a snapshot to a backtest.', '从行情快照到回测结果。')}</h2>
    <p class="intro">${t('Reproduce the AxonX chart with synthetic data.', '用模拟数据复现 AxonX 示例里的净值图。')}
      <a class="inline" href="${axonx.docs}">${t('Install AxonX from source', '从源码安装 AxonX')}</a>${t(', then run these steps in order from the repository root.', '，然后在仓库根目录依次运行这三步。')}</p>
    <div class="steps">
      <div>
        ${steps.map((s, i) => `<button class="step" aria-expanded="${i === 0}" aria-controls="step-${i}">
          <span class="index">0${i+1}</span><span>${s.name}</span>
          <span class="detail">${s.description}</span>
        </button>`).join('')}
      </div>
      <div class="terminal">
        ${steps.map((s,i) => `<div id="step-${i}">
          <div class="code-head"><span>${t('Terminal', '终端')} · 0${i+1}</span>
            <button class="copy" aria-live="polite">${t('Copy', '复制')}</button>
          </div>
          <pre tabindex="0"><code>${s.code.replaceAll('<','&lt;')}</code></pre>
          <p>${s.result}</p>
          <a class="next" href="${axonx.base}${s.href}">${s.title}</a>
        </div>`).join('')}
      </div>
    </div>
  </section>`
}
