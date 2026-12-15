import { expect, mock, test } from 'claude-code/testing'

import { ANIMALS, ART_ROWS, ART_WIDTH, frameRows } from './animals'
import { danceOf, drawing, newLife, pet, step } from './life'

const VIEW = {}
const BESIDE = {
  plugin: 'bdy',
  surface: 'terminal',
  component: 'BesidePrompt',
  props: { maxColumns: 60, floatRows: 20, floatColumns: 100, isWorking: false, view: VIEW },
} as const
const PANE = {
  plugin: 'bdy',
  surface: 'terminal',
  component: 'Pane',
  requestId: 'bdy-picker',
  props: {
    title: 'Buddies',
    isFocused: true,
    bodyColumns: 130,
    placement: 'full',
    scroll: { offset: 0, bodyRows: 34 },
    view: VIEW,
  },
} as const
const run = (args: string) => ({
  command: 'bdy',
  args,
  origin: { kind: 'composer' } as const,
  presentation: { isFullscreen: true, columns: 130 },
})

test('every frame fits its box and blinks', () => {
  for (const one of ANIMALS) {
    const routines = [one.cuddle, one.dance].flatMap(it => [it.intro, it.loop, it.outro])
    const poses = [{ art: one.idle }, ...one.moves.flat(), ...routines.flat()]
    for (const pose of poses) {
      const { art } = pose
      const rows = frameRows(one, pose, one.eyes.open)
      expect(rows.length).toBe(ART_ROWS)
      for (const row of rows) expect(row.length).toBe(ART_WIDTH)
      const widest = Math.max(...art.split('\n').map(row => row.length))
      expect(widest <= ART_WIDTH).toBe(true)
      expect(art.split('\n').length - 1 <= ART_ROWS).toBe(true)
    }
    const open = frameRows(one, { art: one.idle }, one.eyes.open).join()
    expect(open === frameRows(one, { art: one.idle }, one.eyes.blink).join()).toBe(false)
    for (const line of [one.quote, ...one.petLines, ...one.idleLines]) {
      expect(line.length < 64).toBe(true)
    }
  }
})

test('petting gives a cuddle, then a dance, and settles each time', () => {
  for (const one of ANIMALS) {
    const life = newLife()
    const play = (): Set<string> => {
      const seen = new Set<string>()
      pet(life, one)
      for (let i = 0; i < 60 && life.mode === 'pet'; i += 1) {
        seen.add(drawing(life, one).join('\n'))
        step(life, one)
      }
      expect(life.mode).toBe('say')
      return seen
    }
    const cuddle = play()
    const dance = play()
    expect(cuddle.size >= 5).toBe(true)
    expect(dance.size >= 5).toBe(true)
    expect([...cuddle].some(one => /[♪♫]/.test(one))).toBe(false)
    expect([...dance].some(one => one.includes('♪'))).toBe(true)
    expect([...dance].some(one => one.includes('♫'))).toBe(true)
  }
})

test('petting again keeps it going without starting over', () => {
  for (const one of ANIMALS) {
    const life = newLife()
    pet(life, one)
    for (let i = 0; i < 10; i += 1) step(life, one)
    const before = drawing(life, one).join()
    const end = life.petEnd
    pet(life, one)
    expect(drawing(life, one).join()).toBe(before)
    expect(life.petEnd > end).toBe(true)
  }
})

test('its mouth moves while it talks, and it dances alone', () => {
  for (const one of ANIMALS) {
    const life = { ...newLife(), mode: 'say' as const, line: one.quote, nextMove: 1000, blinkAt: 1000 }
    const talking = new Set<string>()
    for (let tick = 0; tick < 12; tick += 1) talking.add(drawing({ ...life, tick }, one).join())
    expect(talking.size).toBe(2)

    const alone = { ...newLife(), move: danceOf(one), blinkAt: 1000 }
    expect(drawing(alone, one).join().includes('♪')).toBe(true)
  }
})

test('choosing by name shows the buddy, off puts it away, and both are saved', async ($, on) => {
  mock.store(on)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  await $.command.run(run('cat'))
  const ui = await $.ui.mount({ ...BESIDE, surface: 'terminal' })
  expect((await ui.find({ type: 'Text', text: /Miso/, in: 'sprite-cat' }))?.text).toBe(' Miso ')
  await $.command.run(run('off'))
  await ui.redraw()
  expect((await ui.findAll({ type: 'Client' })).length).toBe(0)
  await ui.unmount()
})

test('a click brings hearts first and words after', async ($, on) => {
  mock.store(on)
  await $.command.run(run('bear'))
  const ui = await $.ui.mount(BESIDE)
  const key = 'sprite-bear'
  await ui.resize({ columns: 36, rows: 12, in: key })
  await ui.advance(7000) // the hello ends
  expect((await ui.findAll({ type: 'Text', text: /iceberg/, in: key })).length).toBe(0)

  await ui.pointer({ type: 'down', x: 28, y: 8, button: 'left', in: key })
  await ui.advance(1600)
  expect((await ui.findAll({ type: 'Text', text: '♥', in: key })).length > 0).toBe(true)
  expect((await ui.findAll({ type: 'Text', text: /____,,\)/, in: key })).length > 0).toBe(true)
  expect((await ui.findAll({ type: 'Text', text: /Belly rubs/, in: key })).length).toBe(0)

  await ui.advance(2400)
  expect((await ui.findAll({ type: 'Text', text: '♥', in: key })).length).toBe(0)
  expect((await ui.findAll({ type: 'Text', text: /Belly rubs/, in: key })).length > 0).toBe(true)
  await ui.unmount()
})

test('it moves by itself', async ($, on) => {
  mock.store(on)
  for (const one of ANIMALS) {
    await $.command.run(run(one.id))
    const ui = await $.ui.mount(BESIDE)
    const seen = new Set<string>()
    for (let i = 0; i < 100; i += 1) {
      await ui.advance(200)
      seen.add(JSON.stringify(await ui.drawn({ in: `sprite-${one.id}` })))
    }
    expect(seen.size > 4).toBe(true)
    await ui.unmount()
  }
})

test('the screen snows, walks the cards and posts the pick', async ($, on) => {
  mock.store(on)
  const closed: string[] = []
  on('ui.close', (_, e) => {
    closed.push(e.id)
    return { value: undefined }
  })
  const ui = await $.ui.mount(PANE)
  await ui.resize({ columns: 130, rows: 34, in: 'picker' })
  const drawn = async () => JSON.stringify(await ui.drawn({ in: 'picker' }))
  const before = await drawn()
  expect(before.includes('Nimbus')).toBe(true)
  await ui.advance(1000)
  expect((await drawn()) === before).toBe(false)
  await ui.key({ key: 'right', in: 'picker' })
  expect((await drawn()).includes('just grow a new one')).toBe(true)
  await ui.key({ key: 'return', in: 'picker' })
  expect(closed.join()).toBe('bdy-picker')
  await ui.redraw()
  expect((await drawn()).includes('✔ active')).toBe(true)

  for (let i = 0; i < 12; i += 1) await ui.key({ key: 'right', in: 'picker' })
  expect((await drawn()).includes('enter to turn off')).toBe(true)
  await ui.unmount()
})

test('huge windows stay within what one drawing may hold', async ($, on) => {
  mock.store(on)
  const ui = await $.ui.mount(PANE)
  for (const [columns, rows] of [[320, 100], [60, 24], [36, 20], [20, 8]] as const) {
    await ui.resize({ columns, rows, in: 'picker' })
    await ui.advance(400)
    expect(JSON.stringify(await ui.drawn({ in: 'picker' })).length < 95000).toBe(true)
  }
  await ui.unmount()
})

test('the built-in buddy is listed first and never dropped', async ($, on) => {
  let given: readonly string[] = []
  on('ui.render', { component: 'BesidePromptList' }, ($, e, next) => {
    given = e.props.plugins
    return next(e)
  })
  await $.ui.render({
    surface: 'terminal',
    component: 'BesidePromptList',
    requestId: 'x',
    props: { plugins: ['bdy', 'cc-plugin-buddy'] },
  })
  expect(given.join()).toBe('cc-plugin-buddy,bdy')
})
