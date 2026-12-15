// /bdy: pick an animal friend, and it sits to the right of the prompt.
//
// It stands apart from Claude Code's own /buddy: its own command, its own
// cell, its own saved values. It never reads, hides or changes /buddy.

import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { ANIMALS, ART_ROWS, ART_WIDTH, findAnimal } from './animals'

const PANE = 'bdy-picker'
const BUBBLE_ROWS = 6 // up to four lines of words, or the hearts and the bubble's tail
const REACH = 36 // columns the bubble may take
const active = atom({ plugin: 'bdy', key: 'active' } as const, null)
const nudge = atom({ plugin: 'bdy', key: 'nudge' } as const, 0)

const HELP = [
  '/bdy          open the selection screen',
  '/bdy <animal> choose one by name or kind',
  '/bdy pet      pet your buddy (or click it)',
  '/bdy off      put it away',
].join('\n')

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'bdy',
      description: 'Pick an animated animal friend',
      argumentHint: '[animal | pet | off]',
      immediate: true,
    })
    const saved = await $.store.get('active')
    const animal = typeof saved === 'string' ? findAnimal(saved) : undefined
    await update($, active, () => animal?.id ?? null)

    return next(e)
  })

  on('command.run', { command: 'bdy' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()

    if (word === '') {
      const { isPlaced } = await $.ui.open({
        id: PANE,
        title: 'Buddies',
        placement: 'full',
        focus: true,
        closeOnEscape: true,
      })

      return isPlaced ? {} : { text: `No room for the cards here.\n${HELP}`, isTextDisplayOnly: true }
    }

    if (word === 'off') {
      await $.store.set('active', null)
      await update($, active, () => null)

      return { text: 'Your buddy is having a nap. /bdy brings it back.', isTextDisplayOnly: true }
    }

    if (word === 'pet') {
      const animal = findAnimal(await read($, active))
      if (!animal) return { text: 'Nobody to pet yet. Run /bdy to choose.', isTextDisplayOnly: true }
      await update($, nudge, count => count + 1)

      return { text: `You pet ${animal.name}. ♥`, isTextDisplayOnly: true }
    }

    const animal = findAnimal(word)
    if (!animal) {
      const names = ANIMALS.map(one => `${one.name} (${one.id})`).join(', ')

      return { text: `${HELP}\n\nAnimals: ${names}`, isTextDisplayOnly: true }
    }
    await $.store.set('active', animal.id)
    await update($, active, () => animal.id)

    return {
      text: e.presentation.isFullscreen
        ? e.presentation.columns < 100
          ? `${animal.name} is here! If you can't see it, make the window wider.`
          : `${animal.name} is here!`
        : `${animal.name} is chosen, but buddies only show in the fullscreen layout (/tui fullscreen).`,
      isTextDisplayOnly: true,
    }
  })

  // What the selection screen posts when a card is chosen.
  on('ui.message', async ($, e, next) => {
    if (e.element !== 'picker') return next(e)
    const data = e.data as { pick?: unknown } | null
    if (!data || typeof data !== 'object' || !('pick' in data)) return next(e)
    const id = typeof data.pick === 'string' ? (findAnimal(data.pick)?.id ?? null) : null
    await $.store.set('active', id)
    await update($, active, () => id)
    await $.ui.close({ id: PANE })

    return {}
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e, next) => {
    if (e.surface !== 'terminal') return next(e)
    const { Client } = $.ui.resolve(e)

    return (
      <Client
        key="picker"
        module="./picker.tsx"
        autoFocus
        width={e.props.bodyColumns}
        height={e.props.scroll.bodyRows}
        props={{ active: await read($, active) }}
      />
    )
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const id = await read($, active)
    if (e.surface !== 'terminal' || !id || e.props.maxColumns < ART_WIDTH) return next(e)
    const { Box, Client } = $.ui.resolve(e)

    return (
      <Box width={ART_WIDTH} height={1}>
        <Box
          position="absolute"
          bottom={0}
          right={0}
          width={Math.max(ART_WIDTH, Math.min(REACH, e.props.floatColumns))}
          height={ART_ROWS + 1 + BUBBLE_ROWS}
        >
          <Client
            key={`sprite-${id}`}
            module="./sprite.tsx"
            width="100%"
            height="100%"
            props={{ id, nudge: await read($, nudge) }}
          />
        </Box>
      </Box>
    )
  })

  // Cells that do not fit are dropped from the last, so ours goes last: where
  // there is room for one buddy only, /buddy keeps its place.
  on('ui.render', { component: 'BesidePromptList' }, ($, e, next) => {
    const others = e.props.plugins.filter(name => name !== 'bdy')
    if (others.length === e.props.plugins.length) return next(e)

    return next({ ...e, props: { ...e.props, plugins: [...others, 'bdy'] } })
  }).catch(($, e, next) => next(e))
}
