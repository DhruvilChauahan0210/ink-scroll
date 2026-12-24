---
name: explain-by-scrolling
description: Turn "explain how X works" into one web page that explains it as you scroll. A line drawing stays on screen, and scrolling runs it forwards and backwards, moves the camera in on each part and changes the numbers. The result is a single HTML file that opens anywhere. Use when someone asks for a visual, animated or interactive explanation of how something works (a machine, a body, a natural process, an algorithm, a protocol, their own system), a scrollytelling page or explainer, or types /explain-by-scrolling with a topic.
---

# Explain by scrolling

You make one page that answers one question. The reader scrolls; a drawing does the thing being explained, in time with the scroll; two or three sentences sit beside it. Scroll back and it runs backwards.

The person gets one HTML file, drawn with [svg-scroll-draw](https://github.com/DhruvilChauahan0210/ink-scroll). It needs no build.

`HERE` below is the full path of the folder this file is in.

## 1. Find the story

Do this before any code, and write it down in a few lines:

- **The question**, as somebody would ask it. "How does a lock know its key?" The last step answers it.
- **One thing to follow** all the way through: a puff of air, a letter in the post, one commit, one red blood cell. It is what makes a diagram into a story. It is the only thing drawn in the `--live` colour from beginning to end, or as close to that as the subject allows.
- **Five to nine steps.** Start with the whole thing as people know it from outside, go in, follow the one thing, come out again. Each step has one change that the reader causes by scrolling. A step in which nothing changes is a caption: take it out.
- **The surprise**: the fact most people get wrong. Give it a step of its own.

Then **look the facts up**. Every number and every claim about how it works needs a source you have opened, and its link goes in the footer. Never invent a number, and never make one up between two real ones without saying so there. If you cannot search, use only what is beyond doubt, and tell the person which facts are from memory. For somebody's own system, the source is their code: read it. For a tool you can run (git, a database, a compiler), run it in a scratch folder and draw what it really said, with its real names and numbers.

If the topic is too big for nine steps ("how the internet works"), pick the one question inside it that people would share, and say so.

**Things that cannot be seen** (code, protocols, money) need a body, and it has to behave like the real thing. A commit is a bead that keeps its colour when it is copied onto another string. A queue is people at a counter. Do not draw boxes with words in them and arrows between them: that is a slide. A sheet of paper with writing on it is fine when the thing is one (a file, a receipt, a recipe).

## 2. Draw it

Copy `HERE/template.html` to `<topic>.html` where the person wants it, and read it all: it is a small finished page about a lever. Change only the parts marked YOURS. Three finished ones are in `HERE/examples`; read the nearest to your subject, for how it tells the story and not for its look:

- `lock.html`: a mechanism, cut open and seen from two sides, with the words on the left
- `jet-engine.html`: a flow, with a camera that goes from a whole plane to one flame
- `rebase.html`: something that cannot be seen (git), given a body

Their small helpers differ from the template's: copy those from the template.

```js
const SHOTS = [[0, ALL], [1, ALL], [1.35, NEAR]];   // the camera: [step, [centre x, centre y, width, height]]
function draw(g, t) { … }                            // one moment: g = 2.4 is the third step, 40% through
```

- **`g` is the reader, `t` is the clock.** Everything being explained hangs on `g`. Only what never stops (water, flames, a spinning wheel) hangs on `t`.
- **`draw(g, t)` sets everything it changes, every time.** Keep nothing between frames. That is what makes it run backwards.
- What never moves is made once, outside `draw`. Groups are painted in the order they are made.
- `keyed([[1.1, 0], [1.7, 40]], g)` is a value that changes between two moments. `during(g, 2, 3)` is an opacity. `label`, `hatch`, `curve`, `poly`, `arc` and `ring` do what they say.
- `<i class="draw" data-draw="#id">` in a step draws the lines of that group as if by a pen. Use it for lines that show a path, a force or a connection. `style="top:20%;height:50%"` is the stretch of the step it takes, here from .2 to .7. `draw` may still fade the group. The library owns the dashes of those lines: do not dash them yourself.
- The last step must be over by `.7`: after that the sources come up over it.
- A subject that is taller than wide (a tree, a tower, a lock with its pins upright): `<body class="tall">` puts the words on the left.

**What makes the drawing good**

- **It has to be right.** Wheels turn by distance over radius, rods keep their length, a gas takes the room its pressure and temperature give it. Work out the geometry; never place things by eye frame by frame. Somebody who knows the subject will look.
- **The outline first**, bold; details thinner; shading (`hatch`) thinnest, and only on what has been cut through. Everything solid hides what is behind it: class `fill` (the colour of the paper) or `body` (a pale tone, so that metal does not look like air; with `live` or `second` it takes that colour). To fade a solid thing, give it the class `pale`: with opacity you would see through it.
- **Three colours**: ink, `--live`, and one more that means something (cold and hot, old and new, theirs and ours).
- **Move the camera for a reason**, about once a step, and let it stand still while the important thing happens. Fill the box: the part being explained should take up most of the picture.
- **Name parts once**, when they first matter, with `label`. Take the names away again. Words on a thing (a card, a page) have the class `print` and grow with it.
- **Numbers that change** go in the dials, at most three. They are the quickest way to show that something real is happening.

**What makes it look like its subject.** Choose the paper, the ink, the accent and the typeface from the subject's own world, and be able to say why: a cockpit typeface for a jet engine, a sheet of graph paper for a wave. Do not keep the template's, and do not take the jet engine's. No gradient behind the page, no glow, no cards, no icons, no small capitals over the headings.

**The words.** The first heading asks or names; the others say what happens ("Ten go round", not "Step 4: bypass"). Under it at most 45 words, better 30, for a curious fourteen-year-old. No word the reader has not met, unless the drawing shows it at that moment. Talk about what is on the screen now.

## 3. Look at it

```sh
node "HERE/scripts/look.mjs" lock.html                 # every step on a laptop, a phone and in the dark
node "HERE/scripts/look.mjs" lock.html --at 2.4,5.5    # and these moments, large (--dark, --size 390x844)
```

It needs Node 22 and the Chrome, Edge, Brave or Chromium already on the computer; nothing is installed. It takes about ten seconds, writes to `explain-out/` (or `--out`), and marks what is wrong with ✗, and what may be with a question mark. Fix every ✗.

**Then open the pictures.** You cannot judge a drawing you have only read, and the ✗ list does not know what a lock looks like. Ask, in this order:

1. Cover the words. Does each picture still show what happens?
2. Would a stranger name the thing in the first picture?
3. Is anything floating, cut off, see-through where it should be solid, or lying on something else?
4. Is every picture different from the one before it? And in `between.png`, does each step turn into the next, or do two drawings lie on top of each other for a moment? If they do, let one go before the other comes.
5. On the phone: is the part being explained still large enough? If not, give that shot a third entry in `SHOTS`, a box for narrow screens.
6. Does a number on the page disagree with another, or with its source?

Expect three or four rounds. Look at the large pictures of the steps you find hardest, not only the sheet. The script has scrolled the page down and back for you; if you have a browser, do it yourself too, slowly and fast.

## 4. Hand it over

Show the picture of the step that explains the most, give the path of the file, and say in a line each: what the reader follows, what you simplified, and which facts have no source, if any.

It opens with a double click, and any static host will serve it: it is one file, with the library from jsDelivr and a font from Google Fonts. In a project that has svg-scroll-draw, put it in the public folder. If the library cannot load, the words are there without the drawing; with reduced motion each step is one still picture, the moment in its `data-still`.

## Do not

- Draw a real brand, logo or named person. Draw the thing itself.
- Explain how to make a weapon, defeat a security product or hurt somebody.
- Take the scroll over: no snapping, no pinned library, no slowed wheel. The page scrolls as every page does.
