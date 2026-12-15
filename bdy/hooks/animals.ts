// Every animal: its card, its art and what it says.
//
// Art rules: at most 18 columns by 6 rows, single-width characters only. `@`
// stands for an eye and `%` for the mouth, so blinking, happy and talking faces
// come for free. Resting art is at most 5 rows, which leaves one to jump into.

export const ART_WIDTH = 18
export const ART_ROWS = 6

export const STAT_NAMES = ['debugging', 'patience', 'chaos', 'wisdom', 'snark'] as const

/** One pose, and how it is held. */
export type Step = {
  art: string
  /** How long it is held, in ticks of 200 ms. 1 when left out. */
  ticks?: number
  /** Columns to the right of where it rests; negative is left. */
  dx?: number
  /** Rows off the floor. */
  dy?: number
  /** Turns the face a column to the left (-1) or right (1), where it has room. */
  look?: -1 | 1
  /** Replaces the usual eyes or mouth. Two characters are one for each side. */
  eyes?: string
  mouth?: string
}

/** A reaction: it starts, goes round for a while, then settles. */
export type Routine = {
  intro: readonly Step[]
  loop: readonly Step[]
  outro: readonly Step[]
}

export type Animal = {
  id: string
  name: string
  species: string
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary'
  season: string
  color: string
  /** In STAT_NAMES order, 0 to 100. */
  stats: readonly [number, number, number, number, number]
  eyes: { open: string; blink: string; happy: string }
  mouth: { shut: string; open: string }
  /** Characters that float up among the hearts. */
  bits: readonly string[]
  idle: string
  /** Little things it does by itself. */
  moves: readonly (readonly Step[])[]
  /** Petting it gives a cuddle, then a dance, in turn. It also dances alone. */
  cuddle: Routine
  dance: Routine
  quote: string
  petLines: readonly string[]
  idleLines: readonly string[]
}

export const STARS = { common: 1, uncommon: 2, rare: 3, legendary: 4 } as const

const r = String.raw

const times = (count: number, steps: readonly Step[]): Step[] =>
  Array.from({ length: count }, () => steps).flat()

/** A look to each side. */
const glance = (art: string): Step[] => [
  { art, look: -1, ticks: 4 },
  { art, ticks: 1 },
  { art, look: 1, ticks: 4 },
]

const bear = {
  idle: r`
(")-----(")
 / @ _ @ \
 \  (%)  /
 (,,)-(,,)`,
  earLeft: r`
(')-----(")
 / @ _ @ \
 \  (%)  /
 (,,)-(,,)`,
  earRight: r`
(")-----(')
 / @ _ @ \
 \  (%)  /
 (,,)-(,,)`,
  waveLow: r`
(")-----(")
 / @ _ @ \(,,)
 \  (%)  //
 (,,)-----`,
  waveHigh: r`
(")-----(")(,,)
 / @ _ @ \ /
 \  (%)  //
 (,,)-----`,
  dozeA: r`
(")-----(")
 / @ _ @ \ z
 \  (%)  /
 (,,)-(,,)`,
  dozeB: r`
             z
(")-----(") Z
 / @ _ @ \
 \  (%)  /
 (,,)-(,,)`,
  flopA: r`
(")-----(")--..
 / @ _ @ \     '.o
(,,)(%)(,,)____,,)`,
  flopB: r`
(')-----(')--..  o
 / @ _ @ \     '.'
(,,)(%)(,,)____,,)`,
  roll: r`
 ('')-('')
 /  (%)  \
 \ @ - @ /
(.)-----(.)`,
  pawLeft: r`
   (")-----(")
(,,)/ @ _ @ \
  \ \  (%)  /
    (,,)-(,,)`,
  pawRight: r`
(")-----(")
 / @ _ @ \(,,)
 \  (%)  / /
 (,,)-(,,)`,
}

const axolotl = {
  idle: r`
   (    )
}~(______)~{
}~(@ %% @)~{
  ( .--. )
  (_/  \_)`,
  gills: r`
   (    )
~}(______){~
~}(@ %% @){~
  ( .--. )
  (_/  \_)`,
  stepLeft: r`
   (    )
}~(______)~{
~}(@ %% @){~
  ( .--. )
  (_\  \_)`,
  stepRight: r`
   (    )
~}(______){~
}~(@ %% @)~{
  ( .--. )
  (_/  /_)`,
  bubbleA: r`
   (    )
}~(______)~{
}~(@ %% @)~{ o
  ( .--. )
  (_/  \_)`,
  bubbleB: r`
   (    )    o
}~(______)~{ O
}~(@ %% @)~{
  ( .--. )
  (_/  \_)`,
  bubbleC: r`
            O
   (    )     °
}~(______)~{
}~(@ %% @)~{
  ( .--. )
  (_/  \_)`,
  bubblePop: r`
           '*'
   (    )
}~(______)~{
}~(@ %% @)~{
  ( .--. )
  (_/  \_)`,
  wiggleA: r`
  (    )
\~(______)~/
\~(@ %% @)~/
  ( \__/ )
  (_/  \_)`,
  wiggleB: r`
    (    )
/~(______)~\
/~(@ %% @)~\
  ( \__/ )
  (_\  /_)`,
  swayLeft: r`
  (    )
\~(______)~\
\~(@ %% @)~\
  ( \__/ )
  (_\  \_)`,
  swayRight: r`
    (    )
/~(______)~/
/~(@ %% @)~/
  ( \__/ )
  (_/  /_)`,
}

const cat = {
  idle: r`
 /\___/\
( @   @ )
(  =%=  )
(")___(")_/`,
  tailLow: r`
 /\___/\
( @   @ )
(  =%=  )
(")___(")_,`,
  tailUp: r`
 /\___/\
( @   @ )  )
(  =%=  ) /
(")___(")/`,
  tailCurl: r`
 /\___/\   _
( @   @ )   )
(  =%=  )  /
(")___(")_/`,
  ear: r`
 /\___,-
( @   @ )
(  =%=  )
(")___(")_/`,
  cup: r`
 /\___/\
( @   @ )
(  =%=  )
(")___(")_/ u`,
  cupReach: r`
 /\___/\
( @   @ )
(  =%=  )__
(")______) (,)u`,
  cupTip: r`
 /\___/\
( @   @ )
(  =%=  )___
(")______)  (,)c`,
  cupGone: r`
 /\___/\
( @   @ )
(  =%=  )
(")___(")_/   .,'`,
  kneadA: r`
 /\___/\
( @   @ ) ~
(  =%=  )  )
(,)___(")_/`,
  kneadB: r`
 /\___/\
( @   @ )  ~
(  =%=  ) (
(")___(,)_/`,
  pawRight: r`
 /\___/\ (")
( @   @ )/
(  =%=  )
(")______)_/`,
  pawLeft: r`
(") /\___/\
  \( @   @ )
   (  =%=  )
 \_(______(")`,
}

const dog = {
  idle: r`
  .-----.
 /| @ @ |\
 \|  Y  |/
   \_%_/
  (_)-(_)_/`,
  ears: r`
  .-----.
--| @ @ |--
  |  Y  |
   \_%_/
  (_)-(_)_/`,
  wag: r`
  .-----.
 /| @ @ |\
 \|  Y  |/
   \_%_/
  (_)-(_)\_`,
  back: r`
  .-----.
 /|     |\
 \|     |/
   \_|_/
  (_)-(_)`,
  bowA: r`
  .-----.    /
 /| @ @ |\__/)
 \|  Y  |/   |
 (_)\_%_/(_)(_)`,
  bowB: r`
  .-----.   \
 /| @ @ |\___\)
 \|  Y  |/   |
 (_)\_%_/(_)(_)`,
  happyA: r`
  .-----.
--| @ @ |--
  |  Y  |
   \_%_/   /
  (_)-(_)_/`,
  happyB: r`
  .-----.
 /| @ @ |\
 \|  Y  |/
   \_%_/
  (_)-(_)\__`,
  pawRight: r`
  .-----. (_)
--| @ @ |--/
  |  Y  |
   \_%_/
  (_)-(_)_/`,
  pawLeft: r`
(_).-----.
 \-| @ @ |--
   |  Y  |
    \_%_/
   (_)-(_)\_`,
}

const bunny = {
  idle: r`
  (\   /)
   \\_//
  ( @ @ )
 ( > % < )
o(")___(")`,
  earLeft: r`
       /)
 ,-\__//
  ( @ @ )
 ( > % < )
o(")___(")`,
  earRight: r`
  (\
   \\__/-,
  ( @ @ )
 ( > % < )
o(")___(")`,
  earsDown: r`
 ,-\___/-,
 '( @ @ )'
 ( > % < )
o(")___(")`,
  hop: r`
  (|   |)
   \\_//
  ( @ @ )
 ( \ % / )
o(")___(")
   '   '`,
  carrotA: r`
  (\   /)
   \\_//
  ( @ @ )
 ( > % <)<==~
o(")___(")`,
  carrotB: r`
  (\   /)
   \\_//
  ( @ @ )
 ( > % <)<=~
o(")___(")`,
  carrotC: r`
  (\   /)
   \\_//
  ( @ @ )
 ( > % <)~
o(")___(")`,
}

const fox = {
  idle: r`
 /\     /\
/  \___/  \
\  @   @  /
 \_  %  _/
   \___/__,~`,
  tail: r`
 /\     /\
/  \___/  \
\  @   @  /
 \_  %  _/ ~
   \___/__/`,
  ear: r`
 /\     __
/  \___/  \
\  @   @  /
 \_  %  _/
   \___/__,~`,
  crouch: r`
 /\_____/\
/  @   @  \  ,~
\_   %   _/_/
 (,)---(,)`,
  diveA: r`
         /)
        //
 . _.--//--._ .`,
  diveB: r`
       (\
        \\
. _.--.-\\-._  .`,
  snowy: r`
   .*.*.
 /\     /\
/  \___/  \
\  @   @  /
 \_  %  _/
   \___/__,~`,
  happyA: r`
 /\     /\
/  \___/  \   ,
\  @   @  /  /)
 \_  %  _/  //
   \___/___/'`,
  happyB: r`
 /\     /\
/  \___/  \
\  @   @  / ,--,
 \_  %  _/ //--'
   \___/___/'`,
  tailLeft: r`
    /\     /\
   /  \___/  \
,--\  @   @  /
 '--\_  %  _/
   '--\___/`,
  tailRight: r`
 /\     /\
/  \___/  \
\  @   @  /--,
 \_  %  _/--'
   \___/--'`,
}

const penguin = {
  idle: r`
   .---.
  / @ @ \
 /|  %  |\
 \|     |/
  '^^-^^'`,
  flapOut: r`
   .---.
  / @ @ \
--|  %  |--
  |     |
  '^^-^^'`,
  flapUp: r`
   .---.
\ / @ @ \ /
 \|  %  |/
  |     |
  '^^-^^'`,
  leanLeft: r`
  .---.
 / @ @ \
/|  %  |\
 \|     |/
  '^^-^^ '`,
  leanRight: r`
    .---.
   / @ @ \
  /|  %  |\
 \|     |/
  ' ^^-^^'`,
  slide: r`
  .---.____
 / @ @     \,
 \__%______/'`,
  pebble: r`
   .---.
  / @ @ \
 /|  %  |\
 \|     |/
  '^^-^^'  o`,
  bow: r`
    .---.
 /|/ @ @ \
 \|\  %  /
  '^^-^^'  o`,
  back: r`
   .---.
  /     \
 /|     |\
 \|     |/
  '^^-^^'`,
  danceA: r`
  .---.
 / @ @ \  /
--|  %  |/
  |     |
  '^^-^^'`,
  danceB: r`
    .---.
\  / @ @ \
 \|  %  |--
  |     |
  '^^-^^'`,
}

const owl = {
  idle: r`
  ,_____,
  ( @%@ )
 /)     (\
 \)_"_"_(/
 ---"-"---`,
  tilt: r`
    _____,
  ,( @%@ )
 /)     (\
 \)_"_"_(/
 ---"-"---`,
  tiltLeft: r`
 ,_____
 ( @%@ ),
 /)     (\
 \)_"_"_(/
 ---"-"---`,
  headBack: r`
  ,_____,
  (     )
 /)     (\
 \)_"_"_(/
 ---"-"---`,
  flapA: r`
  ,_____,
\\( @%@ )//
 \)     (/
  )_"_"_(
 ---"-"---`,
  flapB: r`
  ,_____,
  ( @%@ )
//)     (\\
/ )_"_"_( \
 ---"-"---`,
  flyA: r`
  ,_____,
\\( @%@ )//
 \)     (/
  )_"_"_(

 ---------`,
  flyB: r`
  ,_____,
  ( @%@ )
//)     (\\
/ )_"_"_( \

 ---------`,
  fluff: r`
  ,_____,
 (( @%@ ))
(/)     (\)
(\)_"_"_(/)
 ---"-"---`,
  danceLeft: r`
 ,_____
 ( @%@ ),
\\)     (\
  )_"_"_(/
 ---"-"---`,
  danceRight: r`
    _____,
  ,( @%@ )
 /)     (//
 \)_"_"_(
 ---"-"---`,
}

export const ANIMALS: readonly Animal[] = [
  {
    id: 'bear',
    name: 'Nimbus',
    species: 'polar bear',
    rarity: 'common',
    season: 'Winter 2026',
    color: '#f2dcb8',
    stats: [18, 64, 22, 35, 48],
    eyes: { open: '◉', blink: '-', happy: 'u' },
    mouth: { shut: 'ω', open: 'o' },
    bits: ['*', '*', '·'],
    idle: bear.idle,
    moves: [
      glance(bear.idle),
      times(2, [{ art: bear.earLeft }, { art: bear.idle }, { art: bear.earRight }, { art: bear.idle }]),
      // Waves hello.
      times(3, [{ art: bear.waveLow }, { art: bear.waveHigh, ticks: 2 }]),
      // Nods off, then wakes with a jump.
      [
        { art: bear.idle, eyes: '-', ticks: 3 },
        ...times(3, [
          { art: bear.dozeA, eyes: '-', ticks: 3 },
          { art: bear.dozeB, eyes: '-', ticks: 3 },
        ]),
        { art: bear.idle, dy: 1, mouth: 'O' },
        { art: bear.idle, look: -1, ticks: 2 },
        { art: bear.idle, look: 1, ticks: 2 },
      ],
      // Scoots along on its bottom.
      [-1, -2, -3, -2, -1, 0, 1, 2, 3, 2, 1].map(dx => ({
        art: dx % 2 === 0 ? bear.earLeft : bear.earRight,
        dx,
      })),
    ],
    cuddle: {
      intro: [{ art: bear.idle, dy: 1 }, { art: bear.idle }],
      loop: [
        ...times(2, [{ art: bear.flopA, ticks: 2 }, { art: bear.flopB, ticks: 2 }]),
        ...times(2, [{ art: bear.roll, dx: -1 }, { art: bear.roll }, { art: bear.roll, dx: 1 }]),
      ],
      outro: [{ art: bear.flopA, ticks: 2 }, { art: bear.idle, dy: 1 }],
    },
    dance: {
      intro: [{ art: bear.idle, dy: 1 }, { art: bear.idle }],
      loop: [
        { art: bear.pawLeft, dx: -3, ticks: 2 },
        { art: bear.idle, dy: 1 },
        { art: bear.pawRight, dx: 1, ticks: 2 },
        { art: bear.idle, dy: 1 },
      ],
      outro: [{ art: bear.waveHigh, ticks: 3 }],
    },
    quote: 'I saved you the good half of the iceberg.',
    petLines: [
      'Belly rubs accepted. Forever, please.',
      'I flopped. This is trust.',
      'Warm paws, warm heart, cold snoot.',
      'You may stop in one hundred years.',
    ],
    idleLines: [
      'Snow day? Snow day.',
      'I sat on the bug. It is gone now.',
      'Remember to stretch your paws.',
    ],
  },
  {
    id: 'axolotl',
    name: 'Pip',
    species: 'axolotl',
    rarity: 'rare',
    season: 'Spring 2026',
    color: '#cbb8ff',
    stats: [27, 31, 79, 42, 55],
    eyes: { open: '°', blink: '-', happy: '^' },
    mouth: { shut: '..', open: '()' },
    bits: ['°', 'o', '·'],
    idle: axolotl.idle,
    moves: [
      times(4, [{ art: axolotl.gills }, { art: axolotl.idle }]),
      // Patters to one side and back.
      [-1, -2, -3, -2, -1, 0, 1, 2, 3, 2, 1].map(dx => ({
        art: dx % 2 === 0 ? axolotl.stepLeft : axolotl.stepRight,
        dx,
      })),
      // Blows a bubble and watches it pop.
      [
        { art: axolotl.idle, mouth: '()', ticks: 2 },
        { art: axolotl.bubbleA, mouth: '()', ticks: 2 },
        { art: axolotl.bubbleB, ticks: 2 },
        { art: axolotl.bubbleC, ticks: 3 },
        { art: axolotl.bubblePop, eyes: 'O', mouth: '()', ticks: 2 },
      ],
      // Swims up and drifts down.
      [
        { art: axolotl.wiggleA, dy: 1 },
        { art: axolotl.wiggleB, dy: 1 },
        { art: axolotl.wiggleA, dy: 1, dx: 1 },
        { art: axolotl.wiggleB, dy: 1, dx: 2 },
        { art: axolotl.gills, dx: 2, ticks: 2 },
        { art: axolotl.gills, dx: 1, ticks: 2 },
      ],
    ],
    cuddle: {
      intro: [{ art: axolotl.gills, dy: 1 }, { art: axolotl.gills }],
      loop: [
        { art: axolotl.wiggleA },
        { art: axolotl.wiggleB },
        { art: axolotl.wiggleA },
        { art: axolotl.wiggleB },
        { art: axolotl.gills, dy: 1, mouth: '()' },
        { art: axolotl.idle, mouth: '()' },
      ],
      outro: [{ art: axolotl.gills, ticks: 2 }],
    },
    dance: {
      intro: [{ art: axolotl.idle, dy: 1 }, { art: axolotl.gills }],
      loop: [
        { art: axolotl.swayLeft, dx: -2, ticks: 2 },
        { art: axolotl.idle },
        { art: axolotl.swayRight, dx: 2, ticks: 2 },
        { art: axolotl.idle },
        { art: axolotl.wiggleA, dy: 1 },
        { art: axolotl.wiggleB },
      ],
      outro: [{ art: axolotl.wiggleA, mouth: '()', ticks: 2 }],
    },
    quote: 'If it breaks, just grow a new one!',
    petLines: [
      'Wiggle wiggle wiggle!',
      'My gills are blushing.',
      'Blub! That means I like you.',
      'Again! Again! Again!',
    ],
    idleLines: [
      'What does this button do?',
      'I regrew a whole function once.',
      'Blub blub. Drink some water.',
    ],
  },
  {
    id: 'cat',
    name: 'Miso',
    species: 'cat',
    rarity: 'common',
    season: 'All year',
    color: '#ffc98f',
    stats: [52, 12, 71, 46, 94],
    eyes: { open: 'o', blink: '-', happy: '^' },
    mouth: { shut: '^', open: 'o' },
    bits: ['♪', '~', '·'],
    idle: cat.idle,
    moves: [
      glance(cat.idle),
      times(2, [
        { art: cat.tailLow },
        { art: cat.idle },
        { art: cat.tailUp, ticks: 2 },
        { art: cat.tailCurl, ticks: 2 },
        { art: cat.idle },
      ]),
      [{ art: cat.ear }, { art: cat.idle }, { art: cat.ear }, { art: cat.ear, look: 1, ticks: 3 }],
      // Knocks a cup off the desk, on purpose.
      [
        { art: cat.cup, look: 1, ticks: 3 },
        { art: cat.cup, ticks: 3 },
        { art: cat.cupReach, look: 1, ticks: 2 },
        { art: cat.cupTip, look: 1, ticks: 2 },
        { art: cat.cupGone, look: 1, ticks: 2 },
        { art: cat.cupGone, eyes: '^', ticks: 4 },
      ],
      // Wiggles, then pounces.
      [
        ...times(3, [{ art: cat.tailLow, dx: -1, eyes: 'O' }, { art: cat.idle, eyes: 'O' }]),
        { art: cat.tailUp, dx: 2, dy: 1, eyes: 'O' },
        { art: cat.tailUp, dx: 4, dy: 1, eyes: 'O' },
        { art: cat.kneadA, dx: 5, ticks: 2 },
        { art: cat.idle, dx: 3 },
        { art: cat.tailLow, dx: 1 },
      ],
    ],
    cuddle: {
      intro: [{ art: cat.ear, dx: 1, ticks: 2 }],
      loop: [
        { art: cat.kneadA, mouth: 'w', ticks: 2 },
        { art: cat.kneadB, mouth: 'w', ticks: 2 },
        { art: cat.kneadA, mouth: 'w', dx: 1, ticks: 2 },
        { art: cat.kneadB, mouth: 'w', dx: -1, ticks: 2 },
      ],
      outro: [{ art: cat.tailCurl, eyes: '-', mouth: 'w', ticks: 3 }],
    },
    dance: {
      intro: [{ art: cat.tailUp, ticks: 2 }],
      loop: [
        { art: cat.pawRight, dx: 1, ticks: 2 },
        { art: cat.idle, dy: 1 },
        { art: cat.pawLeft, dx: -3, ticks: 2 },
        { art: cat.tailUp, dy: 1 },
      ],
      outro: [{ art: cat.ear }, { art: cat.idle, eyes: '-', ticks: 2 }],
    },
    quote: 'I allow you to work here.',
    petLines: [
      'Purrrrrrr. Tell no one.',
      'Behind the ear. Yes. There.',
      'Fine. You are my human.',
      'I was not purring. That was the fan.',
    ],
    idleLines: [
      'I knocked a semicolon off the desk.',
      'Your chair looks warm.',
      'Have you considered a nap?',
    ],
  },
  {
    id: 'dog',
    name: 'Waffles',
    species: 'dog',
    rarity: 'common',
    season: 'All year',
    color: '#e8b27a',
    stats: [44, 88, 58, 21, 3],
    eyes: { open: 'o', blink: '-', happy: '^' },
    mouth: { shut: '-', open: 'U' },
    bits: ['!', '*', '·'],
    idle: dog.idle,
    moves: [
      glance(dog.idle),
      times(5, [{ art: dog.wag }, { art: dog.idle }]),
      times(3, [{ art: dog.ears }, { art: dog.idle }]),
      // Goes round after its own tail, and gets dizzy.
      [
        ...times(3, [
          { art: dog.idle, look: 1, dx: 1 },
          { art: dog.back },
          { art: dog.wag, look: -1, dx: -1 },
        ]),
        { art: dog.idle, eyes: '@', dx: 1, ticks: 2 },
        { art: dog.idle, eyes: '@', dx: -1, ticks: 2 },
      ],
      // Bows: play with me!
      [
        ...times(3, [{ art: dog.bowA, mouth: 'U' }, { art: dog.bowB, mouth: 'U' }]),
        { art: dog.ears, dy: 1, mouth: 'U' },
        { art: dog.wag, mouth: 'U' },
        { art: dog.ears, dy: 1, mouth: 'U' },
      ],
    ],
    cuddle: {
      intro: [{ art: dog.ears, dy: 1, mouth: 'U' }, { art: dog.wag, mouth: 'U' }],
      loop: [
        { art: dog.happyA, mouth: 'U' },
        { art: dog.happyB, mouth: 'U' },
        { art: dog.happyA, mouth: 'U', dx: 1 },
        { art: dog.happyB, mouth: 'U' },
        { art: dog.happyA, mouth: 'U', dy: 1 },
        { art: dog.happyB, mouth: 'U' },
      ],
      outro: [{ art: dog.bowA, mouth: 'U' }, { art: dog.bowB, mouth: 'U' }, { art: dog.bowA, mouth: 'U' }],
    },
    dance: {
      intro: [{ art: dog.bowA, mouth: 'U', ticks: 2 }],
      loop: [
        { art: dog.pawRight, mouth: 'U', dx: 1, ticks: 2 },
        { art: dog.happyB, mouth: 'U', dy: 1 },
        { art: dog.pawLeft, mouth: 'U', dx: -2, ticks: 2 },
        { art: dog.back, dy: 1 },
      ],
      outro: [{ art: dog.happyA, mouth: 'U' }, { art: dog.happyB, mouth: 'U' }],
    },
    quote: 'You opened the terminal! Best day ever!',
    petLines: [
      'You! It is you! Hello!',
      'I love you more than fetch.',
      'Who is a good human? You are!',
      'My tail will not stop. Help.',
    ],
    idleLines: [
      'I guarded the repo all day.',
      'Did someone say git fetch?',
      'Walk? Walk? Walk?',
    ],
  },
  {
    id: 'bunny',
    name: 'Clover',
    species: 'bunny',
    rarity: 'uncommon',
    season: 'Spring 2026',
    color: '#ffb8d2',
    stats: [39, 73, 34, 57, 16],
    eyes: { open: '.', blink: '-', happy: '^' },
    mouth: { shut: 'x', open: 'o' },
    bits: ['+', '"', '·'],
    idle: bunny.idle,
    moves: [
      glance(bunny.idle),
      times(4, [{ art: bunny.idle, mouth: 'v' }, { art: bunny.idle }]),
      [
        { art: bunny.earLeft, ticks: 2 },
        { art: bunny.idle },
        { art: bunny.earRight, ticks: 2 },
        { art: bunny.idle },
        { art: bunny.earsDown, ticks: 3 },
      ],
      // Hops to one side and back again.
      [2, 4, 2, 0, -2, -4, -2, 0].flatMap(dx => [
        { art: bunny.hop, dx },
        { art: bunny.idle, dx },
      ]),
      // Nibbles a carrot down to the leaves.
      [
        { art: bunny.carrotA, look: 1, ticks: 2 },
        ...[bunny.carrotA, bunny.carrotB, bunny.carrotC].flatMap(art =>
          times(2, [{ art, mouth: 'v' }, { art }]),
        ),
        { art: bunny.idle, eyes: '^', ticks: 3 },
      ],
    ],
    cuddle: {
      intro: [{ art: bunny.earsDown, ticks: 2 }],
      loop: [
        { art: bunny.hop },
        { art: bunny.idle },
        { art: bunny.hop },
        { art: bunny.idle },
        { art: bunny.earsDown, dx: -1, mouth: 'v' },
        { art: bunny.earsDown, dx: 1, mouth: 'v' },
      ],
      outro: [{ art: bunny.earsDown, ticks: 3 }],
    },
    dance: {
      intro: [{ art: bunny.hop }, { art: bunny.idle }],
      loop: [
        { art: bunny.earLeft, dx: -2, ticks: 2 },
        { art: bunny.hop },
        { art: bunny.earRight, dx: 2, ticks: 2 },
        { art: bunny.hop },
      ],
      outro: [{ art: bunny.earsDown }, { art: bunny.hop }, { art: bunny.idle }],
    },
    quote: 'Small hops still get you there.',
    petLines: [
      'Boing! Happy hops!',
      'So soft. Me, I mean. I am so soft.',
      'I will share my carrot with you.',
      'Nose boop received.',
    ],
    idleLines: [
      'One small commit at a time.',
      'I hid a carrot in your branch.',
      'You are doing great. Nibble nibble.',
    ],
  },
  {
    id: 'fox',
    name: 'Ember',
    species: 'fox',
    rarity: 'rare',
    season: 'Autumn 2026',
    color: '#ff9b63',
    stats: [76, 33, 67, 61, 82],
    eyes: { open: 'o', blink: '-', happy: '^' },
    mouth: { shut: 'v', open: 'o' },
    bits: ['*', '~', '·'],
    idle: fox.idle,
    moves: [
      glance(fox.idle),
      times(4, [{ art: fox.tail }, { art: fox.idle }]),
      [{ art: fox.ear }, { art: fox.idle }, { art: fox.ear, look: 1, ticks: 3 }],
      // Hears something under the snow, and dives in after it.
      [
        { art: fox.ear, look: 1, ticks: 3 },
        ...times(2, [{ art: fox.crouch, dx: -1 }, { art: fox.crouch }]),
        { art: fox.tail, dx: 2, dy: 1, eyes: 'O' },
        ...times(3, [{ art: fox.diveA, ticks: 2 }, { art: fox.diveB, ticks: 2 }]),
        { art: fox.snowy, ticks: 4 },
        { art: fox.snowy, dx: -1 },
        { art: fox.snowy, dx: 1 },
        { art: fox.idle, eyes: '^', ticks: 3 },
      ],
    ],
    cuddle: {
      intro: [{ art: fox.ear, ticks: 2 }],
      loop: [
        { art: fox.happyA, mouth: 'w' },
        { art: fox.happyB, mouth: 'w' },
        { art: fox.happyA, mouth: 'w', dx: -1 },
        { art: fox.happyB, mouth: 'w', dx: -1 },
        { art: fox.crouch, mouth: 'w' },
        { art: fox.happyA, mouth: 'w', dy: 1 },
      ],
      outro: [{ art: fox.crouch, eyes: '-', mouth: 'w', ticks: 3 }],
    },
    dance: {
      intro: [{ art: fox.crouch }, { art: fox.idle, dy: 1 }],
      loop: [
        { art: fox.tailLeft, dx: -3, ticks: 2 },
        { art: fox.idle, dy: 1 },
        { art: fox.tailRight, dx: 1, ticks: 2 },
        { art: fox.idle, dy: 1 },
      ],
      outro: [{ art: fox.happyA, mouth: 'w' }, { art: fox.happyB, mouth: 'w', ticks: 2 }],
    },
    quote: 'I know a shortcut. Trust me.',
    petLines: [
      'Careful, I could get used to this.',
      'The tail floofs for you alone.',
      'Yip! I mean... how dignified.',
      'You found my secret soft spot.',
    ],
    idleLines: [
      'That bug went left. I saw it.',
      'Clever. Almost fox clever.',
      'I rearranged nothing. Probably.',
    ],
  },
  {
    id: 'penguin',
    name: 'Pebble',
    species: 'penguin',
    rarity: 'uncommon',
    season: 'Winter 2026',
    color: '#9fd4ff',
    stats: [68, 59, 26, 49, 37],
    eyes: { open: 'o', blink: '-', happy: '^' },
    mouth: { shut: 'v', open: 'O' },
    bits: ['*', '♪', '·'],
    idle: penguin.idle,
    moves: [
      glance(penguin.idle),
      times(3, [{ art: penguin.flapOut }, { art: penguin.idle }]),
      // Waddles over and back.
      [1, 2, 3, 2, 1, 0, -1, -2, -3, -2, -1].map(dx => ({
        art: dx % 2 === 0 ? penguin.leanLeft : penguin.leanRight,
        dx,
      })),
      // Goes for a slide on its belly.
      [
        { art: penguin.flapUp, dx: -2, ticks: 2 },
        ...[-4, -3, -2, -1, 0, 1].map(dx => ({ art: penguin.slide, dx, eyes: '^' })),
        ...[0, -1, -2, -3].map(dx => ({ art: penguin.slide, dx, eyes: '^' })),
        { art: penguin.flapUp, dy: 1 },
      ],
      // Finds a pebble. A good one.
      [
        { art: penguin.pebble, look: 1, ticks: 3 },
        { art: penguin.bow, ticks: 3 },
        { art: penguin.pebble, ticks: 2 },
        ...times(2, [
          { art: penguin.flapOut, eyes: '^' },
          { art: penguin.idle, eyes: '^' },
        ]),
      ],
    ],
    cuddle: {
      intro: [{ art: penguin.flapUp, dy: 1 }, { art: penguin.idle }],
      loop: [
        { art: penguin.flapUp },
        { art: penguin.flapOut },
        { art: penguin.flapUp },
        { art: penguin.flapOut },
        { art: penguin.leanLeft },
        { art: penguin.leanRight },
      ],
      outro: [{ art: penguin.bow, ticks: 3 }],
    },
    dance: {
      intro: [{ art: penguin.flapOut }, { art: penguin.idle }],
      loop: [
        { art: penguin.danceA, dx: -1, ticks: 2 },
        { art: penguin.danceB, dx: 1, ticks: 2 },
        { art: penguin.danceA, dx: -1 },
        { art: penguin.back },
        { art: penguin.danceB, dx: 1 },
        { art: penguin.flapUp, dy: 1 },
      ],
      outro: [{ art: penguin.bow, ticks: 3 }],
    },
    quote: 'I brought you a rock. It is a good rock.',
    petLines: [
      'Waddle dance! Waddle dance!',
      'You get my second best pebble.',
      'Flap flap! That is a hug.',
      'Best colony of two ever.',
    ],
    idleLines: [
      'I am dressed for the demo.',
      'Slide into the next task!',
      'Huddle up, it is chilly.',
    ],
  },
  {
    id: 'owl',
    name: 'Juniper',
    species: 'owl',
    rarity: 'legendary',
    season: 'Autumn 2026',
    color: '#ffe17a',
    stats: [91, 70, 9, 98, 41],
    eyes: { open: 'O', blink: '-', happy: '^' },
    mouth: { shut: ',', open: 'v' },
    bits: ['+', '.', '·'],
    idle: owl.idle,
    moves: [
      glance(owl.idle),
      [
        { art: owl.tilt, ticks: 4 },
        { art: owl.idle },
        { art: owl.tiltLeft, ticks: 4 },
      ],
      [{ art: owl.idle, eyes: '-O', ticks: 3 }, { art: owl.idle }],
      // Turns its head all the way round, twice.
      times(2, [
        { art: owl.idle, look: 1, ticks: 2 },
        { art: owl.headBack, ticks: 2 },
        { art: owl.idle, look: -1, ticks: 2 },
        { art: owl.idle },
      ]),
      // Takes off, hovers and lands.
      [
        ...times(2, [{ art: owl.flapA }, { art: owl.flapB }]),
        ...times(4, [{ art: owl.flyA }, { art: owl.flyB }]),
        { art: owl.flapB },
        { art: owl.fluff, ticks: 2 },
      ],
    ],
    cuddle: {
      intro: [{ art: owl.fluff, ticks: 2 }],
      loop: [
        { art: owl.fluff },
        { art: owl.idle },
        { art: owl.fluff },
        { art: owl.tilt, ticks: 2 },
        { art: owl.fluff },
        { art: owl.tiltLeft, ticks: 2 },
      ],
      outro: [{ art: owl.fluff, eyes: '-', ticks: 3 }],
    },
    dance: {
      intro: [{ art: owl.flapB }, { art: owl.flapA }],
      loop: [
        { art: owl.danceLeft, ticks: 2 },
        { art: owl.flapB },
        { art: owl.danceRight, ticks: 2 },
        { art: owl.flyA },
      ],
      outro: [{ art: owl.headBack, ticks: 2 }, { art: owl.fluff, ticks: 2 }],
    },
    quote: 'Who wrote this? Ah. It was you. Lovely.',
    petLines: [
      'Hoo-hoo! Most agreeable.',
      'My feathers are ruffled. Do continue.',
      'Wisdom says: more head scratches.',
      'A wise human knows where to pat.',
    ],
    idleLines: [
      'Read the error twice. Then once more.',
      'It is late. Even owls rest.',
      'Who? You. You have got this.',
    ],
  },
]

export const findAnimal = (text: string | null): Animal | undefined => {
  const wanted = (text ?? '').trim().toLowerCase()

  return ANIMALS.find(
    one =>
      one.id === wanted ||
      one.name.toLowerCase() === wanted ||
      one.species === wanted,
  )
}

const linesOf = (art: string): string[] => art.split('\n').slice(1)
const widthOf = (lines: readonly string[]): number =>
  Math.max(...lines.map(line => line.length))

/** The empty row just over its head while it rests. */
export const restRow = (animal: Animal): number => ART_ROWS - linesOf(animal.idle).length - 1

const fill = (line: string, mark: RegExp, chars: string): string => {
  let count = 0

  return line.replace(mark, () => chars[count++ % chars.length] ?? ' ')
}

const turn = (line: string, look: Step['look']): string => {
  if (look === -1) return line.replace(/ (@.*@)/, '$1 ')
  if (look === 1) return line.replace(/(@.*@) /, ' $1')

  return line
}

/** A pose as exactly ART_ROWS rows of ART_WIDTH columns. */
export const frameRows = (
  animal: Animal,
  pose: Step,
  eyes: string,
  mouth: string = animal.mouth.shut,
): string[] => {
  const lines = linesOf(pose.art)
  // Every pose starts where the idle one does, so only what moves moves.
  const centred = Math.floor((ART_WIDTH - widthOf(linesOf(animal.idle))) / 2)
  const left = Math.max(0, Math.min(centred + (pose.dx ?? 0), ART_WIDTH - widthOf(lines)))
  const rows = lines.map(line => {
    // The mouth goes first: an eye may be drawn as `@`.
    const face = fill(fill(turn(line, pose.look), /%/g, mouth), /@/g, eyes)

    return (' '.repeat(left) + face).padEnd(ART_WIDTH)
  })
  const blank = ' '.repeat(ART_WIDTH)
  for (let lift = pose.dy ?? 0; lift > 0 && rows.length < ART_ROWS; lift -= 1) rows.push(blank)
  while (rows.length < ART_ROWS) rows.unshift(blank)

  return rows
}

export const ticksOf = (steps: readonly Step[]): number =>
  steps.reduce((sum, one) => sum + (one.ticks ?? 1), 0)

/** The pose a run of them has reached; the last one once it is over. */
export const stepAt = (steps: readonly Step[], tick: number): Step | undefined => {
  let left = tick
  for (const one of steps) {
    left -= one.ticks ?? 1
    if (left < 0) return one
  }

  return steps[steps.length - 1]
}
