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
