// The buddy beside the prompt: art, name, hearts and speech bubble. It runs on
// the drawing thread with its own clock, so it never touches the conversation.

import type { ClientModule } from 'claude-code'

import { ART_ROWS, ART_WIDTH, findAnimal, restRow } from './animals'
import type { Bit, Life } from './life'
import { HEART, TICK_MS, drawing, heartRows, isAtRest, newLife, pet, say, step } from './life'

type Props = { id: string; nudge: number }
type State = { life: Life; nudge: number; isHovered: boolean }

const HEART_ROWS = 5

const Sprite: ClientModule<Props, State> = (props, surface) => {
  const { Box, Text } = surface.elements
  const animal = findAnimal(props.id)
  if (!animal) return <Box />

  let state = surface.state
  if (!state) {
    const first: State = { life: newLife(), nudge: props.nudge, isHovered: false }
    say(first.life, animal.quote)
    state = first
    surface.setState(first)

    surface.every(TICK_MS, () => {
      const now = surface.state ?? first
      const isResting = !surface.isWindowFocused || surface.isMotionReduced
      if (isResting && isAtRest(now.life)) return
      const before = `${now.life.mode}${drawing(now.life, animal).join()}`
      step(now.life, animal)
      const after = `${now.life.mode}${drawing(now.life, animal).join()}`
      // Redraw only when something on screen changed.
      if (now.life.mode === 'pet' || before !== after) surface.setState({ ...now })
    })

    surface.onPointer(event => {
      const now = surface.state ?? first
      if (event.type === 'leave') {
        if (now.isHovered) surface.setState({ ...now, isHovered: false })
        return
      }
      const isOnBuddy =
        event.x >= surface.columns - ART_WIDTH && event.y >= surface.rows - ART_ROWS - 1
      if (event.type === 'down' && isOnBuddy) {
        pet(now.life, animal)
        surface.setState({ ...now, isHovered: true })
      } else if (isOnBuddy !== now.isHovered) {
        surface.setState({ ...now, isHovered: isOnBuddy })
      }
    })
  }

  // `/bdy pet` arrives as a higher number.
  if (props.nudge !== state.nudge) {
    state.nudge = props.nudge
    pet(state.life, animal)
  }

  const { life, isHovered } = state
  const isPetted = life.mode === 'pet'
  const art = drawing(life, animal)
  // The bubble's tail goes just over its head, in the row it jumps into.
  const tailRow = restRow(animal)

  return (
    <Box
      flexDirection="column"
      justifyContent="flex-end"
      alignItems="flex-end"
      width={surface.columns || undefined}
      height={surface.rows || undefined}
    >
      {life.mode === 'say' && (
        <Box borderStyle="round" borderColor={animal.color} paddingX={1}>
          <Text italic>{life.line}</Text>
        </Box>
      )}
      {isPetted &&
        heartRows(life, animal, HEART_ROWS, ART_WIDTH).map(row => (
          <Text wrap="truncate-end">{row.map(bit => bitText(bit))}</Text>
        ))}
      {art.slice(life.mode === 'say' ? tailRow : 0).map((row, index) =>
        life.mode === 'say' && index === 0 && row.trim() === '' ? (
          <Text color={animal.color}>{'\\'.padStart(ART_WIDTH / 2).padEnd(ART_WIDTH)}</Text>
        ) : (
          <Text wrap="truncate-end">{row}</Text>
        ),
      )}
      <Box width={ART_WIDTH} justifyContent="center">
        <Text inverse={isHovered} color={animal.color}>{` ${animal.name} `}</Text>
      </Box>
    </Box>
  )

  function bitText(bit: Bit) {
    if (!bit) return ' '

    return (
      <Text color={bit.isHeart ? HEART : undefined} dimColor={bit.isFaint && !bit.isHeart}>
        {bit.char}
      </Text>
    )
  }
}

export default Sprite
