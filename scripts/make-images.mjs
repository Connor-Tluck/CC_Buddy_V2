// Draws the README's animated cards (images/*.svg) from the mod's own art.
// Run after changing an animal: node scripts/make-images.mjs (Node 22.18+).

import { mkdirSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// The mod's files import each other without an extension; Node needs one.
registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.\/(animals|life)$/.test(specifier) ? `${specifier}.ts` : specifier, context),
})

const { ANIMALS, ART_ROWS, ART_WIDTH, STARS, STAT_NAMES, frameRows, stepAt, ticksOf } = await import('../bdy/hooks/animals.ts')
const { HEART, TICK_MS, danceOf, heartRows, petStep, withNotes } = await import('../bdy/hooks/life.ts')

const CW = 8.4 // one terminal cell
const CH = 17
const COLUMNS = 38
const ROWS = 22
const CARD = { left: 2, top: 2, width: 34, rows: 18 }
const HEART_ROWS = 5
const INK = '#eef0fb'

const escape = text =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const num = value => String(Math.round(value * 10) / 10)

// Every character gets its own x, so columns line up in whatever font is there.
const text = (column, row, words, attributes = '') => {
  const cells = [...words].map((char, i) => [char, column + i]).filter(([char]) => char !== ' ')
  if (cells.length === 0) return ''
  const xs = cells.map(([, x]) => num((x + 0.5) * CW)).join(' ')

  return `<text x="${xs}" y="${num((row + 0.75) * CH)}" ${attributes}>${escape(cells.map(([c]) => c).join(''))}</text>`
}

/** The loop a card plays: idle, each little move, a cuddle, then its dance. */
const timeline = animal => {
  const ticks = []
  const { open, blink, happy } = animal.eyes
  const add = (pose, eyes, age = null, end = null) =>
    ticks.push({ rows: frameRows(animal, pose, pose.eyes ?? eyes, pose.mouth), age, end })
  const rest = () => {
    for (let i = 0; i < 6; i += 1) add({ art: animal.idle }, i === 3 ? blink : open)
  }

  rest()
  for (const move of animal.moves) {
    for (let i = 0; i < ticksOf(move); i += 1) add(stepAt(move, i), open)
    rest()
  }

  const { intro, loop, outro } = animal.cuddle
  const end = ticksOf(intro) + 2 * ticksOf(loop)
  for (let age = 0; age < end + ticksOf(outro); age += 1) {
    add(petStep(animal.cuddle, age, end), happy, age, end)
  }
  rest()

  const dance = danceOf(animal)
  for (let i = 0; i < ticksOf(dance); i += 1) {
    add(stepAt(dance, i), happy)
    withNotes(ticks.at(-1).rows, i)
  }

  return ticks
}

const card = animal => {
  const ticks = timeline(animal)
  const styles = []
  const layers = new Map() // drawing -> the ticks it is on screen
  const artLeft = CARD.left + (CARD.width - ART_WIDTH) / 2
  const artTop = CARD.top + 8 - ART_ROWS
  const show = (drawing, tick) => {
    if (drawing) layers.set(drawing, [...(layers.get(drawing) ?? []), tick])
  }

  // Hearts pass behind the frame, the stars and the season, as in the app.
  const isTaken = (column, row) =>
    row === CARD.top ||
    (row === CARD.top + 1 &&
      (column < CARD.left + 2 + STARS[animal.rarity] ||
        column >= CARD.left + CARD.width - 2 - animal.season.length))

  ticks.forEach(({ rows, age, end }, tick) => {
    show(
      rows
        .map((row, i) => text(artLeft, artTop + i, row))
        .join(''),
      tick,
    )
    if (age === null) return
    const top = CARD.top + 2 - HEART_ROWS + 1
    show(
      heartRows({ tick: 100 + age, since: 100, petEnd: 100 + end }, animal, HEART_ROWS, ART_WIDTH)
        .flatMap((row, y) =>
          row.map((bit, x) => {
            if (!bit || isTaken(artLeft + x, top + y)) return ''
            return text(artLeft + x, top + y, bit.char, `fill="${bit.isHeart ? HEART : INK}"`)
          }),
        )
        .join(''),
      tick,
    )
  })

  const percent = tick => `${Math.round((tick / ticks.length) * 1e4) / 100}%`
  const moving = [...layers].map(([drawing, shown], i) => {
    const on = new Set(shown)
    const stops = []
    for (let tick = 0; tick < ticks.length; tick += 1) {
      if (tick === 0 || on.has(tick) !== on.has(tick - 1)) {
        stops.push(`${percent(tick)}{opacity:${on.has(tick) ? 1 : 0}}`)
      }
    }
    stops.push(`100%{opacity:${on.has(ticks.length - 1) ? 1 : 0}}`)
    styles.push(`@keyframes f${i}{${stops.join('')}}.f${i}{animation-name:f${i}}`)

    // Without animation only the first, resting frame shows.
    return `<g class="m f${i}" opacity="${on.has(0) ? 1 : 0}">${drawing}</g>`
  })

  const x = CARD.left + 2
  const inside = CARD.width - 4
  const line = row => CARD.top + 1 + row
  const stats = STAT_NAMES.map((name, i) => {
    const value = animal.stats[i]
    const bar = 15
    const filled = Math.round((value / 100) * bar)
    const rect = (from, width, fill) =>
      width === 0
        ? ''
        : `<rect x="${num((x + 10 + from) * CW)}" y="${num((line(11 + i) + 0.12) * CH)}" width="${num(width * CW)}" height="${num(CH * 0.76)}" fill="${fill}"/>`

    return (
      text(x, line(11 + i), name) +
      rect(0, filled, animal.color) +
      rect(filled, bar - filled, '#343c68') +
      text(x + inside - String(value).length, line(11 + i), String(value))
    )
  }).join('')

  const color = `fill="${animal.color}"`
  const width = COLUMNS * CW
  const height = ROWS * CH

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(width)} ${num(height)}" role="img" aria-label="${escape(`${animal.name}, a ${animal.rarity} ${animal.species}`)}">
<style>text{font:14px ui-monospace,SFMono-Regular,Menlo,Consolas,'DejaVu Sans Mono',monospace;text-anchor:middle;white-space:pre}.b{font-weight:700}.q{font-size:11px;font-style:italic}.m{animation-duration:${ticks.length * TICK_MS}ms;animation-iteration-count:infinite;animation-timing-function:step-end}${styles.join('')}@media(prefers-reduced-motion:reduce){.m{animation:none}}</style>
<rect width="100%" height="100%" rx="12" fill="#1c2248"/>
<g fill="${INK}">
<rect x="${num((CARD.left + 0.5) * CW)}" y="${num((CARD.top + 0.5) * CH)}" width="${num((CARD.width - 1) * CW)}" height="${num((CARD.rows - 1) * CH)}" rx="7" fill="none" stroke="${animal.color}" stroke-width="1.5"/>
${text(x, line(0), '★'.repeat(STARS[animal.rarity]), color)}${text(x + inside - animal.season.length, line(0), animal.season)}
${moving.join('\n')}
${text(x, line(8), animal.name, 'class="b"')}${text(x, line(9), `${animal.rarity} ${animal.species}`, color)}
${stats}
<text class="q" x="${num(width / 2)}" y="${num((CARD.top + CARD.rows + 0.85) * CH)}" fill="${INK}">${escape(animal.quote)}</text>
</g>
</svg>
`
}

const folder = new URL('../images/', import.meta.url)
mkdirSync(folder, { recursive: true })
for (const animal of ANIMALS) {
  writeFileSync(new URL(`${animal.id}.svg`, folder), card(animal))
  console.log(`images/${animal.id}.svg`)
}
