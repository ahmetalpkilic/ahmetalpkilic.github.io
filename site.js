
let preference
try { preference = localStorage.getItem('theme') } catch {}
function applyTheme() {
  const dark = preference !== 'light'
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  const button = document.querySelector('#theme')
  if (button) {
    button.querySelector('span').textContent = dark ? 'Light' : 'Dark'
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode')
  }
}
applyTheme()

document.addEventListener('DOMContentLoaded', () => {
  applyTheme()
  document.querySelector('#theme').addEventListener('click', () => {
    preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('theme', preference) } catch {}
    applyTheme()
  })
})

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById("projects")) return
  const get = id => document.getElementById(id)
  const search = get('search'), topic = get('topic'), more = get('more')
  const results = get('results')
  for (const name of [...new Set(projects.map(p => p[1]))].sort()) {
    topic.add(new Option(name, name))
  }
  let expanded = false
  function render() {
    const terms = search.value.toLowerCase().trim().split(/\s+/)
    const matches = projects.filter(project =>
      (!topic.value || project[1] === topic.value) &&
      terms.every(term => project.join(' ').toLowerCase().includes(term)))
    const visible = expanded ? matches : matches.slice(0, 5)
    get('count').textContent = matches.length ? visible.length + ' of ' + matches.length + ' projects' : 'No projects found. Try a different term.'
    get('clear').hidden = !(topic.value || search.value)
    results.replaceChildren()
    for (const [slug, category, title, summary] of visible) {
      const row = document.createElement('article')
      row.innerHTML = '<small></small><div><a></a><p></p></div>'
      row.querySelector('small').textContent = category
      const link = row.querySelector('a')
      link.href = 'https://github.com/ahmetalpkilic/' + slug
      link.target = "_blank"
      link.rel = "noopener noreferrer"
      link.textContent = title + ' ↗'
      row.querySelector('p').textContent = summary
      results.append(row)
    }
    more.hidden = matches.length <= 5
    more.textContent = expanded ? 'Show fewer' : 'Show all ' + matches.length + ' projects'
    more.setAttribute('aria-expanded', String(expanded))
  }
  search.oninput = topic.onchange = () => { expanded = false; render() }
  get('clear').onclick = () => { search.value = topic.value = ''; search.oninput(); search.focus() }
  more.onclick = () => { expanded = !expanded; render(); if (!expanded) get('projects').scrollIntoView() }
  render()
})

document.addEventListener('DOMContentLoaded', () => {
  const links = [...document.querySelectorAll('.portfolio nav a[href^="#"]:not(.mark)')]
  if (!links.length) return
  function highlightSection() {
    const active = links.filter(link => document.querySelector(link.hash).getBoundingClientRect().top <= 110).pop() || links[0]
    links.forEach(link => link.classList.toggle('current', link === active))
  }
  highlightSection()
  window.addEventListener('scroll', highlightSection, { passive: true })
})

document.addEventListener('DOMContentLoaded', () => {
  for (const link of document.querySelectorAll('.notebook a[href]:not([href^="#"])')) {
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
})

// A stationary field across the home page, with ripples confined to the pointer.
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.querySelector('.portfolio > .grid')
  const ctx = canvas?.getContext('2d')
  if (!ctx) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const dots = []
  const radius = 185
  const background = document.createElement('canvas')
  let previous
  function restore() {
    if (!previous) return
    ctx.save()
    ctx.resetTransform()
    ctx.globalAlpha = 1
    ctx.clearRect(previous.x, previous.y, previous.size, previous.size)
    ctx.drawImage(background, previous.x, previous.y, previous.size, previous.size,
      previous.x, previous.y, previous.size, previous.size)
    ctx.restore()
    previous = null
  }
  let width, height, x, y, frame = 0, start = 0

  function draw(now) {
    restore()
    if (now) {
      const pad = radius + 6
      const scale = ctx.getTransform().a
      const left = Math.floor((x - pad) * scale)
      const top = Math.floor((y - pad) * scale)
      const size = Math.ceil(2 * pad * scale)
      previous = {x:left, y:top, size}
      ctx.save()
      ctx.resetTransform()
      ctx.beginPath()
      ctx.rect(left, top, size, size)
      ctx.clip()
      ctx.clearRect(left, top, size, size)
      ctx.scale(scale, scale)
    } else {
      ctx.clearRect(0, 0, width, height)
    }
    const elapsed = (now - start) / 1000
    for (const dot of dots) {
      let px = dot.x, py = dot.y, wave = 0
      const dx = px - x, dy = py - y
      if (now && (Math.abs(dx) > radius + 12 || Math.abs(dy) > radius + 12)) continue
      const d2 = dx * dx + dy * dy
      if (now && d2 < radius * radius) {
        const d = Math.sqrt(d2)
        const phase = (d - elapsed * 105) / 84
        const offset = (phase - Math.round(phase)) * 84
        const fade = (1 - d2 / (radius * radius)) ** 2 * Math.min(1, elapsed * 5)
        wave = Math.exp(-offset * offset / 390) * fade
        const shift = -offset * wave / Math.max(1, d)
        px += dx * shift
        py += dy * shift
      }
      ctx.globalAlpha = dot.alpha + wave * 0.32
      ctx.beginPath()
      ctx.arc(px, py, dot.size + wave * 0.45, 0, 2 * Math.PI)
      ctx.fill()
    }
    if (now) ctx.restore()
    else {
      background.width = canvas.width
      background.height = canvas.height
      background.getContext('2d').drawImage(canvas, 0, 0)
    }
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    restore()
  }
  function resize() {
    previous = null
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.fillStyle = document.documentElement.dataset.theme === 'dark' ? '#d7f6ec' : '#164d48'
    let seed = 73
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
    dots.length = 0
    for (let j = 0; j < height; j += 16) {
      for (let i = 0; i < width; i += 16) {
        dots.push({x: i + random() * 16, y: j + random() * 16,
          size: 0.65 + random() * 0.65, alpha: 0.035 + random() * 0.085})
      }
    }
    draw(0)
  }
  function tick(now) {
    draw(now)
    frame = requestAnimationFrame(tick)
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return
    x = event.clientX
    y = event.clientY
    if (!frame) {
      start = performance.now()
      frame = requestAnimationFrame(tick)
    }
  })
  document.documentElement.addEventListener('pointerleave', stop)
  document.addEventListener('pointercancel', stop)
  document.addEventListener('visibilitychange', stop)
  window.addEventListener('blur', stop)
  reduced.addEventListener('change', stop)
  new ResizeObserver(resize).observe(canvas)
  new MutationObserver(resize).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']})
  resize()
})
