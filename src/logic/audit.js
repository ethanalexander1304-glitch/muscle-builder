import { REGIONS } from '../data/regions.js'

// Sources: Schoenfeld 2017 meta-analysis (10+ sets/week), Nippard's junk
// volume article (~6 sets/session), Remmert/Pelland 2026 (~11 fractional
// sets/session). Whole-muscle research, applied here per sub-region.
export const THRESHOLDS = {
  minWeeklySets: 10,
  lowWeeklySets: 4, // under this, gains are well below what 5-9 sets give
  maxWeeklySets: 20,
  softSessionSets: 6, // diminishing returns begin
  hardSessionSets: 11, // returns fall off and get uncertain
}

const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 }

export function auditSplit(volume, frequency, sessions) {
  const T = THRESHOLDS
  const findings = []

  for (const region of REGIONS) {
    const v = volume[region.id]

    if (v === 0) {
      findings.push({
        severity: 'high', type: 'Blind spot', region: region.name, regionId: region.id,
        message: 'No work counted for this region.',
      })
      continue
    }

    if (v < T.lowWeeklySets) {
      findings.push({
        severity: 'medium', type: 'Low volume', region: region.name, regionId: region.id,
        message: `${v.toFixed(1)} sets/week. Well under the ${T.minWeeklySets}+ that studies tend to favor.`,
      })
    } else if (v < T.minWeeklySets) {
      findings.push({
        severity: 'low', type: 'Below sweet spot', region: region.name, regionId: region.id,
        message: `${v.toFixed(1)} sets/week. Productive, but ${T.minWeeklySets}-${T.maxWeeklySets} tends to do better.`,
      })
    }

    if (v > T.maxWeeklySets) {
      findings.push({
        severity: 'low', type: 'Above sweet spot', region: region.name, regionId: region.id,
        message: `${v.toFixed(1)} sets/week. Not a ceiling, but returns diminish and recovery costs rise.`,
      })
    }
  }

  // Per-session check. Keep the worst session per region + workout name.
  const regionNames = new Map(REGIONS.map((r) => [r.id, r.name]))
  const worst = new Map()
  for (const session of sessions) {
    for (const [regionId, v] of Object.entries(session.volume)) {
      if (v <= T.softSessionSets) continue
      const key = regionId + '|' + session.name
      if (!worst.has(key) || v > worst.get(key).v) {
        worst.set(key, { regionId, name: session.name, v })
      }
    }
  }
  for (const o of worst.values()) {
    const hard = o.v > T.hardSessionSets
    findings.push({
      severity: hard ? 'medium' : 'low',
      type: hard ? 'Session overload' : 'Session volume',
      region: regionNames.get(o.regionId),
      regionId: o.regionId,
      message: hard
        ? `${o.v.toFixed(1)} effective sets in one "${o.name}" workout, past the point where returns fall off. Moving some to another day keeps sessions lower.`
        : `${o.v.toFixed(1)} effective sets in one "${o.name}" workout. Returns start diminishing around ${T.softSessionSets}.`,
    })
  }

  findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
  return findings
}