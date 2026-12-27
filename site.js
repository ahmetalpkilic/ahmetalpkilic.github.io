const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
let preference
try { preference = localStorage.getItem('theme') } catch {}
function applyTheme() {
  const dark = preference ? preference === 'dark' : systemTheme.matches
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  const button = document.querySelector('#theme')
  if (button) {
    button.querySelector('span').textContent = dark ? 'Light' : 'Dark'
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode')
  }
}
applyTheme()
systemTheme.addEventListener('change', applyTheme)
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
  const links = [...document.querySelectorAll('.portfolio nav a[href^="#"]')]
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
