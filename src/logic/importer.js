import Papa from 'papaparse'
import { EXERCISES } from '../data/exercises.js'

// "Bench Press (Barbell)" -> "benchpressbarbell"
// Lowercase and drop everything except letters/numbers so small
// differences in spacing or punctuation don't break matching.
function normalize(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '')
}

// Lookup table built once: normalized name -> exercise id.
const LOOKUP = {}
for (const ex of EXERCISES) {
  LOOKUP[normalize(ex.name)] = ex.id
  for (const alias of ex.aliases ?? []) LOOKUP[normalize(alias)] = ex.id
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export function parseWorkoutCsv(text) {
  const { data, meta } = Papa.parse(text, { header: true, skipEmptyLines: true })
  const fields = meta.fields

  // Hevy and Strong name their columns differently, so look for either.
  const colExercise = fields.find((f) => ['exercise_title', 'Exercise Name'].includes(f))
  const colDate = fields.find((f) => ['start_time', 'Date'].includes(f))
  const colTitle = fields.find((f) => ['title', 'Workout Name'].includes(f))
  const colSetType = fields.find((f) => f === 'set_type')

  if (!colExercise || !colDate) {
    throw new Error('Could not find exercise/date columns. Found: ' + fields.join(', '))
  }

  const workouts = new Map() // one entry per workout
  const unmatched = {} // exercise names we could not match -> set count
  let earliest = Infinity
  let latest = -Infinity

  for (const row of data) {
    if (colSetType && row[colSetType] === 'warmup') continue // skip warm-ups

    const time = new Date(row[colDate]).getTime()
    if (!Number.isNaN(time)) {
      earliest = Math.min(earliest, time)
      latest = Math.max(latest, time)
    }

    const exerciseName = row[colExercise]
    const exerciseId = LOOKUP[normalize(exerciseName)]
    if (!exerciseId) {
      unmatched[exerciseName] = (unmatched[exerciseName] ?? 0) + 1
      continue
    }

    // Rows sharing a start time + title belong to the same workout.
    const key = row[colDate] + '|' + (colTitle ? row[colTitle] : '')
    if (!workouts.has(key)) {
      workouts.set(key, { name: colTitle ? row[colTitle] : 'Workout', counts: {} })
    }
    const w = workouts.get(key)
    w.counts[exerciseId] = (w.counts[exerciseId] ?? 0) + 1 // one row = one set
  }

  // Convert into the same shape calculateVolume already understands.
  const split = [...workouts.values()].map((w) => ({
    name: w.name,
    exercises: Object.entries(w.counts).map(([exerciseId, sets]) => ({ exerciseId, sets })),
  }))

  const weeks = Math.max(1, Math.round((latest - earliest) / WEEK_MS))
  return { split, weeks, unmatched }
}