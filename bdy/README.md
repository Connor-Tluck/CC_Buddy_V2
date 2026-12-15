# bdy

An animated animal friend for Claude Code that sits to the right of the prompt.
Run `/bdy` to open a snowy selection screen with eight animals, each with its
own stats, art, idle movements, petting animation and lines.

## Try it

From the folder above this one:

    ./try-bdy

That loads the mod for one session. It needs the fullscreen layout
(`/tui fullscreen`).

| Type | To |
| --- | --- |
| `/bdy` | open the selection screen |
| `/bdy cat` or `/bdy Miso` | choose one directly |
| `/bdy pet`, or click your buddy | hearts and an animation, then it speaks |
| `/bdy off` | put it away |

On the selection screen: left and right to look, space to pet, Enter to choose,
Esc to close. Clicking works too.

## Turning it off

- In a session: `/bdy off`.
- Completely, if you used `./try-bdy`: start Claude with plain `claude`. Nothing
  was installed.
- Completely, if you installed it: `/plugin uninstall bdy@cc-buddy-v2`.

## It stays apart from /buddy

This mod has its own command, its own cell beside the prompt and its own saved
choice. It never reads or changes `~/.claude/cc-plugin-buddy` or any settings.
If the window has room for one buddy only, the built-in one keeps its place.

## Adding an animal

Add an entry to `ANIMALS` in `hooks/animals.ts`. Art is at most 18 columns by 5
rows, with `@` for each eye. Then run `claude plugin test bdy`.
