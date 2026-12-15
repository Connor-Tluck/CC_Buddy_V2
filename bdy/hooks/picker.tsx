// The selection screen: a row of cards with snow falling behind them.
// Everything is painted into a grid of cells first, so the snow can pass
// behind the cards, then each row is sent as a few coloured runs.

import type { ClientModule } from 'claude-code'

import type { Animal } from './animals'
import { ANIMALS, ART_WIDTH, STARS, STAT_NAMES, findAnimal, frameRows } from './animals'
import type { Life } from './life'
import { HEART, TICK_MS, drawing, heartRows, isAtRest, newLife, noise, pet, step } from './life'

type Props = { active: string | null }
type State = { life: Life; tick: number; selected: number }
type Style = {
  color?: string
  dimColor?: boolean
  bold?: boolean
  italic?: boolean
}
type Cell = { char: string; style: Style }
type Place = { index: number; left: number; top: number; width: number }

const CARD_WIDTH = 34
const CARD_ROWS = 18
const OFF_WIDTH = 14
const GAP = 2
const HEART_ROWS = 5
const OFF = ANIMALS.length // the last card turns the buddy off
const PLAIN: Style = {}
const DIM: Style = { dimColor: true }

const widthOf = (index: number): number => (index === OFF ? OFF_WIDTH : CARD_WIDTH)

/** Where each card that fits stands, the selected one always among them. */
export const layout = (selected: number, columns: number, rows: number): Place[] => {
  let low = selected
  let high = selected
  let used = widthOf(selected)
  const room = columns - 8 // a margin for the arrows

  for (;;) {
    const right = high < OFF ? widthOf(high + 1) + GAP : Infinity
    const left = low > 0 ? widthOf(low - 1) + GAP : Infinity
    // Grow towards the shorter side, so the picked card stays near the middle.
    const isRight = used + right <= room && (high - selected <= selected - low || used + left > room)
    if (isRight) {
      high += 1
      used += right
    } else if (used + left <= room) {
      low -= 1
      used += left
    } else {
      break
    }
  }

  const top = Math.max(1, Math.floor((rows - CARD_ROWS - 3) / 2))
  let left = Math.max(0, Math.floor((columns - used) / 2))

  return Array.from({ length: high - low + 1 }, (_, offset) => {
    const index = low + offset
    const place = {
      index,
      left,
      top: index === selected ? top - 1 : top, // the picked card is lifted
      width: widthOf(index),
    }
    left += place.width + GAP

    return place
  })
}

const Picker: ClientModule<Props, State> = (props, surface) => {
  const { Box, Text } = surface.elements

  let state = surface.state
  if (!state) {
    const active = findAnimal(props.active)
    const first: State = {
      life: newLife(),
      tick: 0,
      selected: active ? ANIMALS.indexOf(active) : 0,
    }
    state = first
    surface.setState(first)

    const select = (index: number): void => {
      const now = surface.state ?? first
      const selected = Math.max(0, Math.min(OFF, index))
      if (selected === now.selected) return
      surface.setState({ ...now, selected, life: newLife() })
    }
    const choose = (): void => {
      const { selected } = surface.state ?? first
      surface.post({ pick: ANIMALS[selected]?.id ?? null })
    }
    const stroke = (): void => {
      const now = surface.state ?? first
      const animal = ANIMALS[now.selected]
      if (!animal) return
      pet(now.life, animal)
      surface.setState({ ...now })
    }

    surface.every(TICK_MS, () => {
      const now = surface.state ?? first
      const animal = ANIMALS[now.selected]
      if (surface.isMotionReduced && isAtRest(now.life)) return
      if (animal) step(now.life, animal)
      surface.setState({ ...now, tick: now.tick + 1 })
    })

    surface.onKey(event => {
      const { selected } = surface.state ?? first
      if (event.key === 'left' || event.key === 'h') select(selected - 1)
      else if (event.key === 'right' || event.key === 'l') select(selected + 1)
      else if (event.key === 'home') select(0)
      else if (event.key === 'end') select(OFF)
      else if (event.key === 'return') choose()
      else if (event.key === ' ' || event.key === 'space' || event.key === 'p') stroke()
    })

    surface.onPointer(event => {
      if (event.type !== 'down') return
      const { selected } = surface.state ?? first
      const places = layout(selected, surface.columns, surface.rows)
      const hit = places.find(
        one => event.x >= one.left && event.x < one.left + one.width && event.y >= one.top,
      )
      if (!hit) return
      const isOnCard = event.y < hit.top + CARD_ROWS
      if (hit.index !== selected) {
        if (isOnCard) select(hit.index)
      } else if (!isOnCard || selected === OFF) {
        // The label under the picked card chooses it, as Enter does.
        if (isOnCard || event.y <= hit.top + CARD_ROWS + 1) choose()
      } else {
        stroke()
      }
    })
  }

  const columns = surface.columns
  const rows = surface.rows
  if (columns < CARD_WIDTH + 2 || rows < CARD_ROWS + 1) {
    return <Text>This window is too small for the buddy cards. Try /bdy cat.</Text>
  }

  const { life, tick, selected } = state
  const grid: (Cell | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: columns }, () => null),
  )
  const put = (x: number, y: number, text: string, style: Style = PLAIN): void => {
    ;[...text].forEach((char, offset) => {
      const row = grid[y]
      if (row && x + offset >= 0 && x + offset < columns) row[x + offset] = { char, style }
    })
  }
  const centre = (middle: number, y: number, text: string, style?: Style): void =>
    put(Math.round(middle - text.length / 2), y, text, style)

  drawSnow()
  const places = layout(selected, columns, rows)
  for (const place of places) drawCard(place)
  drawEdges()

  return (
    <Box flexDirection="column" width={columns} height={rows}>
      {grid.map(row => (
        <Text wrap="truncate-end">{runs(row)}</Text>
      ))}
    </Box>
  )

  function drawSnow(): void {
    const count = Math.min(240, Math.floor((columns * rows) / 45))

    for (let flake = 0; flake < count; flake += 1) {
      const size = noise(flake, 3)
      const speed = 0.12 + size * 0.3 // big flakes are near, and fall faster
      const fallen = noise(flake, 2) * rows + tick * speed
      const sway = Math.sin(tick * 0.07 + flake) * 1.6
      const x = Math.floor(noise(flake, 1) * columns + sway)
      const char = size > 0.72 ? '*' : size > 0.4 ? '·' : size > 0.2 ? "'" : '.'
      put(x, Math.floor(fallen) % rows, char, size > 0.72 ? PLAIN : DIM)
    }
  }

  function drawFrame(place: Place, style: Style): void {
    const inside = place.width - 2
    put(place.left, place.top, `╭${'─'.repeat(inside)}╮`, style)
    for (let row = 1; row < CARD_ROWS - 1; row += 1) {
      put(place.left, place.top + row, '│', style)
      put(place.left + 1, place.top + row, ' '.repeat(inside))
      put(place.left + place.width - 1, place.top + row, '│', style)
    }
    put(place.left, place.top + CARD_ROWS - 1, `╰${'─'.repeat(inside)}╯`, style)
  }

  function drawCard(place: Place): void {
    const isSelected = place.index === selected
    const animal = ANIMALS[place.index]
    const middle = place.left + place.width / 2
    const below = place.top + CARD_ROWS
    drawFrame(place, isSelected ? { color: animal?.color, bold: true } : DIM)

    if (!animal) {
      centre(middle, place.top + 8, 'no buddy', isSelected ? { bold: true } : PLAIN)
      centre(middle, place.top + 9, 'turn off', DIM)
      if (isSelected) centre(middle, below, 'enter to turn off', { bold: true })
      return
    }

    const x = place.left + 2
    const inside = place.width - 4
    const line = (row: number): number => place.top + 1 + row
    put(x, line(0), '★'.repeat(STARS[animal.rarity]), { color: animal.color })
    put(x + inside - animal.season.length, line(0), animal.season)

    const art = isSelected ? drawing(life, animal) : frameRows(animal, { art: animal.idle }, restingEye(animal, place.index))
    const artLeft = Math.round(middle - ART_WIDTH / 2)
    art.forEach((row, offset) => put(artLeft, line(1 + offset), row))

    put(x, line(8), animal.name, { bold: true })
    put(x, line(9), `${animal.rarity} ${animal.species}`, { color: animal.color })

    STAT_NAMES.forEach((name, index) => {
      const value = animal.stats[index] ?? 0
      const bar = 15
      const filled = Math.round((value / 100) * bar)
      put(x, line(11 + index), name)
      put(x + 10, line(11 + index), '█'.repeat(filled), { color: animal.color })
      put(x + 10 + filled, line(11 + index), '░'.repeat(bar - filled), DIM)
      put(x + inside - String(value).length, line(11 + index), String(value))
    })

    if (!isSelected) {
      if (props.active === animal.id) centre(middle, below, '✔ active', DIM)
      return
    }

    if (life.mode === 'pet') drawHearts(animal, artLeft, place.top)
    const label = props.active === animal.id ? '✔ active' : 'enter to choose'
    centre(middle, below, label, { bold: true })
    const words = life.mode === 'say' ? life.line : animal.quote
    const half = words.length / 2
    const held = Math.max(half + 1, Math.min(columns - half - 1, middle))
    centre(held, below + 2, words, { italic: true })
  }

  function drawHearts(animal: Animal, left: number, top: number): void {
    const bits = heartRows(life, animal, HEART_ROWS, ART_WIDTH)
    bits.forEach((row, offset) =>
      row.forEach((bit, column) => {
        // From just over its head, up and out of the card.
        const y = top + 2 - HEART_ROWS + 1 + offset
        // Behind the card's words and frame, in front of the snow over it.
        const isTaken = y >= top && (grid[y]?.[left + column]?.char ?? ' ') !== ' '
        if (bit && !isTaken) {
          put(left + column, y, bit.char, bit.isHeart ? { color: HEART } : PLAIN)
        }
      }),
    )
  }

  function drawEdges(): void {
    const middleRow = Math.floor((places[0]?.top ?? 0) + CARD_ROWS / 2)
    const last = places[places.length - 1]
    if (places[0] && places[0].index > 0) put(places[0].left - 3, middleRow, '‹', { bold: true })
    if (last && last.index < OFF) put(last.left + last.width + 2, middleRow, '›', { bold: true })
    centre(columns / 2, rows - 1, ' ←/→ look   space pet   enter choose   esc close ', DIM)
  }

  function restingEye(animal: Animal, index: number): string {
    return (tick + index * 7) % 23 < 2 ? animal.eyes.blink : animal.eyes.open
  }

  /** A row as runs of one style; blanks join the run before them. */
  function runs(row: readonly (Cell | null)[]) {
    const out: { text: string; style: Style }[] = []
    let length = row.length
    while (length > 0 && (row[length - 1]?.char ?? ' ') === ' ') length -= 1

    for (const cell of row.slice(0, length)) {
      const run = out[out.length - 1]
      const char = cell?.char ?? ' '
      const style = cell?.style ?? PLAIN
      if (run && (char === ' ' || isSame(run.style, style))) run.text += char
      else out.push({ text: char, style })
    }

    return out.length === 0 ? ' ' : out.map(run => <Text {...run.style}>{run.text}</Text>)
  }
}

const isSame = (a: Style, b: Style): boolean =>
  a === b ||
  (a.color === b.color &&
    a.dimColor === b.dimColor &&
    a.bold === b.bold &&
    a.italic === b.italic)

export default Picker
