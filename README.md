# CC Buddy V2

An animated animal friend for [Claude Code](https://claude.com/claude-code) that
sits to the right of your prompt. Run `/bdy`, pick one of eight animals from a
snowy selection screen, and it will wander, hop, talk, dance and enjoy being
petted while you work.

## Meet the buddies

<p align="center">
  <img src="images/bear.svg" width="270" alt="Nimbus the polar bear, common">
  <img src="images/axolotl.svg" width="270" alt="Pip the axolotl, rare">
  <img src="images/cat.svg" width="270" alt="Miso the cat, common">
  <img src="images/dog.svg" width="270" alt="Waffles the dog, common">
  <img src="images/bunny.svg" width="270" alt="Clover the bunny, uncommon">
  <img src="images/fox.svg" width="270" alt="Ember the fox, rare">
  <img src="images/penguin.svg" width="270" alt="Pebble the penguin, uncommon">
  <img src="images/owl.svg" width="270" alt="Juniper the owl, legendary">
</p>

Each has its own cuddle, its own dance and tricks of its own: Nimbus nods off,
Pip blows bubbles, Miso knocks a cup off the desk, Waffles chases its tail,
Clover nibbles a carrot, Ember dives into the snow, Pebble slides on its belly
and Juniper turns its head all the way round.

## Install

You need a recent [Claude Code](https://code.claude.com/docs/en/setup) (tested
with 2.1.348) and a terminal about 100 columns wide or more.

In your terminal:

```sh
claude plugin marketplace add Connor-Tluck/CC_Buddy_V2
claude plugin install bdy@cc-buddy-v2
```

Then start a new `claude` session and type:

```
/tui fullscreen
/bdy
```

Buddies only show in the fullscreen layout, which is what the first line turns on.

### Try it without installing

This loads the buddy for one session and leaves your setup alone:

```sh
git clone https://github.com/Connor-Tluck/CC_Buddy_V2.git
cd CC_Buddy_V2
./try-bdy
```

### Update or uninstall

```sh
claude plugin marketplace update cc-buddy-v2
claude plugin update bdy@cc-buddy-v2

claude plugin uninstall bdy@cc-buddy-v2
```

## Use

| Type | To |
| --- | --- |
| `/bdy` | open the selection screen |
| `/bdy cat` or `/bdy Miso` | choose one directly |
| `/bdy pet`, or click your buddy | pet it: a cuddle with hearts, then it speaks. Pet it again and it dances |
| `/bdy off` | put it away |

On the selection screen, use left and right to look, space to pet, Enter to
choose and Esc to close. Clicking works too.

It is separate from Claude Code's built-in `/buddy` and never changes it. If the
window only has room for one, the built-in buddy keeps its place.

## Add an animal

1. Add an entry to `ANIMALS` in [`bdy/hooks/animals.ts`](bdy/hooks/animals.ts).
   Art is at most 18 columns by 5 rows at rest (6 in motion), with `@` for each
   eye and `%` for the mouth. Each move is a list of poses that can shift, hop,
   look around and be held for as long as you like.
2. Run the tests: `claude plugin test bdy`.
3. Redraw the pictures above: `node scripts/make-images.mjs` (Node 22.18 or
   later), and add the new one to this README.
