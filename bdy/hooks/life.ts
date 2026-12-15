// What a buddy is doing right now: idling, being petted, or talking.
// Shared by the buddy beside the prompt and the one on the picked card.

import type { Animal, Routine, Step } from './animals'
import { ART_WIDTH, frameRows, stepAt, ticksOf } from './animals'

export const TICK_MS = 200

const PET_TICKS = 14 // about 3 s of its loop, between the start and the settling
const SAY_TICKS = 32 // 6.4 s of speech bubble
const BLINK_TICKS = 1
const DANCE_CHANCE = 0.2 // of its moves that are a dance

export type Life = {
  tick: number
  mode: 'idle' | 'pet' | 'say'
  since: number
  line: string
  pets: number
  /** When the petting loop ends and it settles. */
  petEnd: number
  move: readonly Step[] | null
  moveAt: number
  nextMove: number
  blinkAt: number
  nextTalk: number
}

const between = (low: number, high: number): number =>
  low + Math.floor(Math.random() * (high - low + 1))

const pick = <T,>(list: readonly T[]): T => list[between(0, list.length - 1)] as T

export const newLife = (): Life => ({
  tick: 0,
  mode: 'idle',
  since: 0,
  line: '',
  pets: 0,
  petEnd: 0,
  move: null,
  moveAt: 0,
  nextMove: between(8, 18),
  blinkAt: between(8, 20),
  nextTalk: between(900, 1800), // a few minutes
})

export const say = (life: Life, line: string): void => {
  life.mode = 'say'
  life.since = life.tick
  life.line = line
}

/** Petting gives a cuddle first, then a dance, and so on in turn. */
const routineOf = (life: Life, animal: Animal): Routine =>
  life.pets % 2 === 0 ? animal.cuddle : animal.dance

export const pet = (life: Life, animal: Animal): void => {
  if (life.mode !== 'pet') {
    life.mode = 'pet'
    life.since = life.tick
    life.move = null
  }
  // Petting again keeps it going, by whole rounds so that nothing jumps.
  const { intro, loop } = routineOf(life, animal)
  const round = ticksOf(loop)
  const start = life.since + ticksOf(intro)
  const rounds = Math.ceil(Math.max(0, life.tick - start) / round)
  life.petEnd = start + (rounds + Math.max(1, Math.round(PET_TICKS / round))) * round
}

/** Nothing is under way, so holding still here leaves it in its resting pose. */
export const isAtRest = (life: Life): boolean =>
  life.mode === 'idle' && !life.move && life.tick < life.blinkAt

const nextMoveOf = (animal: Animal): readonly Step[] => {
  if (Math.random() < DANCE_CHANCE) return danceOf(animal)

  return pick(animal.moves)
}

/** The dance it does by itself: twice round. */
const dances = new Map<string, readonly Step[]>()
export const danceOf = (animal: Animal): readonly Step[] => {
  const { intro, loop, outro } = animal.dance
  const dance = dances.get(animal.id) ?? [...intro, ...loop, ...loop, ...outro]
  dances.set(animal.id, dance)

  return dance
}

export const step = (life: Life, animal: Animal): void => {
  life.tick += 1
  const age = life.tick - life.since

  if (life.mode === 'pet' && life.tick >= life.petEnd + ticksOf(routineOf(life, animal).outro)) {
    say(life, animal.petLines[life.pets % animal.petLines.length] ?? animal.quote)
    life.pets += 1
    life.nextMove = life.tick + between(10, 20)
  } else if (life.mode === 'say' && age >= SAY_TICKS) {
    life.mode = 'idle'
    life.since = life.tick
    life.nextTalk = life.tick + between(900, 1800)
  } else if (life.mode === 'idle' && life.tick >= life.nextTalk) {
    say(life, pick(animal.idleLines))
  }

  if (life.mode === 'pet') return

  if (life.move && life.tick - life.moveAt >= ticksOf(life.move)) {
    life.move = null
    life.nextMove = life.tick + between(8, 24)
  }
  if (!life.move && life.tick >= life.nextMove) {
    life.move = nextMoveOf(animal)
    life.moveAt = life.tick
  }
  if (life.tick > life.blinkAt + BLINK_TICKS) {
    // Now and then it blinks twice.
    life.blinkAt = life.tick + (Math.random() < 0.25 ? 1 : between(12, 28))
  }
}

/** Its mouth moves for about as long as the line takes to say. */
const isMouthOpen = (life: Life): boolean => {
  const age = life.tick - life.since

  return life.mode === 'say' && age < life.line.length / 3 && noise(age, life.line.length) < 0.6
}

/** Notes to either side of a dancer, where there is nothing else. */
export const withNotes = (rows: string[], tick: number): string[] => {
  const beat = Math.floor(tick / 2) % 4
  const put = (row: number, column: number, char: string): void => {
    const line = rows[row]
    if (line?.[column] === ' ') rows[row] = line.slice(0, column) + char + line.slice(column + 1)
  }
  if (beat < 2) put(1 - beat, 1, '♪')
  else put(3 - beat, ART_WIDTH - 2, '♫')

  return rows
}

/** What the petting looks like a number of ticks in. */
export const petStep = (routine: Routine, age: number, end: number): Step | undefined => {
  const start = ticksOf(routine.intro)
  if (age < start) return stepAt(routine.intro, age)
  if (age >= end) return stepAt(routine.outro, age - end)

  return stepAt(routine.loop, (age - start) % ticksOf(routine.loop))
}

export const drawing = (life: Life, animal: Animal): string[] => {
  const { open, blink, happy } = animal.eyes

  if (life.mode === 'pet') {
    const routine = routineOf(life, animal)
    const age = life.tick - life.since
    const pose = petStep(routine, age, life.petEnd - life.since) ?? { art: animal.idle }
    const rows = frameRows(animal, pose, pose.eyes ?? happy, pose.mouth)

    return routine === animal.dance ? withNotes(rows, age) : rows
  }

  const age = life.tick - life.moveAt
  const pose = (life.move && stepAt(life.move, age)) ?? { art: animal.idle }
  const isDancing = life.move === danceOf(animal)
  const eyes = life.tick >= life.blinkAt ? blink : isDancing ? happy : open
  const mouth = isMouthOpen(life) ? animal.mouth.open : pose.mouth
  const rows = frameRows(animal, pose, pose.eyes ?? eyes, mouth)

  return isDancing ? withNotes(rows, age) : rows
}

/** A steady pseudo-random number in [0, 1) for a pair of whole numbers. */
export const noise = (a: number, b: number): number => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453

  return x - Math.floor(x)
}

export type Bit = { char: string; isHeart: boolean; isFaint: boolean } | null

/**
 * The hearts and snowflakes over a petted buddy: rows top first. Each one
 * rises a row per tick and the cloud thins out towards the top.
 */
export const heartRows = (
  life: Pick<Life, 'tick' | 'since' | 'petEnd'>,
  animal: Animal,
  rows: number,
  columns: number,
): Bit[][] => {
  const age = life.tick - life.since

  return Array.from({ length: rows }, (_, row) => {
    const height = rows - 1 - row // 0 just over its head

    return Array.from({ length: columns }, (_, column): Bit => {
      const born = age - height
      if (born < 0 || life.since + born >= life.petEnd) return null
      const roll = noise(column + 1, life.since + born)
      if (roll > 0.26 - height * 0.03) return null
      const isHeart = noise(column + 50, life.since + born) < 0.5
      const index = Math.floor(noise(column + 99, born) * animal.bits.length)

      return {
        char: isHeart ? '♥' : (animal.bits[index] ?? '*'),
        isHeart,
        isFaint: height >= rows - 2,
      }
    })
  })
}

export const HEART = '#b18cff'
