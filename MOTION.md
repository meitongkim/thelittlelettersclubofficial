# TLLC motion system

One small set of tokens and reusable pieces, shared by every page. Files: `motion.css` (tokens + components),
`scrapbook.css` (the components that use them), `js/motion.js` (a ~1 KB scroll helper, no libraries).

No animation library is used: everything is CSS transforms/opacity plus one IntersectionObserver. That kept
the pages light and avoids adding a framework on top of the site's tiny Preact runtime.

## Tokens (`:root` in motion.css)

| Token | Value | Used for |
|---|---|---|
| `--m-instant` | 90ms | presses, reduced-motion fades |
| `--m-fast` | 160ms | opacity changes, tooltips |
| `--m-base` | 240ms | hovers, lifts, filter transitions |
| `--m-slow` | 380ms | unfolding paper, flags, tape |
| `--m-reveal` | 560ms | content entering the viewport |
| `--m-stagger` | 90ms | delay per item in a sequence (`--i`) |
| `--m-ease-out` | cubic-bezier(.2,.8,.25,1) | settling |
| `--m-ease-in-out` | cubic-bezier(.45,0,.2,1) | travelling (envelopes) |
| `--m-ease-pop` | cubic-bezier(.2,.9,.3,1.35) | stickers and stamps (small overshoot) |
| `--m-ease-paper` | cubic-bezier(.3,.7,.2,1) | paper falling or unfolding into place |

## Reusable pieces

| Piece | How to use | What it does |
|---|---|---|
| Paper reveal | `data-reveal` (+ `style="--i: n"`), `data-reveal="pop"`, `data-reveal="tape"` | Rises/pops/presses in once when scrolled into view. Without JS, content is simply visible. |
| Sticker pop / stamp | `class="m-stamp"` inside a `[data-reveal]` | A postage stamp thuds onto a card after it appears (journey steps). |
| Polaroid lift | `class="m-polaroid" style="--rot: -3deg"` | Rests tilted; lifts and straightens on hover/focus, returns smoothly. |
| Folded insert / page turn | `class="m-fold is-open"` | Unfolds from a crease when shown (makers' journal, event details). |
| Envelope interaction | Postbox (`Postbox.dc.html`) and postcard (`Postcard.dc.html`) | Envelope slides out of the slot and unfolds (≈560ms); postcard folds into an envelope only after a confirmed save. |
| Lumi expressions | `.m-lumi` with `.m-lumi__base` + `.m-lumi__alt` inside a `.m-lumi-host` | Crossfades to a second pose on hover/focus (Lumi component `pose`). |
| Gentle loops | `class="m-sway|m-drift|m-bob|m-twinkle" data-loop` | Slow, small, transform-only; run only while on screen. |
| Floating heart | `.m-heart-host` + `img.m-heart` | One heart floats up on hover/focus (footer postbox). |
| Filter settle | `.m-settle` on re-mounted items | Items fade back in after a filter changes. |
| Parallax | `.m-parallax style="--px: 10px"` | Scroll-linked drift where the browser supports it natively (decor only). |

## Rules

- Animate `transform` and `opacity` only; every element keeps its space, so nothing shifts the layout.
- Decorative layers carry `m-deco` (`pointer-events: none`) and `aria-hidden="true"`; they never cover controls.
- `prefers-reduced-motion: reduce` → no loops, no reveals (content shown immediately), dialogs fade or appear instantly, the loader is skipped.
- Nothing waits for an animation: forms, links and dialogs work immediately; animations run alongside.
- The loader shows once per visit, closes when the page has loaded (0.7–2.4s) and never takes clicks.
- No success animation is ever shown for a form unless the server confirmed the data was stored.
- Not every scroll or route change animates: reveals happen once per element, and page changes are plain navigations.
