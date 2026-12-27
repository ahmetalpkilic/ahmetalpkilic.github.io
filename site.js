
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

// Apply radial barrel distortion only to the background lattice.
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.querySelector('header .grid')
  if (!canvas) return
  const hero = canvas.parentElement
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let width, height, spacing, radius, color, fade
  let x = 0, y = 0, targetX = 0, targetY = 0, strength = 0, target = 0, frame = 0

  function draw() {
    ctx.clearRect(0, 0, width, height)
    ctx.strokeStyle = color
    ctx.beginPath()
    // Extend the source grid beyond the edges to avoid clipping curved lines.
    const pad = spacing * 2
    function line(vertical, offset) {
      const length = vertical ? height : width
      for (let t = -pad; t <= length + pad; t += 4) {
        const u = vertical ? offset : t
        const v = vertical ? t : offset
        const dx = u - x, dy = v - y
        const f = Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius))
        const warp = strength * 0.82 * f * f * f
        const a = u + dx * warp, b = v + dy * warp
        if (t === -pad) ctx.moveTo(a, b)
        else ctx.lineTo(a, b)
      }
    }
    for (let i = -pad; i <= width + pad; i += spacing) line(true, i + 0.5)
    for (let i = -pad; i <= height + pad; i += spacing) line(false, i + 0.5)
    ctx.stroke()
    ctx.globalCompositeOperation = 'destination-in'
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'source-over'
  }

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    spacing = width < 600 ? 28 : 38
    radius = Math.min(215, width * 0.4)
    color = getComputedStyle(hero).getPropertyValue('--rule').trim()
    fade = ctx.createLinearGradient(0, 0, width, 0)
    fade.addColorStop(0, '#0001')
    fade.addColorStop(0.45, '#0003')
    fade.addColorStop(1, '#000c')
    draw()
  }

  function animate() {
    frame = 0
    x += (targetX - x) * 0.32
    y += (targetY - y) * 0.32
    strength += (target - strength) * 0.18
    if (Math.abs(strength - target) < 0.002) strength = target
    draw()
    if (strength !== target || (target && Math.hypot(targetX - x, targetY - y) > 0.1)) schedule()
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(animate)
  }
  function reset() {
    target = 0
    schedule()
  }
  hero.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType === 'touch') return
    const rect = canvas.getBoundingClientRect()
    targetX = event.clientX - rect.left
    targetY = event.clientY - rect.top
    if (!strength) { x = targetX; y = targetY }
    target = 1
    schedule()
  })
  hero.addEventListener('pointerleave', reset)
  window.addEventListener('blur', reset)
  reduced.addEventListener('change', reset)
  new ResizeObserver(resize).observe(hero)
  new MutationObserver(resize).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']})
  resize()
})
