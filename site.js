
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

// Sample a travelling wave with scattered points. The leading edge gathers
// nearby dots into a bright arc, then releases them to their resting positions.
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.querySelector('header .grid')
  const ctx = canvas?.getContext('2d')
  if (!ctx) return
  const hero = canvas.parentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const dots = [], pulses = []
  let width, height, speed, frame, visible = false, time = 0, last = 0
  let pointer = null, lastPulse = -1, dark

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    let seed = 73
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
    speed = Math.max(135, width * 0.24)
    const spacing = width < 600 ? 13 : 15
    dots.length = pulses.length = 0
    for (let j = 0; j < height + spacing; j += spacing) {
      for (let i = 0; i < width + spacing; i += spacing) {
        const x = i + (random() - 0.5) * spacing
        const y = j + (random() - 0.5) * spacing
        const edge = Math.max(0, Math.min(1, y / 38, (height - y) / 38, x / 40, (width - x) / 40))
        const mask = Math.min(1, Math.max(0, (x / width - 0.43) * 4.2))
        dots.push({x, y, size: 0.7 + random() * 0.85, brightness: 0.07 + random() * 0.24,
          fade: edge * (width < 700 ? 0.24 : 0.10 + 0.90 * mask)})
      }
    }
    pointer = null
    lastPulse = -1
    update()
  }

  function draw() {
    ctx.clearRect(0, 0, width, height)
    const origin = width < 700 ? 0 : width * 0.28
    const period = Math.max(134, width * 0.205)
    const travel = reduced.matches ? width * 0.86 : time * speed
    ctx.fillStyle = dark ? '#e5fff3' : '#144a46'
    for (const dot of dots) {
      let x = dot.x, y = dot.y
      const dx = x - origin, dy = y - height * 0.5
      const distance = Math.sqrt(dx * dx + dy * dy) || 1
      const phase = (distance - travel) / period
      const offset = (phase - Math.round(phase)) * period
      const envelope = Math.max(0, Math.min(1, (travel - distance + 45) / 90))
      const band = Math.exp(-offset * offset / 1150) * envelope
      const drift = -offset * band * 0.92
      x += dx / distance * drift
      y += dy / distance * drift
      let light = band * band
      for (const pulse of pulses) {
        const px = dot.x - pulse.x, py = dot.y - pulse.y
        const r = Math.sqrt(px * px + py * py) || 1
        const delta = r - (time - pulse.start) * 250
        if (Math.abs(delta) > 85) continue
        const wave = Math.exp(-delta * delta / 1300) * Math.max(0, 1 - r / 460)
        x += px / r * (9 - delta) * wave
        y += py / r * (9 - delta) * wave
        light += wave
      }
      ctx.globalAlpha = Math.min(1, (dot.brightness + light * 0.86) * dot.fade)
      ctx.beginPath()
      ctx.arc(x, y, dot.size + Math.min(1, light) * 0.66, 0, 2 * Math.PI)
      ctx.fill()
    }
  }

  function tick(now) {
    frame = 0
    if (now - last >= 1000 / 36) {
      time += Math.min(0.05, (now - last) / 1000)
      last = now
      while (pulses.length && time - pulses[0].start > 2.2) pulses.shift()
      if (pointer && time - lastPulse > 0.36) {
        pulses.push({...pointer, start: time})
        lastPulse = time
      }
      draw()
    }
    frame = requestAnimationFrame(tick)
  }

  function update() {
    dark = document.documentElement.dataset.theme === 'dark'
    cancelAnimationFrame(frame)
    if (reduced.matches) pulses.length = 0
    draw()
    if (visible && !document.hidden && !reduced.matches) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reduced.matches) return
    const rect = canvas.getBoundingClientRect()
    pointer = {x: event.clientX - rect.left, y: event.clientY - rect.top}
  })
  hero.addEventListener('pointerleave', () => { pointer = null })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) pointer = null
    update()
  }).observe(hero)
  new ResizeObserver(resize).observe(hero)
  new MutationObserver(update).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']})
  reduced.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  resize()
})
