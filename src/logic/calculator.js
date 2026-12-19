import { REGIONS } from '../data/regions.js'
import { EXERCISES } from '../data/exercises.js'

// Takes a split (list of days) and returns weekly volume, frequency,
// and a per-workout breakdown ("sessions").
// Research-style fractional counting: direct = 1 set, helper = 0.5, minor = 0.
function snap(weight) {
  if (weight >= 0.75) return 1
  if (weight >= 0.4) return 0.5
  return 0
}
export function calculateVolume(split, weeks = 1) {
  const volume = {}
  const frequency = {}
  const sessions = []

  for (const region of REGIONS) {
    volume[region.id] = 0
    frequency[region.id] = 0
  }

  for (const day of split) {
    const hitToday = new Set()
    const dayVolume = {} // volume for just this one workout

    for (const entry of day.exercises) {
      const exercise = EXERCISES.find((e) => e.id === entry.exerciseId)
      if (!exercise) {
        console.warn('Unknown exercise:', entry.exerciseId)
        continue
      }

    for (const [regionId, weight] of Object.entries(exercise.regions)) {
        if (!(regionId in volume)) {
          console.warn('Unknown region:', regionId)
          continue
        }
        const w = snap(weight)
        if (w === 0) continue
        const amount = entry.sets * w
        volume[regionId] += amount
        dayVolume[regionId] = (dayVolume[regionId] ?? 0) + amount
        if (w >= 0.5) hitToday.add(regionId)
      }
    }

    for (const regionId of hitToday) frequency[regionId] += 1
    sessions.push({ name: day.name, volume: dayVolume })
  }

  // Weekly averages. Sessions stay as-is, since one workout is one workout.
  for (const id in volume) {
    volume[id] /= weeks
    frequency[id] /= weeks
  }

  return { volume, frequency, sessions }
}