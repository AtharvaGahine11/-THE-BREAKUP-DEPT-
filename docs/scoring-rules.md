# Deterministic Scoring, Classification & Badge Specification

## 1. Department Score Normalization (`scoring.service.js`)
Questions belong to one of five departments: `communication`, `loyalty`, `effort`, `drama`, and `commitment`.
Each answer option has server-side integer weights `[-3, +3]` for each department.

For each department `d`:
- Iterate over all questions in `d` where the submitted answer `selectedKey` is `A`, `B`, `C`, or `D` (skipping `SKIP`).
- Accumulate:
  - `raw += chosenWeight`
  - `maxRaw += max(option.weights[d] for option in q.options)`
  - `minRaw += min(option.weights[d] for option in q.options)`
- Normalization:
  - If `answeredCount === 0` or `maxRaw === minRaw`: score defaults to `50` and `flags.noVariance[d] = true`.
  - Otherwise:
    `score[d] = clamp(round(100 * (raw - minRaw) / (maxRaw - minRaw)), 0, 100)`

## 2. Weighted Overall Score (`constants.js`)
- `communication`: `0.20`
- `loyalty`: `0.20`
- `effort`: `0.20`
- `drama`: `0.15`
- `commitment`: `0.25`

`overall = clamp(round(0.20*comm + 0.20*loy + 0.20*eff + 0.15*drama + 0.25*commit), 0, 100)`

## 3. Classification Rule Matrix (`classifications.seed.js`, v1)
Rules evaluate top-to-bottom; the first matching rule wins. Every active matrix must end with an unconditional catch-all rule (`conditions: []`):
1. `MODEL_EMPLOYEE` (**Model Employee**): `overall >= 80`
2. `EMOTIONAL_GHOST` (**Emotional Ghost**): `communication <= 35` AND `effort <= 35`
3. `CERTIFIED_CHAOS_MANAGER` (**Certified Chaos Manager**): `drama <= 30`
4. `PROFESSIONAL_OVERTHINKER` (**Professional Overthinker**): `drama <= 45`
5. `COMMITMENT_INTERN` (**Commitment Intern**): `commitment <= 60` AND `overall >= 55`
6. `CONFUSED_EMPLOYEE` (**Confused Employee**): Catch-all (`conditions: []`)

Historical reports retain `classification.rangeVersion` permanently even after admins publish a new matrix version (`rulesVersion + 1`).

## 4. Verdict Bands (`verdict.service.js`)
- `0 – 39`: `TERMINATION_RECOMMENDED` — `"Termination recommended. Please return your stapler."`
- `40 – 59`: `PROBATION` — `"Probation extended. Two mandatory empathy workshops have been scheduled."`
- `60 – 79`: `PERFORMANCE_REVIEW` — `"Performance review pending. Strong potential noted."`
- `80 – 100`: `PROMOTED` — `"Promoted. HR is cautiously impressed."`

## 5. Deterministic Commentary (`comments.service.js`)
Uses an unsigned 32-bit **FNV-1a** hash of `interviewId` to index deterministically into department- and band-specific (`low <= 39`, `mid <= 69`, `high >= 70`) template arrays, appending the highest-magnitude contributing answer label (`reasons[dept][0]`).

## 6. Achievement Rules (`achievement.service.js`)
Evaluated automatically on authenticated interview submission:
- `FIRST_EXIT` (**First Exit Filed**): `totalReports >= 1`
- `FULL_AUDIT` (**Deep Audit Survivor**): `mode === 'full'`
- `MODEL_CITIZEN` (**Model HR Citizen**): `scores.overall >= 80`
- `DRAMA_FREE` (**Zero Turbulence**): `scores.drama >= 85`
- `OPEN_BOOK` (**Transparency Waiver**): `skippedCount === 0`
- `REPEAT_APPLICANT` (**Frequent Flyer at HR**): `totalReports >= 3`
