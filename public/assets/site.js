const find = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const page = document.documentElement
const zh = page.lang === 'zh-CN'

function toggle(button, pressed) {
  button.setAttribute('aria-pressed', String(pressed))
}

function preferences() {
  const theme = find('#theme')
  const scheme = matchMedia('(prefers-color-scheme: dark)')
  function apply(dark) {
    page.dataset.theme = dark ? 'dark' : 'light'
    toggle(theme, dark)
  }
  apply(page.dataset.theme === 'dark')
  scheme.addEventListener('change', event => {
    try { if (localStorage.getItem('flowllm-ai-theme')) return } catch {}
    apply(event.matches)
  })
  theme.onclick = () => {
    apply(page.dataset.theme !== 'dark')
    try { localStorage.setItem('flowllm-ai-theme', page.dataset.theme) } catch {}
  }

  const motion = find('#motion')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function pause(paused) {
    page.classList.toggle('paused', paused)
    toggle(motion, paused)
  }
  pause(reduced.matches)
  reduced.addEventListener('change', event => pause(event.matches))
  motion.onclick = () => pause(!page.classList.contains('paused'))
}

function chooser(group, select) {
  const buttons = all(`[data-control="${group}"] button`)
  function activate(value) {
    for (const button of buttons) toggle(button, button.value === value)
    select(value)
  }
  for (const button of buttons) button.onclick = () => activate(button.value)
  return activate
}

function projects() {
  const panels = all('.workbench')
  const language = find('.language')
  const select = chooser('project', id => {
    for (const panel of panels) panel.hidden = panel.id !== id
    language.hash = id
  })
  function followHash() {
    const id = location.hash.slice(1)
    const target = panels.find(panel => panel.id === id)
    if (target) {
      select(id)
      target.scrollIntoView({ behavior: 'instant' })
    } else language.hash = id
  }
  for (const button of all('[data-control="project"] button')) {
    button.addEventListener('click', () => history.replaceState(null, '', '#' + button.value))
  }
  for (const link of all('.app')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const id = link.hash.slice(1)
      select(id)
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      find(`[data-control="project"] button[value="${id}"]`).focus({ preventScroll: true })
      document.getElementById(id).scrollIntoView()
    })
  }
  select(panels[0].id)
  addEventListener('hashchange', followHash)
  followHash()
}

function portfolio() {
  const data = JSON.parse(find('#series').textContent)
  const slider = find('#session')
  const chart = find('.chart')
  let holdings = '5'
  function draw() {
    const i = slider.valueAsNumber
    find('.plot-title time').textContent = data.sessions[i]
    find('#nav').value = data[holdings][i].toFixed(4)
    slider.setAttribute('aria-valuetext', data.sessions[i])
    const point = chart.querySelector('.primary-line').points.getItem(i)
    for (const attr of ['x1', 'x2']) chart.querySelector('line').setAttribute(attr, point.x)
    chart.querySelector('circle').setAttribute('cx', point.x)
    chart.querySelector('circle').setAttribute('cy', point.y)
  }
  chooser('holdings', value => {
    holdings = value
    for (const line of chart.querySelectorAll('polyline')) line.classList.toggle('primary-line', line.dataset.top === value)
    draw()
  })
  slider.oninput = draw
  draw()
}

function greeting() {
  const code = find('.code code')
  const copy = find('.greeting .copy')
  const label = copy.textContent
  let client = 'cli'
  let language = 'en'
  function show() {
    const args = { name: 'Lin', language }
    const examples = {
      cli: ['CLI', `flowdemo greet name=Lin language=${language}`],
      http: ['HTTP', `curl --json '${JSON.stringify(args)}' \\\n  http://127.0.0.1:8080/jobs/greet`],
      mcp: ['MCP · tools/call · params', JSON.stringify({ name: 'greet', arguments: args }, null, 2)],
      python: ['Python SDK', `import asyncio
from flowdemo import FlowDemo

async def main():
    async with FlowDemo() as app:
        result = await app.call(
            "greet", name="Lin", language="${language}"
        )
        print(result.answer)

asyncio.run(main())`],
    }
    copy.textContent = label
    find('#source-label').textContent = examples[client][0]
    code.textContent = examples[client][1]
    find('.greeting output').value = language === 'en' ? 'Hello, Lin!' : '你好，Lin！'
  }
  chooser('client', value => { client = value; show() })
  chooser('greeting', value => { language = value; show() })
  show()
}

function copyCode(copy) {
  const label = copy.textContent
  const code = copy.closest('.code-head').nextElementSibling.querySelector('code')
  let timer
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent)
      copy.textContent = zh ? '已复制' : 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      copy.textContent = zh ? '请手动复制' : 'Select to copy'
    }
    clearTimeout(timer)
    timer = setTimeout(() => { copy.textContent = label }, 1800)
  }
}

function replay() {
  const slider = find('#minute')
  const receipts = all('.news li')
  slider.oninput = () => {
    const minute = slider.valueAsNumber
    const stamp = `10:${slider.value.padStart(2, '0')}`
    const current = receipts.findLastIndex(row => Number(row.dataset.minute) <= minute)
    slider.setAttribute('aria-valuetext', stamp)
    find('.news-head output').value = stamp
    find('.news .reply output').value = ['insufficient_history', 'Original', 'Correction'][current]
    receipts.forEach((row, i) => row.classList.toggle('current', i === current))
  }
  slider.oninput()
}

function walkthrough() {
  const steps = all('.step')
  function select(active) {
    for (const step of steps) {
      step.setAttribute('aria-expanded', String(step === active))
      document.getElementById(step.getAttribute('aria-controls')).hidden = step !== active
    }
  }
  steps.forEach(step => { step.onclick = () => select(step) })
  select(steps[0])
}

function guides() {
  const open = find('#open-search')
  const dialog = find('#guides')
  const query = find('#query')
  const groups = all('.hits section')
  const hits = find('.hits')
  if (/Mac|iPhone|iPad/.test(navigator.platform)) open.querySelector('kbd').textContent = '⌘ K'

  function filter() {
    const terms = query.value.trim().toLowerCase().split(/\s+/)
    for (const group of groups) {
      const name = group.querySelector('h3').textContent
      for (const link of group.querySelectorAll('a')) {
        const text = (name + ' ' + link.textContent + ' ' + link.pathname).toLowerCase()
        link.hidden = !terms.every(term => text.includes(term))
      }
      group.hidden = !group.querySelector('a:not([hidden])')
    }
    find('#empty').hidden = groups.some(group => !group.hidden)
    hits.scrollTop = 0
  }
  query.oninput = filter
  open.onclick = () => {
    query.value = ''
    dialog.showModal()
    filter()
    query.focus()
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      if (dialog.open) dialog.close()
      else open.click()
    }
    if (!dialog.open) return
    const links = all('.hits a:not([hidden])')
    if (event.key === 'Enter' && event.target === query) {
      event.preventDefault()
      links[0]?.click()
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const i = links.indexOf(event.target)
    const next = event.key === 'ArrowDown' ? i + 1 : i - 1
    const target = links[next] || query
    target.focus()
  })
}

preferences()
portfolio()
greeting()
replay()
walkthrough()
guides()
all('.copy').forEach(copyCode)
page.classList.add('ready')
projects()
