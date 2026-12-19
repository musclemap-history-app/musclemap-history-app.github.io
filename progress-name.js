// Presentation only for the existing cached release. Watch app transitions,
// never form input or dashboard data.
(() => {
  const name = 'MuscleMapProgress'
  const root = document.getElementById('root')
  const title = document.querySelector('title')
  function updateTitle() {
    if (document.title.endsWith('MuscleMap History'))
      document.title = document.title.replace(/MuscleMap History$/, name)
  }
  const entranceObserver = new MutationObserver(updateBrand)
  function updateBrand() {
    entranceObserver.disconnect()
    const entrance = root.querySelector(':scope > .entrance')
    if (entrance) entranceObserver.observe(entrance, { childList: true })
    const heading = root.querySelector(':scope > .entrance > form > h1')
    if (heading && heading.textContent !== name) heading.textContent = name
    const loading = root.querySelector(':scope > .entrance')?.firstChild
    if (loading?.nodeValue === 'Opening History…') loading.nodeValue = 'Opening ' + name + '…'
    for (const button of root.querySelectorAll(':scope > .sidebar > .brand, :scope > .mobilebar > .brand')) {
      const label = button.lastChild
      if (label?.nodeValue === 'MuscleMap') label.nodeValue = name
    }
  }
  new MutationObserver(updateTitle).observe(title, { childList: true })
  new MutationObserver(updateBrand).observe(root, { childList: true })
  updateTitle()
  updateBrand()
})()
