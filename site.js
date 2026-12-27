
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

// Clip a magnified copy of the hovered content. The original stays interactive.
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('#zoom')
  if (!toggle) return
  const desktop = matchMedia('(min-width:851px) and (any-hover:hover) and (any-pointer:fine)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let enabled = !reduce.matches
  try { enabled = (localStorage.getItem('lens') ?? String(enabled)) === 'true' } catch {}
  const lens = document.createElement('div')
  lens.className = 'lens'
  lens.inert = true
  lens.setAttribute('aria-hidden','true')
  let source, copy, frame, x, y
  function hide() {
    cancelAnimationFrame(frame)
    frame = 0
    source = null
    lens.remove()
  }
  function update() {
    toggle.hidden = !desktop.matches
    toggle.setAttribute('aria-pressed', String(enabled))
    hide()
  }
  toggle.onclick = () => {
    enabled = !enabled
    try { localStorage.setItem('lens', String(enabled)) } catch {}
    update()
  }
  desktop.addEventListener('change', update)
  update()
  function draw() {
    frame = 0
    const rect = source.getBoundingClientRect()
    const scale = source.matches('header') ? 1.55 : 1.3
    const radius = lens.offsetWidth / 2
    copy.style.width = rect.width + 'px'
    copy.style.transform = 'translate(' + (radius-(x-rect.left)*scale) + 'px,' + (radius-(y-rect.top)*scale) + 'px) scale(' + scale + ')'
    lens.style.transform = 'translate(' + (x-radius) + 'px,' + (y-radius) + 'px)'
  }
  document.addEventListener('pointermove', event => {
    if (!desktop.matches || !enabled || event.pointerType !== 'mouse' || event.buttons) return hide()
    const next = event.target.closest('header, #experience article, #education article, #publications article, #results article')
    if (!next || event.target.closest('a,button,input,select')) return hide()
    if (source !== next) {
      source = next
      copy = document.createElement('div')
      const replica = source.cloneNode(true)
      const style = getComputedStyle(source)
      for (const prop of ['padding','borderTop','gridTemplateColumns','gap']) {
        replica.style[prop] = style[prop]
      }
      replica.style.margin = '0'
      copy.append(replica)
      copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
      copy.querySelectorAll('a').forEach(el => el.removeAttribute('href'))
      lens.replaceChildren(copy)
      document.body.append(lens)
    }
    x = event.clientX
    y = event.clientY
    if (!frame) frame = requestAnimationFrame(draw)
  })
  for (const name of ['scroll','resize','blur','pointerdown','keydown']) window.addEventListener(name, hide)
  document.documentElement.addEventListener('pointerleave', hide)
})
