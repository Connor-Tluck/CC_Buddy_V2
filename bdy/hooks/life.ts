// What a buddy is doing right now: idling, being petted, or talking.
// Shared by the buddy beside the prompt and the one on the picked card.

import type { Animal } from './animals'
import { frameRows } from './animals'

export const TICK_MS = 200

const PET_TICKS = 14 // 2.8 s of hearts, then it speaks
const SAY_TICKS = 32 // 6.4 s of speech bubble
const BLINK_TICKS = 1

export type Life = {
  tick: number
  mode: 'idle' | 'pet' | 'say'
  since: number
  line: string
  pets: number
  move: readonly string[] | null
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
  move: null,
  moveAt: 0,
  nextMove: between(15, 35),
  blinkAt: between(8, 20),
  nextTalk: between(900, 1800), // a few minutes
})

export const say = (life: Life, line: string): void => {
  life.mode = 'say'
  life.since = life.tick
  life.line = line
}

export const pet = (life: Life): void => {
  // Petting again while the hearts fly keeps them flying.
  life.mode = 'pet'
  life.since = life.tick
  life.move = null
}

export const step = (life: Life, animal: Animal): void => {
  life.tick += 1
  const age = life.tick - life.since

  if (life.mode === 'pet' && age >= PET_TICKS) {
    say(life, animal.petLines[life.pets % animal.petLines.length] ?? animal.quote)
    life.pets += 1
  } else if (life.mode === 'say' && age >= SAY_TICKS) {
    life.mode = 'idle'
    life.since = life.tick
    life.nextTalk = life.tick + between(900, 1800)
  } else if (life.mode === 'idle' && life.tick >= life.nextTalk) {
    say(life, pick(animal.idleLines))
  }

  if (life.mode === 'pet') return

  if (life.move && life.tick - life.moveAt >= life.move.length * 2) {
    life.move = null
    life.nextMove = life.tick + between(20, 45)
  }
  if (!life.move && life.tick >= life.nextMove) {
    life.move = pick(animal.moves)
    life.moveAt = life.tick
  }
  if (life.tick > life.blinkAt + BLINK_TICKS) {
    life.blinkAt = life.tick + between(12, 28)
  }
}

export const drawing = (life: Life, animal: Animal): string[] => {
  if (life.mode === 'pet') {
    const beat = Math.floor((life.tick - life.since) / 2)

    return frameRows(
      animal,
      animal.pet[beat % animal.pet.length] ?? animal.idle,
      animal.eyes.happy,
    )
  }

  const art = life.move?.[Math.floor((life.tick - life.moveAt) / 2)] ?? animal.idle
  const isBlinking = life.tick >= life.blinkAt

  return frameRows(animal, art, isBlinking ? animal.eyes.blink : animal.eyes.open)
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
  life: Life,
  animal: Animal,
  rows: number,
  columns: number,
): Bit[][] => {
  const age = life.tick - life.since

  return Array.from({ length: rows }, (_, row) => {
    const height = rows - 1 - row // 0 just over its head

    return Array.from({ length: columns }, (_, column): Bit => {
      const born = age - height
      if (born < 0) return null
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
