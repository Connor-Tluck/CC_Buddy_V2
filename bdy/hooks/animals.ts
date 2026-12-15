// Every animal: its card, its art and what it says.
//
// Art rules: at most 18 columns by 5 rows, single-width characters only, and
// `@` stands for an eye, so blinking and happy faces come for free.

export const ART_WIDTH = 18
export const ART_ROWS = 5

export const STAT_NAMES = ['debugging', 'patience', 'chaos', 'wisdom', 'snark'] as const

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
  /** Characters that float up among the hearts. */
  bits: readonly string[]
  idle: string
  /** Little things it does by itself, each a run of frames. */
  moves: readonly (readonly string[])[]
  /** Loops while it is being petted. */
  pet: readonly string[]
  quote: string
  petLines: readonly string[]
  idleLines: readonly string[]
}

export const STARS = { common: 1, uncommon: 2, rare: 3, legendary: 4 } as const

const r = String.raw

const bear = {
  idle: r`
(")-----(")
 / @ _ @ \
 \  (ω)  /
 (,,)-(,,)`,
  earLeft: r`
(')-----(")
 / @ _ @ \
 \  (ω)  /
 (,,)-(,,)`,
  earRight: r`
(")-----(')
 / @ _ @ \
 \  (ω)  /
 (,,)-(,,)`,
  wave: r`
(")-----(")
 / @ _ @ \(,,)
 \  (ω)  //
 (,,)-----`,
  flopA: r`
(")-----(")--..
 / @ _ @ \     '.o
(,,)(ω)(,,)____,,)`,
  flopB: r`
(')-----(')--..  o
 / @ _ @ \     '.'
(,,)(ω)(,,)____,,)`,
}

const axolotl = {
  idle: r`
   (    )
}~(______)~{
}~(@ .. @)~{
  ( .--. )
  (_/  \_)`,
  gills: r`
   (    )
~}(______){~
~}(@ .. @){~
  ( .--. )
  (_/  \_)`,
  step: r`
   (    )
}~(______)~{
}~(@ .. @)~{
  ( .--. )
  (_/ \_/)`,
  wiggleA: r`
  (    )
\~(______)~/
\~(@ .. @)~/
  ( \__/ )
  (_/  \_)`,
  wiggleB: r`
    (    )
/~(______)~\
/~(@ .. @)~\
  ( \__/ )
  (_\  /_)`,
}

const cat = {
  idle: r`
 /\___/\
( @   @ )
(  =^=  )
(")___(")_/`,
  tail: r`
 /\___/\
( @   @ )
(  =^=  )
(")___(")_,`,
  tailUp: r`
 /\___/\
( @   @ )  )
(  =^=  ) /
(")___(")/`,
  ear: r`
 /\___,-
( @   @ )
(  =^=  )
(")___(")_/`,
  kneadA: r`
 /\___/\
( @   @ ) ~
(  =w=  )  )
(,)___(")_/`,
  kneadB: r`
 /\___/\
( @   @ )  ~
(  =w=  ) (
(")___(,)_/`,
}

const dog = {
  idle: r`
  .-----.
 /| @ @ |\
 \|  Y  |/
   \_-_/
  (_)-(_)_/`,
  ears: r`
  .-----.
--| @ @ |--
  |  Y  |
   \_-_/
  (_)-(_)_/`,
  wag: r`
  .-----.
 /| @ @ |\
 \|  Y  |/
   \_-_/
  (_)-(_)\_`,
  happyA: r`
  .-----.
--| @ @ |--
  |  Y  |
   \_U_/   /
  (_)-(_)_/`,
  happyB: r`
  .-----.
 /| @ @ |\
 \|  Y  |/
   \_U_/
  (_)-(_)\__`,
}

const bunny = {
  idle: r`
  (\   /)
   \\_//
  ( @ @ )
 ( > x < )
o(")___(")`,
  earLeft: r`
       /)
 ,-\__//
  ( @ @ )
 ( > x < )
o(")___(")`,
  earRight: r`
  (\
   \\__/-,
  ( @ @ )
 ( > x < )
o(")___(")`,
  nose: r`
  (\   /)
   \\_//
  ( @ @ )
 ( > v < )
o(")___(")`,
  hop: r`
   \\_//
  ( @ @ )
 ( \ v / )
o(")___(")
   .   .`,
}

const fox = {
  idle: r`
 /\     /\
/  \___/  \
\  @   @  /
 \_  v  _/
   \___/__,~`,
  tail: r`
 /\     /\
/  \___/  \
\  @   @  /
 \_  v  _/ ~
   \___/__/`,
  ear: r`
 /\     __
/  \___/  \
\  @   @  /
 \_  v  _/
   \___/__,~`,
  happyA: r`
 /\     /\
/  \___/  \   ,
\  @   @  /  /)
 \_  w  _/  //
   \___/___/'`,
  happyB: r`
 /\     /\
/  \___/  \
\  @   @  / ,--,
 \_  w  _/ //--'
   \___/___/'`,
}

const penguin = {
  idle: r`
   .---.
  / @ @ \
 /|  v  |\
 \|     |/
  '^^-^^'`,
  flapLeft: r`
   .---.
  / @ @ \
--|  v  |\
  |     |/
  '^^-^^'`,
  flapRight: r`
   .---.
  / @ @ \
 /|  v  |--
 \|     |
  '^^-^^'`,
  danceA: r`
  .---.
 / @ @ \  /
--|  v  |/
  |     |
  '^^-^^'`,
  danceB: r`
    .---.
\  / @ @ \
 \|  v  |--
  |     |
  '^^-^^'`,
}

const owl = {
  idle: r`
  ,_____,
  ( @,@ )
 /)     (\
 \)_"_"_(/
 ---"-"---`,
  tilt: r`
    _____,
  ,( @,@ )
 /)     (\
 \)_"_"_(/
 ---"-"---`,
  wink: r`
  ,_____,
  ( -,@ )
 /)     (\
 \)_"_"_(/
 ---"-"---`,
  flapA: r`
  ,_____,
\\( @,@ )//
 \)     (/
  )_"_"_(
 ---"-"---`,
  flapB: r`
  ,_____,
  ( @,@ )
//)     (\\
/ )_"_"_( \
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
    bits: ['*', '*', '·'],
    idle: bear.idle,
    moves: [
      [bear.earLeft, bear.idle, bear.earLeft],
      [bear.earRight, bear.idle, bear.earRight],
      [bear.wave, bear.wave, bear.idle, bear.wave, bear.wave],
    ],
    pet: [bear.flopA, bear.flopB],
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
    bits: ['°', 'o', '·'],
    idle: axolotl.idle,
    moves: [
      [axolotl.gills, axolotl.idle, axolotl.gills],
      [axolotl.step, axolotl.step, axolotl.idle, axolotl.step],
    ],
    pet: [axolotl.wiggleA, axolotl.wiggleB],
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
    bits: ['♪', '~', '·'],
    idle: cat.idle,
    moves: [
      [cat.tail, cat.idle, cat.tail],
      [cat.tailUp, cat.tailUp, cat.idle, cat.tailUp],
      [cat.ear, cat.idle, cat.ear],
    ],
    pet: [cat.kneadA, cat.kneadA, cat.kneadB, cat.kneadB],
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
    bits: ['!', '*', '·'],
    idle: dog.idle,
    moves: [
      [dog.wag, dog.idle, dog.wag, dog.idle, dog.wag],
      [dog.ears, dog.idle, dog.ears],
    ],
    pet: [dog.happyA, dog.happyB],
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
    bits: ['+', '"', '·'],
    idle: bunny.idle,
    moves: [
      [bunny.nose, bunny.idle, bunny.nose, bunny.idle, bunny.nose],
      [bunny.earLeft, bunny.earLeft, bunny.idle],
      [bunny.earRight, bunny.earRight, bunny.idle],
    ],
    pet: [bunny.idle, bunny.hop],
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
    bits: ['*', '~', '·'],
    idle: fox.idle,
    moves: [
      [fox.tail, fox.idle, fox.tail, fox.idle],
      [fox.ear, fox.idle, fox.ear],
    ],
    pet: [fox.happyA, fox.happyB],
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
    bits: ['*', '♪', '·'],
    idle: penguin.idle,
    moves: [
      [penguin.flapLeft, penguin.idle, penguin.flapLeft],
      [penguin.flapRight, penguin.idle, penguin.flapRight],
    ],
    pet: [penguin.danceA, penguin.danceB],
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
    bits: ['+', '.', '·'],
    idle: owl.idle,
    moves: [
      [owl.tilt, owl.tilt, owl.tilt, owl.idle],
      [owl.wink, owl.wink],
    ],
    pet: [owl.flapA, owl.flapB],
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

/** A frame as exactly ART_ROWS rows of ART_WIDTH columns, standing on the floor. */
export const frameRows = (animal: Animal, art: string, eye: string): string[] => {
  const lines = linesOf(art)
  // Every frame starts where the idle one does, so only what moves moves.
  const centred = Math.floor((ART_WIDTH - widthOf(linesOf(animal.idle))) / 2)
  const left = Math.max(0, Math.min(centred, ART_WIDTH - widthOf(lines)))
  const rows = lines.map(line =>
    (' '.repeat(left) + line.replace(/@/g, eye)).padEnd(ART_WIDTH),
  )

  while (rows.length < ART_ROWS) rows.unshift(' '.repeat(ART_WIDTH))

  return rows
}
