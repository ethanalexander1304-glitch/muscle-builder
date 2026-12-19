import './style.css'
import { REGIONS } from './data/regions.js'
import { SAMPLE_SPLIT } from './data/SampleSplit.js'
import { calculateVolume } from './logic/calculator.js'
import { parseWorkoutCsv } from './logic/importer.js'
import { auditSplit } from './logic/audit.js'
import { createViewer, ZONES } from './logic/viewer.js'

const legend = ZONES.map(
  (z) => `<span class="swatch" style="background:${z.color}"></span>${z.label}`
).join(' ')

document.querySelector('#app').innerHTML = `
  <h1>Muscle Builder</h1>
    <label>Import workout CSV: <input type="file" id="csv" accept=".csv" /></label>
  <button id="reset">Reset to sample</button>
  <p id="notice"></p>
  <div class="layout">
    <div>
      <div id="viewer"></div>
      <p class="legend">${legend}</p>
      <p class="hint">Drag to rotate, scroll to zoom.</p>
    </div>
    <div class="side">
      <div id="audit"></div>
      <div id="results"></div>
    </div>
  </div>
`

const viewer = createViewer(document.querySelector('#viewer'))

function renderAudit(findings) {
  const el = document.querySelector('#audit')
  if (findings.length === 0) {
    el.innerHTML = '<h2>Audit</h2><p>No issues found.</p>'
    return
  }
  const items = findings
    .map(
      (f) => `
      <li class="finding ${f.severity}" data-region="${f.regionId}">
        <strong>${f.type}: ${f.region}</strong><br>${f.message}
      </li>`
    )
    .join('')
  el.innerHTML = `<h2>Audit (${findings.length})</h2><ul class="findings">${items}</ul>`

  // Clicking a finding highlights its region on the 3D model.
  el.querySelectorAll('.finding').forEach((li) => {
    li.addEventListener('click', () => {
      el.querySelectorAll('.finding').forEach((x) => x.classList.remove('selected'))
      li.classList.add('selected')
      viewer.highlight(li.dataset.region)
    })
  })
}

function renderTable(volume, frequency) {
  const rows = REGIONS.map(
    (r) => `
      <tr>
        <td>${r.name}</td>
        <td>${volume[r.id].toFixed(1)}</td>
        <td>${frequency[r.id].toFixed(1)}x</td>
      </tr>`
  ).join('')

  document.querySelector('#results').innerHTML = `
    <h2>Volume by region</h2>
    <table>
      <tr><th>Region</th><th>Weekly volume</th><th>Days/week</th></tr>
      ${rows}
    </table>`
}

// One function that updates everything on the page from a split.
function showSplit(split, weeks) {
  const { volume, frequency, sessions } = calculateVolume(split, weeks)
  renderTable(volume, frequency)
  renderAudit(auditSplit(volume, frequency, sessions))
  viewer.update(volume)
  viewer.highlight(null)
}

const STORAGE_KEY = 'muscle-builder-data'

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (err) {
    console.warn('Could not save:', err)
  }
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const saved = loadData()
if (saved) {
  showSplit(saved.split, saved.weeks)
  document.querySelector('#notice').textContent = saved.notice + ' (restored from your last visit)'
} else {
  showSplit(SAMPLE_SPLIT, 1)
}

document.querySelector('#reset').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY)
  showSplit(SAMPLE_SPLIT, 1)
  document.querySelector('#notice').textContent = ''
})

document.querySelector('#csv').addEventListener('change', async (event) => {
  const file = event.target.files[0]
  if (!file) return
  const notice = document.querySelector('#notice')

  try {
    const text = await file.text()
    const { split, weeks, unmatched } = parseWorkoutCsv(text)
    showSplit(split, weeks)

    const names = Object.keys(unmatched)
    notice.textContent =
      `Imported ${split.length} workouts over ~${weeks} weeks. ` +
      (names.length ? `Unrecognized exercises: ${names.join(', ')}` : 'All exercises recognized.')
          
      saveData({ split, weeks, notice: notice.textContent })
  } catch (err) {
    notice.textContent = 'Import failed: ' + err.message
  }
})