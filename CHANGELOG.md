# Changelog

## 1.33.3

- **A materials table.** Every material choice — the object, each added object, each cannon's
  shots — is a list of names with a table button beside it: density, bounce and stiffness for
  every material, the chosen one in bold. Under the choice, its properties line by line, and on
  a floor its grip and bounce there. "Set the mass from this material" is on added objects too.
- **Floats settle.** A body floating at a surface stops bobbing within a few seconds: the waves a
  bob would make carry its energy away, counted with fluid resistance in the energy books. A
  5.36 kg ball in water is still after about 3.5 s.

## 1.33.2

- **A bouncing object comes to rest.** Each bounce is lower by e², and once the rebound is too slow
  to leave the ground the object settles. Rubber dropped 3 m on the planet stops after about 10 s.
  On a heavier planet it settles sooner, the same way.

## 1.33.1

- **Home follows.** The first press fits the object on screen; the second keeps the camera on it,
  at that zoom, until Home is pressed again. Zooming while following keeps following.
- **Growing the planet.** The camera follows the second mass as it swings underneath, pulls back
  from there as it grows, and comes back in to the object at its own scale. Step 3 opens, and
  resets, on the object with the surface near the bottom of the screen.
- **The mass unit.** Picking a unit says what the number in the box is in: 100 with "thousand t"
  is 100,000 t. A box being typed in is no longer disturbed by the screen redrawing. Masses on the
  drawing read in the same units as the box.
- **Step 2's objective** is met when gravity draws the two together at all, or they touch — the
  big one need not visibly move.
- **Dragging the object on step 3** before pressing Play sets its drop height, up to 100,000 km.
- The view width after a zoom shows at the bottom of the drawing, rounded.

## 1.33.0

### Objectives on every step

- **Step 3:** Bounce it higher than 1 m. (h₂ = e² · h₁). Raise the drop or change the material.
- **Step 4:** Make it slide down the slope on its own. (tan θ = μₛ)
- **Step 5:** Make it float. (F_b = ρ · V · g)
- **Step 6:** Hit another object with it. (m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′). Only a hit you sent it
  into counts: a push, a starting speed or the controls.

The objective card has a ✕ that puts it away for that step. Going from step 1 to step 2 for the
first time sets the push, its duration and the starting speed to 0.

### Bounce depends on both materials

Each material has its own bounce against something rigid and its stiffness. In an impact the
softer side takes most of the squash, and only what is squashed loses energy:
1 − e² = w₁(1 − e₁²) + w₂(1 − e₂²), with each side's share going as 1/E. A rubber ball bounces
the same on any hard floor; a steel ball rings on steel and thuds on wood or ice. The floor, the
planet (rock until a material is chosen) and walls all bounce by their material.

### Friction and bounce table

A table button beside the floor's material lists μs, μk and e on that floor for every solid
material, with the ones on the bench in bold. The tilt now sits at the top of the surface panel.

## 1.32.0

### Objectives on steps 1 and 2

Step 1 has an objective too — **Get the mass to move.** — met by a push or a starting velocity,
with **F = m · a** behind the lightbulb. Step 2's reads **Get both masses to move, without
pushing.**, with **F = G · m₁ · m₂ / r²**; a push still cannot meet it, because it also needs the
gravitational pull. A met objective turns the card green, with "✓ Done", for four seconds before
it is put away.

## 1.31.1

### A short objective

Step 2's objective is one line, "Get the masses to move.", with a lightbulb icon that shows the
formula and nothing else: F = G · m₁ · m₂ / r². The worked numbers and notes that 1.31.0 put
behind a Hint button were more than an objective should carry.

## 1.31.0

### Masses in a unit you can read

Large masses showed as "1.00 × 10⁷", which the box could not read back — editing it turned it
red — and the object stopped at ten million kilograms. Every mass box (the object, the second
mass, objects added on the bench) now has a unit list beside it: g, kg, t, thousand t, million t,
billion t, trillion t. The rule is one sentence: **what you type is in the unit shown, unless you
type a unit with it.** "100" in a tonnes box is 100 t; "100 kg" is 100 kg anywhere; "3 million t",
"1,000,000", "1e9" and "1.00 × 10⁷" all read. After each entry the box picks the unit that reads
best — up at ten thousand for kg and t, at a thousand once the unit is a word — so a million
kilograms comes back as "1,000 t". To come back down, pick a smaller unit (the same mass, said
differently), type a fraction (0.1 t is 100 kg), or type the unit. A value past the limits is
clamped and shown, never left red. Every number box reads the "× 10ⁿ" form now, and thousands
separators.

All masses go up to 10²⁷ kg, so both masses can be raised as far as the objective needs.

### The objective, and a hint

Step 2's objective says what it tests: get the two masses moving towards each other on their own,
changing only their masses or the distance between them. A **Hint** button opens F = G·m₁·m₂/r²
with the numbers on the bench worked through, and the point of it: double a mass and the pull
doubles, halve the distance and it is four times as strong.

### Step 3 opens on the planet

Arriving on step 3 — after the growth, or from the step list — and pressing Reset there show the
planet's curve across the bottom of the screen with the object on top, wide enough that the sag is
about six per cent of the view. The growth's last quarter settles on that same view, so there is no
jump. Home still frames the object tightly. On steps 4–6 Reset keeps the floor in view at the
object's scale.

## 1.30.0

### The planet is the right shape at every zoom

A planet too big to fit on screen as a circle was drawn as a parabola whose highest point was the
middle of the view. A wheel zoom moves the view towards the pointer, so the drawn top drifted away
from the real one and the object — sitting on the real top — appeared to lift off the ground once
the grid passed about 100 km. At larger zooms the parabola was badly wrong, and it jumped to the
true circle the moment the whole planet fitted.

The surface is now sampled across the view from the planet's own centre, top and far edge both,
with the exact limb added where it is on screen and the sag at each point computed as
dx² / (R + √(R² − dx²)) so it stays accurate at a millionth of a metre. The outline is stroked
only where it is on screen. From the first grid square to the whole Earth it is one continuous
picture. Thousands of kilometres read "6,371 km" rather than "6.37 thousand km".

### Room to see the ball grow

The growth framing measured "high in the frame" in view widths, which on a wide desktop view put
the object at or past the top edge. It now keeps the object about a third of the view's height
from the top, so there is sky and at least a grid square above it throughout.

### The height and the sag flash on step 3

They were already on screen during the growth, so by step 3 they no longer counted as new. Things
that appear during the growth are held back from the flash until the step they belong to, and the
height counts as new once it is a height above a world.

## 1.29.0

### An objective on step 2

In interactive mode, step 2 shows its objective under the menu and the ✕: make both masses
heavier until they start to move towards each other. It turns into a tick when they are closing
at more than 10 cm/s with a gravitational pull above 0.01 m/s² — so a push cannot finish it —
and is put away four seconds later. The old completion test (centres within 3.5 m) could not be
met with the 8.6 m boulder, so the step's hint banner never closed either; both use the new test.

### New buttons flash

When a step adds a button — the + and the globe on step 2, the word under the line on step 4,
the word above it on step 5, the controller on step 6 — it pulses three times. Nothing flashes
the first time the overlay draws, and the delete button, which comes and goes with every
selection, never does. With reduced motion it is a steady outline instead.

## 1.28.0

### You can see what things are made of

The ground, a liquid underfoot, the planet under them and every wall carry a faint tone of their
material — wood a little browner, steel bluer, ice paler, glass teal, water blue, honey amber,
oil olive. The tones are drawn from the theme's own greys and have their own dark-mode values, so
two walls side by side can be told apart without the scene turning colourful. Before step 4,
where no material is on offer, the ground stays neutral. Exports carry the tones.

### The growth pulls back

The view widens with the growing ball — three radii across, up to sixty times the starting
width — so the whole ball stays in shot until it is far wider than the screen and reads as a
curved horizon. Over the last quarter it eases back, and step 3 opens on the object at its usual
size.

## 1.27.0

### Solid, fluid or nothing underfoot

"What the world is made of" is two choices: first **Solid**, **Fluid** or **Vacuum**, then which
one. Solid is a floor made of a material, with friction worked out per object. Fluid is water,
honey, glycerol or oil: no floor and no friction, so buoyancy in the fluid above and the fluid
below can be compared. Vacuum takes the planet away; tapping the background offers the same
choice to bring it back. Solids appear from step 4, fluids from step 5.

The **tilt** lives in the surface panel, where tapping the ground finds it, snaps to level near
the middle, and has a **Level** button. It is hidden when the world underfoot is a liquid.

### The words by the line are buttons

From step 4 the word under the surface line names what the ground is made of — **Wood ▾** — and
from step 5 the word above names the air. The ▾ says it can be changed, a hover says how, and a
tap opens the panel. They follow the line as the view moves.

### The sag, and the small print

The planet's surface line and its label are drawn over the grid rather than under it. The long
"radius …, sag across this view …" sentence is a chip, **Earth · sag 1.32 µm**, that explains
itself when tapped. It, the words by the line and "grid: 1 m" sit in one column 12 px from the
edge, sized in screen pixels, so they line up on a phone and on a desktop. The sag picks sensible
units (mm, µm, nm).

### Grow a planet from a boulder

Step 2 has a **globe button** beside the +. The second mass starts at **1,000 tonnes**, 8.6 m
across (rock), 10 m away. The growth takes about eight seconds — a second and a half to swing
underneath, then a steady six and a half, every tenfold step taking the same time — with the mass
counting up in tonnes ("35.3 million t", "2.79 × 10¹⁷ t") and the radius in metres and kilometres.

### Steering on a phone

The playground has a **controller button** beside the +. On a computer it offers the arrow keys;
on a phone, a nearly see-through **joystick** for the left or right hand, in the bottom corner,
moved in clear of the view buttons. It steers in proportion to how far it is pushed. The hand is
remembered on the device and kept out of share links.

### The guide

New tasks for full screen, growing a planet, tilting the ground, taking the planet away and the
joystick; friction, fluids and driving rewritten to how the bench works. On the page its four
sections fold to their headings, and a search opens the ones with matches.

## 1.26.0

### Friction comes from both materials

A friction coefficient belongs to a pair of materials — "steel on steel, 0.74" names both sides of
the contact. The floor has a material of its own (asphalt, dry concrete, wood, steel, glass or
ice), every wall has one, and every object has one. μ is looked up for the pair actually touching,
so a rubber ball and a steel block on the same steel floor slide differently.

Pairs with a published figure use it. Pairs nobody publishes — lead on asphalt, polystyrene on
ice — get an estimate from the two materials, marked *estimated*: there is no law that builds a
pair's μ from its parts. The surface panel lists μ for each material on the bench. Advanced keeps
**Custom μ**, with its two sliders.

Saves and links from before keep exactly the friction they had: a bench with μ but no material
opens as Custom μ, and an old wall keeps its own μ ("As saved") until a material is chosen. The
rover level is pinned to the numbers it was tuned against. New benches and new walls are wood.

## 1.25.0

### Above the line, and below it

Only a thin band around the surface line counted as the surface: tap above it and you got the air,
on it the surface, and a finger's width below it the air again. The line and everything below it
are now one thing — what the object stands on, or falls into — and tapping anywhere there opens it.
Its panel is named for what is actually down there ("Water", "Solid ground") and starts with *what
the world is made of*, so the water can be changed from the water. The air's panel is now about the
air alone.

Where the world is a liquid, the line that counts is the top of the liquid rather than the bed
beneath it, so tapping into the water no longer counts as tapping the air.

### Named either side of the line

From the fluid step on, the drawing says what is on each side of the surface line, at its left
edge: **Air** just above it, **Water** — or **Solid ground** — just below. The words are sized in
screen pixels: the drawing is scaled to fit the screen, and a word sized for the drawing came out
under five pixels tall on a phone.

## 1.24.0

Walls and cannons work like everything else on the bench.

### Select them, see them selected, move them

A wall or a cannon now selects on a tap, exactly as an object does: it lights up — a glow under the
wall, a ring round the cannon — and raises the same buttons beside it: Properties, and the four-way
move handle. Drag the handle and it moves, the wall as one piece with its length and curve intact.
The red bin at the top centre takes the selected one away. Anything that can be selected now shows
that it is, which is what makes the next tap something other than a guess.

### One cannon at a time, with a name

A selected cannon opens only its own panel — a name, muzzle speed, angle, how often it fires — not
a panel of every cannon's every slider. Its position is the handle's job, so the position sliders
are not in it; what the shot is made of is folded below, from Advanced up. Name a cannon and the
name heads its panel and its row.

### Walls you can bend back to straight

The curve slider wrote to the bench on every pixel, which rebuilt the slider while it was being
dragged — so it stuck and jumped, and exactly straight was a matter of luck. It now shows the curve
as it moves and commits on release, settles on straight within a few percent of the middle, and a
Straight button does it in one press.

### A bin per item, and room around the buttons

Every wall, cannon and object in a list has its own bin, so taking one away no longer means Clear
all or a button labelled Remove. The list starts clear of the buttons above it, where Clear used to
sit against the first wall.

Removing an earlier item keeps the selection on the same one, rather than moving it to the next
along or leaving a delete button for something already gone.

### And a trap now guarded

Moving a block of code into its own function produced `return` followed by a comment running over
a line break — which JavaScript reads as `return;`, so the cannon's advanced panel would have
silently disappeared from the sidebar. A test now scans the code for the pattern.

## 1.23.0

The security baseline from the skill (r12), applied.

### A content security policy

`index.html` now declares what the page may load and run: its own files, and nothing from anywhere
else — no inline scripts, no frames, no plugins, no form posts. GitHub Pages cannot send headers, so
it is a meta tag, placed before every stylesheet and script it governs. Styles keep `'unsafe-inline'`
because the drawing sets style attributes; scripts do not.

Checked by opening everything with the policy in force: all six steps run, an example loaded, every
page, both kinds of share (a link opened, a project saved), all four exports — SVG, PNG, CSV and
print — the four footer panels, and Interactive with its panel and view buttons. No violations.

### No markup from strings

`el()` had an `html` attribute that turned any string into live markup. Nothing in the app used it,
which is exactly when to take it away: it now throws. `el()` also drops a `javascript:` or
`vbscript:` address from a link, so a link built from data can never run code, and adds
`rel="noopener noreferrer"` to anything that opens a new tab. A hostile project file — markup in the
mass, a script tag for a shape, a `javascript:` address for a material — loads as a default sphere
of rubber.

### Reporting, publishing, withdrawing

`SECURITY.md` says how to report a problem privately, how changes are published and how to take a
bad version down. The tests now run on GitHub on every push, and the skill's
`tests/security.test.js` runs with the rest — six checks, all passing. Imprint & privacy has a line
on reporting.

## 1.22.0

### "Moving at" means now

An added object's position and velocity were start values only. Set "moving at" to zero while the
bench was running and the object carried on at its old speed, under a slider reading 0 — which
looks exactly like a reading the app is calculating and will not let you change. They take effect
on the running object at once now, as the height box and the drag handle already did, and are still
written as the start so a reset agrees with them.

Added objects also had no material: the physics borrowed a default while the panel's material list
came up blank, and the bounce note beside it described a pair of materials that were not on the
bench. A new object is rubber, visibly.

### Delete an object you added

A red button with a bin, top centre, while an added object is selected. Not on the object and not
among its satellites, where a destructive button would sit under the thumb that is placing or
pushing the thing. The main object is never offered, because every step is about it.

### Panels and messages stay off the timeline

The panel was fixed to the window, and the bottom of the window is the timeline — so it came up
over Play, Step and Reset. It is placed inside the drawing's own area now, which ends where the
timeline begins. The toast and the "you found something" card sit above the timeline and any
graph strip, measured, rather than a fixed distance from the bottom.

## 1.21.0

Four things from testing Interactive on a phone and a desktop.

### Pan, zoom and home are always on screen

Each of them had a gesture — drag the background, pinch, double-tap — and every gesture is
invisible. A reader who had not been told had a drawing they could not move, and a mouse has no
pinch at all. They are buttons now, down the right-hand side above the graphs button.

**Pan** is a toggle: while it is on, every drag moves the view, including one that starts on an
object — a crowded bench has nowhere empty to start a background drag. **Home** fits the bench and
then holds that framing, rather than handing the camera back to the automatic re-fitting that pins
the object to the middle. And **the scroll wheel zooms**, about the point under the pointer — in
Interactive only, because on the page layout the wheel scrolls the page and a drawing that
swallowed it would trap the reader halfway down. Firefox reports a wheel notch in *lines* rather
than pixels; converting first stops the same wheel zooming thirty times slower in one browser.

### A plus for whatever this step can add

Beside the step button, holding everything that can be put on the bench at this step: **another
mass from step two**, objects from the fluid step, walls and cannons on the playground. On the first
step there is nothing to add, so the button is not drawn. It replaced the adds that were the top of
the menu, because adding is what people do most and the menu is what they open least.

Masses could not be added before step five at all. Each added object now remembers the earliest
step it belongs to, so a mass added at step two stays on every step after. The bench's own extra
ball keeps the meaning it always had — the fluid step onwards — because letting it into step two
would have put a third, uninvited body beside the two masses that step is about. One function now
answers "which objects are on the bench here" for the world, the sidebar and the structural key, so
they cannot disagree.

### The graphs button is a graph

It was the character U+25A6 — a square with a grid in it — which on a phone renders as a plain
square, and a plain square beside a timeline reads as Stop. All the corner icons are now line
drawings in the current colour, which say the same thing on every device.

### The height is under the buttons, and you can type it

The drawing printed the selected object's height in its top-left corner, which in Interactive is
exactly where the level button sits. It is a box under the corner buttons now, and an input: type a
height and the object moves there — at the start or mid-run, as the drag handle beside it does —
and drag it by the handle and the number follows. Enter commits explicitly rather than relying on
the blur that follows it.

Dragging was also storing the object's *centre* height where the bench stores the gap beneath it,
so every drag lifted the object by its own radius on the next rebuild and the box disagreed with
the field it edits. Fixed.

## 1.20.1

### How to use sits after the last rule

The step bar read *1–7 | Examples · How to use · Things to find*: the guide sat in the middle of the
subject's own tabs. It now reads *1–7 | Examples · Things to find | How to use* — the tab about the
app last, behind its own rule (`stepper__step--about`), as the Detronics skill's r14 asks. The
"Examples" how-to no longer says it is at the right-hand end of the bar.

## 1.20.0

### Each object opens its own settings

Tapping a second object opened the **first** object's panel. Changing the mass there changed the
first object, while the one you had tapped sat unchanged on the bench — the worst kind of bug,
because it looks like it worked.

The cause is that the two are held differently: the main object in named parameters, the extras in
a list. "The object" meant the main one wherever it was asked for. The per-object editor already
existed inside the sidebar's list and simply was not reachable on its own; it is now what the sheet
builds, so there is still exactly one set of fields rather than two to keep in step.

The heading carries the number — **Object 2 · Sphere · 3.00 kg** — because two identical headings
over two different objects is the confusion the panel exists to clear up. It also keeps up while
you type: the panel is left alone mid-edit so nothing is pulled out from under the caret, but its
title is now rewritten in place, which it was not.

And an extra object has no **Force** button. The push is the main object's — it is the force this
bench applies, and there is one of it. An extra object is given motion through its own starting
velocity, in the panel above, so a Force button there would have opened an empty card.

## 1.19.0

### The camera cannot be outrun

1.18.0 followed at one fixed rate once the object left the dead zone, and a fast object simply
outran it and left the screen. There are three bands now, and the behaviour is in how they meet:

- **The dead zone** — the camera does not move at all. This is what lets you see a thing accelerate.
- **Between the zone and the edge** — it follows, gently at first and harder the further out, the
  rate rising with the *square* of how far through the band the object has travelled. Linear felt
  like the camera deciding to chase; this feels like it noticing.
- **The edge** — the object is not permitted past it. Holding it there means the camera moves
  exactly as fast as the object does, which is the right behaviour arrived at from the geometry
  rather than written as a special case.

Measured on a phone at 6 m/s: the object settles about three-quarters of the way across a 375 px
stage and stays there. Driven with an object moving 3 m per frame in a 10 m window — and with a
teleport — it never passes the edge.

### Reset brings the view back

Reset puts the experiment back to its starting position, and the view stayed wherever the follow
had carried it: an empty patch of grid, with the objects somewhere off to the left. The bench being
reset is exactly the moment to frame the bench.

## 1.18.0

A camera that lets things move, a close button that closes, and the rest of the grey block.

### The object moves across the screen

The automatic framing re-centres on every frame, so the object stood still in the middle and the
grid slid past it. That is a correct picture of the physics and a poor picture of *motion*: a
reader watching something accelerate saw only a scrolling background.

In Interactive the view is now a place you are looking at. It holds where it is, and the object you
have **selected** is followed *lazily* — it crosses the screen freely until it reaches the edge of a
dead zone, and only then does the camera ease after it, keeping its lead. Measured on a phone: the
object travels from one side to the other over about a second and a half before the camera moves at
all.

Select nothing, and the view does not move. The reader is looking at a place on the grid rather
than at a thing, and a camera that wanders off on its own takes that decision away from them.
Double-tap fits the bench again — once, and then holds it.

### The close button closes

Collateral from 1.16.0. The sheet is left alone while the focus is inside it, so that a render
cannot pull a half-typed number out from under somebody — and the close button is itself inside the
sheet, so pressing it counted as "focus inside" and the panel was kept. The rule is about not
interrupting an *edit*, so it now asks whether the focused thing is a field.

### The rest of the grey block

1.16.0 fixed a stale measurement. This is the other half: the wrapper holding the drawing and its
floating furniture was a `block`, so the drawing inside it was no longer a flex child, its
`flex: 1 1 auto` meant nothing, and it sized itself to its own content. On a 1512 × 945 screen that
left **205 px of empty panel** between the bench and the timeline — and with a taskbar below the
window, enough to push the timeline out of reach. The drawing now fills its wrapper: 889 px of 945.

### 153 controls that were too small to aim at

The audit the new mobile-first standard calls for found 153 controls under 44px in the page layout
at 375 — most of the sidebar, the step tabs, the level chips, every banner's close button and both
kinds of slider. They are comfortable with a mouse and a matter of aim with a finger. **Three
remain**, all inside menus, and they are fixed here too.

Only on a coarse pointer: a desktop has no reason to grow its controls. The sidebar is taller on a
phone as a result, which is the right trade — it scrolls either way, and a control you have to aim
at costs more than a scroll.

Checked at 320 and 375: no horizontal overflow at either. Text-entry fields are 16px, so iOS has
nothing to zoom into; checkboxes and range sliders are below that and do not trigger it.

## 1.17.0

Two faults the new mobile-first standard caught in the app that produced it.

### Fields iOS will leave alone

Safari zooms into any form field whose text is under 16px: the viewport lurches, the layout moves,
and the reader loses their place — on every field, every time. The fields here were 14px. They are
16 on a touch screen now, fixed by making the text bigger rather than by disabling zoom in the
viewport tag, because the app has to stay usable with accessibility zoom switched on.

Keyed on the pointer rather than the width: a narrow window on a desktop has no such behaviour and
no reason to grow its type.

### Targets a thumb can hit

44px is the minimum for anything pressed with a finger, measured on the *interactive area* rather
than on the glyph. The satellite arms were 34 tall, the move handle 38 square, and Play and Step —
the two most-pressed controls in the whole app — were 38 × 39.

## 1.16.0

Six things from testing 1.15.0 on a phone and on a desktop.

### Move is a handle, not a button

It was a button that armed the next drag. Arming is a mode — you have to remember you are in it —
and the thing you then dragged was the object itself, which puts your finger on top of the thing
you are placing. It is four arrows beside the object now: press, drag, let go. Your hand is next to
it the whole time. The object follows live, and the position is written once on release.

It was also drawing between the object and the Force button rather than to its left. Fixed.

### A panel you can actually type in

Two separate faults, both of which only appear with a real keyboard.

**The panel jumped to the top-right corner.** `orientation: landscape` means nothing more than
"wider than tall", and an on-screen keyboard makes a portrait phone exactly that — so the landscape
rule fired and moved the panel to the side of the screen, half on and half off, the instant anybody
tapped a number. The landscape rules now also require 600 px of width: a phone held sideways is
812 px across, one in portrait is 430 at the widest.

**What you typed was thrown away.** A number commits on Enter, on change, or on blur — and an input
that is *removed* never blurs. Anything causing a render while a field had focus took the field with
it. The panel is now left alone entirely while the focus is inside it.

### The panel has a margin

Every label, slider and value ran edge to edge against the glass, which reads as the panel being cut
off rather than as a panel. It has a gutter now, and a bottom inset so the last control is not under
the home bar.

### Double-tap to fit, and a word about the zoom

After a pinch there was no way back to the original framing without leaving the mode. Two taps
anywhere now hands the framing back to the bench. A pinch also says how wide the view is while you
make it — the grid relabels itself, which is honest and easy to miss with two fingers in the way.

### The grey slab on the desktop

On a desktop the drawing is cut to the shape of the stage, so it fills it exactly — unless the stage
changed size without the element-level observer firing, which is what happens when a window is
restored, moved between screens or reopened. The drawing was left cut to the old shape and
letterboxed inside the new one: a band of panel grey above the grid. It re-measures on a window
resize and on becoming visible again now, and the stage carries the page colour rather than the
panel colour, so a single mismatched frame is invisible rather than alarming.

## 1.15.0

The gestures, and four things that phone testing found.

### Throw, move, pan, pinch

Drag from an object and let go: it leaves the way you drew, at the speed the arrow shows while you
aim. The **◀ Move** button claims the next drag instead, for putting something somewhere, and
disarms itself afterwards — a mode you can forget you are in is a mode that makes the next throw do
nothing. Drag from empty space to pan. Pinch to zoom about the point between your fingers.

A tap is still a tap: a finger may wander ten pixels and still mean it. Nobody taps without moving,
and without that tolerance every attempt to select something would throw it instead, gently and
bafflingly.

The press no longer resolves on the way down. The hit test runs there, because a drag has to know
what it started on, but what the gesture *was* is only known when the finger lifts.

### The starting velocity became a speed and a bearing

It was a single signed number — a speed along x — which was enough while the only thing that moved
was a crate on a bench and not enough the moment anything could be thrown. Zero degrees is what the
field already meant, so every saved experiment and share link is unchanged, and the direction has
its own slider in the sidebar: the gesture is a shortcut, never the only way.

### A panel shows one thing, and only that thing

Tapping Properties opens the properties — the fields, with no fold-out heading repeating what the
panel is called, and nothing else collapsed underneath it. Force opens the force. The sheet already
says what it is about along its top, and the thing it is about is six inches away on the drawing.

The panels are still the sidebar's own, called the same way; only their contents are lifted out of
the wrapper, so there is no second way to build one and nothing to drift.

### Adding something just adds it

It used to open the list it had joined. On a phone that is a panel sliding over the bench at the
moment you wanted to look at it — and the thing is already in front of you, in the drawing, where
tapping it opens its settings.

### The graphs button covered Play

It sat in the bottom-left corner of the *viewport*, which includes the timeline — so it landed on
the Play button and the bench could not be started. The drawing and the furniture over it are one
box now, so "the bottom corner" means a corner of the bench. It is on the right, because the
drawing prints its grid size on the left.

### The bug that hides

The new `vy` was written on the line above an existing `vy: 0`. A duplicate key — the later one
wins, silently — so the throw set the angle, the angle reached the spec, and the object still went
sideways. Nothing in the language complains. Pinned now by a test that asserts what the body
actually got rather than what was passed to it.

## 1.14.0

One graph, kept on screen in Interactive.

### The strip

A button in the bottom corner opens the step's graphs — three to six of them. Pick one and it sits
as a thin band directly above the timeline while you watch the bench; pick another and it swaps;
put it away and the bench gets the height back.

**One at a time, on purpose.** Two graphs on a phone are two unreadable graphs, and a drawer that
shows all six at once is the page layout again with extra steps.

It reads the same recording as the full graphs below the drawing, so the thin one and the tall one
can never tell different stories, and dragging across it scrubs the timeline exactly as they do.
The drawer offers only the graphs the step records.

### What it costs, measured

On a 375 × 812 phone the bench goes from 756 px to 659 while a graph is up — and back to 756 the
moment it is put away. In landscape, where there are only 375 px of height to begin with, the band
floats over the transport rather than stacking with it, and is shorter: the first version took 145
px of 375 for a graph the reader asked to keep *beside* the thing it describes, which is more than
a third of the bench. It is 107 now.

### The choice is remembered, and keyed on an id

Each graph group now carries an id — `velocity`, `energy`, `sys-momentum` — alongside its label.
The label is prose that says what the graph is for and will be rewritten; a stored choice keyed on
a sentence breaks the first time the sentence is improved. A test holds every group to having one,
unique within its step.

## 1.13.0

A menu in Interactive, for everything that is not a thing on the bench.

### What the ☰ holds

**Add** — an object, a cannon, a box of four walls, or the wall tool: arm it and drag across the
bench to lay one down. Adding something opens the list it joined, so the thing you just made is in
front of you rather than somewhere on the bench to be found.

**What you have added** — the objects, and the walls and cannons, each row with a way to take it
off. The same lists the sidebar has, by calling the same functions.

**Arrows** — the picker that is 313 px of the page layout and had nowhere to go here.

**How this works** — the teaching panels. The mode hid the app's central promise, and a promise
behind a mode switch is not one.

Every item is built from the step's own features, so the menu can never offer a wall on a step that
cannot draw one, and never shows an add for something the step does not have.

### Arming the wall tool is a mode, and says so

While it is on, the menu item reads **Stop drawing walls** and is marked as current — because a
drawing whose taps have stopped selecting, with nothing to say why, is a drawing that looks broken.
Arming it also closes whatever panel is open: the next thing you do is drag across the bench, and
the panel is in the way.

### The bug this cost, and the guard it bought

The menu's actions were written against `actions`, which at that point in the file is the transport
— play, pause, scrub. The things the menu does live on the context object. It compiled cleanly and
threw at the click, which is the worst place to find out, and the file already carried a comment
warning about exactly this from the last time it happened.

So the rule is mechanical now rather than remembered: a test reads the overlay's action bag and
fails if it names `actions` at all. Proved by putting the bug back and watching it fail.

## 1.12.0

Everything on the bench is tappable, not just the objects.

### What a tap opens

| Tapped | Opens |
|---|---|
| An object | The object, and The push |
| A wall | That wall's settings |
| A cannon | That cannon's settings |
| The floor | The surface — friction, bounce, slope |
| The planet beneath it | The world it is on |
| The empty air | The fluid it moves through |

Only an object is *selected* and gets the two buttons beside it. There is nothing to do with the
floor but change it, so the floor — and the planet, a wall, a cannon, the air — opens its panel on
the first tap. Making somebody tap twice for it would be ceremony.

### Three rules that decide which one you meant

Things overlap: a ball rests on the floor, the floor sits on the planet, the planet hangs in the
sky. A tap has to resolve to exactly one of them.

**Things you placed beat the ground they stand on.** A wall drawn along the floor and a cannon
standing on it both sit within a finger's width of it; if the floor won, neither could be reached
without hunting for a gap.

**The ground is a line, not everything below it.** Treating the whole half-plane as the floor would
make the planet unreachable at every step that has both — and they are different questions: the
surface is what you slide on, the world is what pulls.

**The background dismisses before it means anything.** Tapping empty space to put something away is
the one gesture everybody already knows, so the air only opens the fluid panel once there is
nothing left to dismiss.

### And a panel with nothing in it never opens

Every section is guarded by the feature that creates it, so walking back from the playground to the
fluid step with a wall selected finds a sheet whose only panel no longer exists. It closes instead
of showing an empty card — the air at step three opens nothing, because at step three there is no
fluid to change.

### Under it

One more pure module decision rather than renderer code: where the ground is at a given point
follows the line's own gradient, pinned at the place it was measured rather than at zero — which is
a different place as soon as the view has been panned. A wall is measured to the segment rather
than to its ends, and a bowed wall is targeted by its chord, because a curve is never further from
its chord than its bulge and a bulge is small next to a thumb.

## 1.11.0

Interactive stops being a bigger drawing and becomes something you can work in.

### Tap a thing to change it

Until now the mode gave the screen to the bench and then offered no way to touch anything on it —
on a laptop there was not a single control reachable, which is the first thing anybody tried.

Now a tap selects. Two buttons appear **beside** the selected thing, never on top of it: Properties
above, Force to the right. Either opens that thing's own panel — along the bottom in portrait, down
the right-hand side in landscape, as a card in the corner on a wide screen. Tapping the background
deselects and puts the panel away. Tapping a thing that is already selected opens its properties,
so the obvious second tap does the obvious thing.

### The panel is the sidebar's own

Not a copy of it. Tapping an object renders the same "The object" section the sidebar renders, by
calling the same function: the same fields, the same engineering-notation parsing, the same limits,
the same names, the same tests. A second set of controls would be two things to keep in step, and
it would drift within a month. Which sections belong to which kind of thing is decided in one small
tested module rather than in the renderer.

The panel is deliberately **not modal**: the reason to change a mass is to watch what the change
does, and a backdrop would cover the one thing worth looking at. It is also capped at 44% of the
screen in portrait — the camera centres what is on the bench, so at half the screen the panel
started exactly where the object was and sliced the ball in two.

### Targets are finger-sized, not picture-sized

A 0.25 m ball on a phone is drawn about eleven pixels across; a fingertip covers forty-four.
Hit-testing the drawn outline would have meant a mode usable only with a mouse. Every target has a
floor of twenty-two pixels, measured on the screen rather than in metres, so the ball is tappable to
twice its drawn size. Where targets overlap, the nearest as a fraction of its own size wins — so a
small thing drawn in front of a large one is still reachable, and the answer does not depend on the
order the world happens to hold its bodies in.

### Also

The sidebar is not built at all in this mode. Hidden is not absent: four hundred controls still in
the document carry the same names the panel uses, and a lookup finds whichever comes first — which
is the hidden one. It also takes that work out of every render in the mode that can least afford it.

## 1.10.0

Interactive: a fourth setting that drops the page and gives the whole screen to the drawing.

### The measurement that asked for it

On a 375 x 812 phone the page layout put **774 px of apparatus above the drawing** — header, level
bar, step bar, step block, a notice, the arrow picker — and then gave the drawing **200 px**, a
quarter of the screen, starting below the fold. The first control was 511 px further down, so the
thing you were watching and the knob that changed it were never on screen together, and the busiest
step ran to 3402 px: 4.2 screens over 67 fields.

Landscape was worse and had never been measured. At 812 x 375 the page was **10.1 screens** and the
drawing was **416 px tall inside a 375 px viewport** — so even scrolled to it, you could not see all
of it at once.

### What Interactive does

A fourth chip beside Simple, Advanced and Expert. It is a layout rather than a level: the detail
level still decides how much each panel says, and this decides where the panels are. It hides the
header, the level bar, the step bar, the arrow picker, the sidebar, the graphs, the measurements,
the teaching panels and the footer, and gives the screen to the bench and its timeline.

Three round buttons float over the drawing: the current level as one letter, the step as `3/6`, and
an X to leave. The first two open menus; changing either does not leave the mode. The transport
takes the bottom edge in portrait and floats over the drawing in landscape, where 375 px of height
cannot afford to give any away.

After: **756 px of drawing in portrait**, all **375 px in landscape**, and no scrolling in either.
The object itself is larger too — 22.9 px across rather than 14.1 — because a canvas that is tall
is framed by its width.

### A phone opens in it

The test is a coarse pointer and the *smaller* viewport side under 560 px, never the width: a phone
in landscape is 812 px across, so a width test would send exactly the screen this is for into the
page layout.

It is a default, not an override. The decision is worked out on every read rather than written at
startup, because a measurement taken while the page is still laying out can be wrong, and stored it
would be indistinguishable from a choice and survive every reload. Only the X and the chips write
it — so once you leave, you stay left.

### The canvas now takes the shape of the stage

The drawing has always been cut to a fixed 880 x 460. Given a full-screen stage it would have drawn
a 196 px picture letterboxed inside 756 px of nothing, which is to say the mode would have appeared
to do nothing at all. The canvas height now follows the stage it is drawn into. The page layout's
canvas is unchanged, to the pixel.

### Also

A layout switch re-renders and never rebuilds, so changing it two minutes into a run does not throw
the run away. The layout is stripped from share links and saved project files — it is a fact about
the device, and a link made on a phone must not open a desktop with no sidebar and nothing to
explain why.

This is the first of seven steps. Tapping an object to edit it, the add-and-remove menu, the action
controls and the graph strip follow.

## 1.9.0

The legal surface, finished and checkable, and several messages at once folded into one line.

### A licence that exists

The app has said "MIT" in its footer and its README since the beginning, and there was no LICENSE
file in the repository to back it — a claim about the legal position of the software with nothing
behind it. There is one now: MIT, © 2026 Detronics, with `package.json` declaring it and the
README pointing at it.

The two legal panels moved into a pure `js/legal.js`, and a test now holds the three in step: the
licence the panel names, the licence the file grants, and the one `package.json` declares. That is
the kind of drift nobody notices until it matters.

### The privacy claims are now tested, not asserted

Every sentence in the imprint is a statement about the architecture, so a test reads the shipped
source and fails if one stops being true — `document.cookie`, `fetch`, `XMLHttpRequest`,
`WebSocket`, `sendBeacon`, and any absolute URL that is not the SVG namespace or one of the two
Detronics links in the chrome. Comments are stripped first, which the first run taught me by
failing on its own documentation.

Checked by adding a `fetch` to an unrelated module and watching it catch.

That verification is also what settles the rest of the legal surface, and the panel now says so:
**no cookie banner**, because there are no cookies and nothing that tracks you — what the app
keeps is functional storage holding your own experiment, the kind that needs no consent. **No
third-party disclosure**, because nothing is loaded from anywhere else. **No privacy policy beyond
the notice**, because there is no form, no account and no personal data to collect.

### Several messages fold into one

One banner is a message; four stacked above the drawing are a wall — and the second step raises
two, which on a phone was most of the screen. Two or more now fold into a single line carrying the
count and the worst of them, worst level first, opening when the reader wants the rest. The count
re-tallies as rows are closed and the fold unwraps itself at one, because a disclosure around a
single message is a click in the way of reading it.

Measured on a phone: 38 px folded, against a stack that filled a quarter of the screen.

### "Do not show this again"

On the welcome, ticked by default — which is what the card already did, appearing once and never
again on its own. The checkbox is there so the reader *knows* that rather than finding out by its
absence; untick it and the next open starts over.

## 1.8.0

Somewhere to start on every step, questions on every example, and a page for the things there are
to find.

### A hint on every step

One per step, under the question it opens with: the first thing to actually *do*. `ask` says what
the step is about and `discover` says what it comes to, and neither tells a reader which of a
dozen panels to touch — which is the gap a newcomer falls into. The hint names the panel, the
control and roughly the value.

It takes itself away once its action is done, because a hint still on screen afterwards is clutter
that says the app is not watching. The bars are deliberately low: a hint gets somebody moving, and
the achievements are what keep them exploring.

Two of the six conditions were wrong when first written, and both were found by driving every step
rather than by reading them. The planet step's was "it is falling", which is a *momentary* state —
from ten metres it lands in 1.4 s and a check that ran after that decided nothing had happened. The
playground's was "there is a wall", and the playground opens with one, so the hint never appeared
at all.

A hint points; it does not answer. The second step's first read *"set both masses to about
5 × 10⁹ kg — type 5e9 into each"*, which is the solution rather than a hint: a reader who follows
it has discovered nothing. It now says to wind both masses up, further than anything real, and
keep going until the two of them visibly start moving towards each other — the control, the
direction, and a condition to stop at, with the value still theirs to find. A test rejects any
hint containing a figure with a unit or an exponent, and names the step.

### The planet grows from either door

The animation of the second mass swelling and sinking until it *is* the ground has always been
behind "Make it a planet" in the sidebar. The reader who presses "Next: Grow it into a planet" —
most of them, since it is the primary button right under the question — got the same destination
with none of the explanation. Both doors lead through it now, and only from a step that has the
second mass on screen: arriving from the push step would animate the growth of something the
reader has never seen.

### Things to find, on their own page

The achievements moved out of the foot of the guide onto their own tab beside How to use, with
the count on the label. Somebody who has just found one arrives from the card that told them and
should not land in the middle of the FAQs, and the one question anybody has about a list like this
is how much of it is left.

### Questions on every example

Two or three multiple-choice questions per example, twenty-five in all, each answered by *using*
the scene rather than by remembering anything — "set the fluid to vacuum and drop all four", "tilt
the slope until it slips", "fly it, then let go of the keys".

Guess first, then read: the options are live until one is pressed and the reasoning only appears
afterwards, because a reader handed the explanation has no reason to go and look. A wrong guess
gets the same reasoning as a right one plus which option was right. There is no score and nothing
is recorded — a wrong guess that sends somebody back to the bench has done more work than a right
one.

Two things my own tests caught while writing them. **Nineteen of the twenty-five correct answers
were in the same slot**, which makes a quiz answerable without reading it — the one failure that
renders the whole feature pointless; they are spread 7/6/6/6 now. And two "questions" were
statements with no question mark and no verb, so they tested recall rather than sending anybody
anywhere.

### The atmosphere, on the way up

The height readout now names the layer, says how far it runs, and names the last landmark passed:
*"176.146 km · Thermosphere · 85 km to 600 km. Past the Kármán line, the conventional edge of
space."* Only once the number has stopped being an everyday one, because on a two-metre drop the
answer is always "troposphere" and that is noise.

The rocket scene draws the altitudes worth knowing — Everest, the airliners, the Armstrong limit,
the Kármán line — and **the ISS at 408 km, which is exactly the height this rocket reaches**. The
station is drawn larger than scale and says so in its own label: at a zoom that holds 400 km, its
real 109 m span is a third of a pixel, and a picture that silently lies about scale is worse than
one that admits it. The altitude is true; the symbol is a symbol.

### One fewer example

"Four dropped at once" has gone. "Two weights, two shapes" is the same 2×2 comparison done more
carefully — equal volumes as well as equal masses — and the vacuum question it existed to raise is
now the first question on that example.

## 1.7.0

Sixteen things to find, a shorter walk to the first one, and a lake you can see the bottom of.

### Six steps, not seven

"A mass" is gone. It was a screen with one object on it and nothing you could do to it — the only
honest thing it taught was that nothing happens until something pushes, which is what the push
step opens by saying. The bench now starts where you can act on it. A saved session or a share
link pointing at the old step lands on the push.

Everything the removed step carried is still there: density is still offered as an equation from
the first step on, and the shape and material controls are unchanged.

### "Prepared experiments" is now "Examples"

The shelf, the button that reaches it and the guide entries.

### Two weights, two shapes

The five-densities example is now four objects: a sphere and a flat plate at 16.8 kg, and a
sphere and a flat plate at 57.0 kg. A plate of 0.695 m has exactly the volume of a 0.4 m sphere,
so all four displace the same 0.0335 m³ and feel the same buoyant force — within a pair the
density is identical and the only difference is shape, across pairs the shape repeats and the only
difference is density. Whatever happens, there is one thing it can be blamed on.

Measured over fifteen seconds in water: the pine pair rises and the clay pair sinks, *by pair, not
by shape*; and the pine sphere covers 34.7 m to its plate's 10.8 m, because face-on the plate has
3.8 times the frontal area and 2.7 times the drag coefficient. The shape cannot change the answer,
only how long the answer takes.

### A lake has a bed

A world made of liquid is now a three-and-a-half-metre strip with ground under it, rather than an
ocean of unbounded depth. A stone used to sink past 500 m and out of the scene, still
accelerating, which is nothing to watch. Now it falls through the air, enters the water, reaches a
steady speed and lands — all of it on one screen. The bed is ordinary ground: it collides, it has
friction, and it is drawn flat, because a tilted lake bed is a different scene from the one on
offer.

### Things to find

Sixteen achievements, each marking a discovery rather than a reward for grinding. They exist
because the guide's list of non-obvious features is something you read once, and this is the same
information delivered at the moment it means something: you did the thing, and the app tells you
what you just did. The badge is the excuse to read the sentence.

The rules they are held to, and tested against:

- **Every one is reachable by using the app**, never by waiting — a test rejects any condition
  that looks at the clock.
- **Nothing is hidden behind one.** No feature is gated and nothing is scored; the app is exactly
  as capable before as after.
- **The condition is checked, not claimed.** Each one reads the live world, so it cannot fire for
  something that did not happen — and a test proves a bench nobody has touched earns nothing.
- **One at a time.** Two arriving together means the second is never read.

They appear as a card at the corner rather than a modal: whatever you were doing when you found it
is the thing that found it, and stopping the bench to hand out a badge takes you out of the moment
the badge is about. The full list lives at the bottom of "How to use", with a hint against
everything not yet found.

## 1.6.0

Three levels of detail, a guide that answers in your own words, a world that can be made of
water, and the shared furniture every Detronics bench carries.

### The levels, audited across every screen

Every step driven at every level and the counts tabulated. The rule "a figure that follows from
the controls waits for Advanced" had been applied to the object and the fluid and missed on the
world, the slope and the surface — so walking the steps at Simple gave 0, 0, 0, 1, 3, 3, 3
read-only grids. It looked right from the first screen and fell apart at the fourth, and nobody
reading the code would have seen it, because each panel is correct on its own.

Simple is now the same shape on all seven steps: no derived grids, no explanatory lines, no
tables, one teaching panel. What varies is the readout, and it should — mass on step one; mass,
velocity, acceleration and net force once there is a push; height once there is a floor; buoyancy
once there is a fluid. Every other column rises monotonically from Simple to Advanced to Expert.

A test now walks the source, attributes each derived grid to the function it sits in, and fails
by name if one is added without the gate — checked by removing a gate and watching it catch,
because a test that has never failed has not been shown to work.

### The theme control says which theme

`◐ ☀ ☾` rather than `◐ ○ ●`. The brand spec has always said so, and the app was drawing the
same shape three times: an empty circle and a filled one say nothing about which is light and
which is dark, and the only reason a text glyph is allowed there rather than a line-drawn icon is
that it reports the state on its own.

### Banners close, and start collapsed

Every notification block now carries a × on the right, and opens to its first line rather than
its whole paragraph. Step three shows two at once; written out in full they were 220 px on a
phone — 27% of the screen, above the drawing the app is for. Collapsed they are 83 px.

These messages are written as a sentence that says the thing followed by a paragraph explaining
it, so the first line is the message and the rest is one click away. Both controls are real
buttons, so they work from the keyboard, and the close inherits the banner's own colour so it is
never louder than the message it belongs to.

The dismissal is keyed on the *message* rather than on the text, because half of these carry a
live figure — "these two masses attract with 5.46e-9 N" — and keying on the string would bring
the banner back the instant a slider moved. It is held in memory rather than storage: closing one
means "I have read this", not "never tell me again", so a reload gives a fresh look and a reset
clears them. A printed sheet gets the whole message and no buttons.

### Simple means Simple

Three things were still on screen at Simple, and each is prose rather than a number anybody is
looking for:

- **The explanatory line under every control.** A newcomer needs the control and its name; a
  paragraph under each of a dozen fields is what makes a panel look like a manual, and it is the
  first thing that stops being read. Step one's sidebar is now mass, shape, size, material and
  the button — nothing else. The sentences are unchanged at Advanced, and a printed sheet still
  carries them whatever the level was on screen, because a sheet is read away from the app.
- **The exhaustive readout under the headline tiles.** On step one it was a column of velocities,
  momenta and forces under an object that is not moving. The tiles above it already said the one
  number that screen is about.
- **"What this simulation is doing".** It is the app's central promise and it is not optional,
  but it is a promise about the *model* — and a reader who has not yet accepted that a push makes
  something go faster is not yet asking which parts of that are approximated.

Measured on step one: one tile, one teaching panel, no visible prose. On step two: four tiles —
mass, velocity, acceleration, net force, which is what that step is about — and still one panel.
Advanced restores all of it.

The hint rule is one CSS rule against a `data-level` attribute on the root rather than a gate at
each of thirty call sites, because thirty call sites is thirty chances to miss one and the next
hint anybody adds would slip through.

### Simple, Advanced, Expert

A three-way detail level on its own row above the steps. It hides and
never changes a value: every step of the simulation runs at every level, every force is computed,
and a control folded away keeps whatever it was set to.

- **Simple** keeps what the object is doing — mass, velocity, acceleration, net force, height —
  and the formula that says so, worked through with the numbers on screen.
- **Advanced** adds momentum, the energy figures and the heat account, the collision settings, the
  grid and print controls, and "Holds when" under every equation.
- **Expert** adds the two ledger readouts, the recording settings, and in every teaching panel the
  wider statement each equation is a special case of and what people commonly get wrong about it.

The teaching text is written once and the level decides how much of it renders, so there is one
version of it rather than three that drift apart.

### One panel open at a time

The sidebar is an accordion. Twelve panels all open is a sidebar where the one being worked in is
below the fold with no sight of what else there is. Arriving at a step opens the panel that step
introduces — the last new one, so jumping from step one to step seven lands on step seven's panel
rather than step two's.

### How to use

A page at the end of the step bar, fenced off from the steps because it is about the app rather
than part of the subject.

- **One search over all of it, in whatever words you would use.** "Slow motion", "air resistance",
  "how heavy", "lost it" all find the right entry, through a map from the app's word to the
  everyday ones. Every word typed must appear, so typing more narrows.
- **Eighteen step-by-step tasks**, each naming the control so there is nothing to work out.
- **Eleven questions** with straight answers.
- **Twelve tiles** for the features you would never find from a label, and the five ideas the
  app is built on.

Two bugs in the alias map were caught by its own tests and are worth recording, because both are
the same mistake: an alias key must be a word that only means the app thing, and one some entry
actually contains. "Air resistance" was keyed on `drag`, which also means dragging a slider, so it
matched seven unrelated entries; "slow motion" was keyed on `transport`, the internal name for the
play bar, which appears nowhere a reader can see, so it matched nothing at all.

### A welcome that runs once

On the very first open, over a bench that already has a worked example on it: the app's story in
four things to *do*, each one click from where it happens. It is remembered by a timestamp, not a
session flag, and it never appears for someone arriving on a share link — they have been sent
something specific by a person who knew what they were sending. Reopen it any time from the guide.

### The furniture, matched to the other benches

Four things that now look and behave the same as Bench-Calculator and GearBench, so somebody who
learns one knows the next.

- **The detail level has its own row**, directly under the wordmark and directly above the steps
  it governs. Sharing a row with the steps made it read as a filter on them. Beside the chips is
  the chosen level's own sentence, not a description of the control — a reader wants to know what
  they are looking at.
- **A padlock on every section.** One panel open at a time is right almost always and wrong
  exactly when somebody is comparing two things, so rather than weaken the default, pin the panel
  you want kept in view. Three code paths fold a panel — opening a sibling, the invariant applied
  after each render, and arriving at a step — and all three honour it. Locks persist and are not
  filed per step: pinning "The object" open means you want it in view, and walking to step six
  does not change that.
- **The exports moved to the sidebar**, last, as "Share and export": the link, SVG, PNG, CSV and
  Print. They are things you do to an experiment, and everything else you do to an experiment is
  already in that column. Never lockable — an export you cannot find is an export nobody uses.
- **The footer is about the app now**, and carries what the other benches carry: What's new ·
  Licence & terms · Imprint & privacy · I am new here · Reset · the coffee link · the version.
  The first three open the same dismissible card as the welcome. All three are written as data
  rather than markup, so the wording lives in one place: the licence is the licence, and the
  privacy text is the architecture stated plainly rather than a policy invented for it.

### A world made of liquid

From step six, "what the world is made of" can be a fluid instead of solid ground. Choose water
and the floor goes away: everything below the line is water, everything above it is whatever the
fluid is set to, and an object falls into it rather than onto it. Default is solid ground.

Nothing is switched on to make it float. The collider is absent and buoyancy was always there;
what a surface adds is that the displaced volume depends on how deep the body sits. Three things
had to be true for that to hold together:

- **The submerged fraction is exact for a sphere** (the spherical-cap formula) and linear by
  height for everything else, declared as an approximation. Taking the whole body as in or out at
  its centre is not a small simplification — it has no equilibrium, so a floating ball oscillates
  about the waterline for ever.
- **Buoyancy and drag read the same blended fluid.** They did not at first, and it was not a
  detail: a floating ball's centre sits *above* the waterline, so it was getting buoyancy from
  the water and drag from the air — a stiff restoring force with no damping at all. The bob grew
  from 0.67 m/s to 1.31 m/s over five seconds and the energy books climbed 17% while it did.
- **The energy ledger integrates the same submerged-fraction curve the force reads**, rather than
  multiplying a density by a height. Verified by differentiating the integral back to the force:
  they agree to one part in 10⁸.

What was left after that was ordinary truncation error, and a big one, because buoyancy at a
waterline is the first force here that is both very stiff — about 1,900 N per metre on a
half-metre sphere — and confined to a few centimetres. It converges cleanly (7.73 J of drift at
the bench's usual 2 ms substep, 1.94 at 0.5 ms, 0.49 at 0.125 ms), so the substep is refined to
an eighth while a body straddles a surface and left alone everywhere else. Crossing takes a
fraction of a second, so it costs almost nothing.

Measured after, through the real code path: the books hold to 0.32% for a floating cork, 0.15%
for pine and 0.01% for a sinking stone, against the 0.37% the app already carried on a bounce —
and identically at 1/120 and 1/240, so it is frame-rate independent.

### A twelfth prepared experiment

**Dropped into the water.** Balsa, pine and steel fall two metres through air and hit a lake.
They fall together and separate completely at the surface. Pine settles at exactly half
submerged and balsa at 16%, which are their densities over the water's — both pinned by tests,
along with balsa going under before it comes back up and the ledger holding over thirty seconds.

### Simple means the inputs and nothing else

- **"The object" at Simple is mass, shape, size and material.** Volume, density, frontal area and
  the drag coefficient are all *derived* — the app saying what you just built, not anything you
  can change — and four read-only numbers wedged between the size slider and the material picker
  were the densest patch of screen in the app. They arrive at Advanced.
- **The figures are out of the option labels too.** `Steel — 7850 kg/m³, bounce 0.6` on every row
  is a table a newcomer can neither use nor ignore.
- **The teaching stack is two panels at Simple**, not thirteen: what the step is about, and what
  the loaded experiment is. Advanced adds the equation reference and its triangles; Expert adds
  the essays and the "what people get wrong" lines. The text is written once and the level
  decides how much of it renders.

### Opening the app puts you at step one

Whatever step it was left on. The steps are a progression and each assumes the one before it;
restoring somebody to step six a week later drops them into fluids and collisions with no memory
of how the object got there. Every setting is still theirs. A share link is the exception — it
names a step on purpose.

### "I am new here"

A button in the footer, on every screen, that reopens the welcome. Showing it once is right, but
"once" only works if there is an obvious way back, and the guide is not where somebody who does
not yet know what the app is will think to look.

### The links back to Detronics

The logo is the way home. A Buy Me a Coffee button sits left of the theme disc, with a matching
link beside the version in the footer. The cup is a line drawing in `currentColor` rather than the
☕ emoji, which arrives with its own colours and belongs to no theme here.

### Fixed

- **A floating body had no damping.** Its centre sits above the waterline, so it took buoyancy
  from the water and drag from the air — a stiff restoring force with nothing opposing it.
- **Removing the ground removed gravity with it.** One flag meant both "there is a world with a
  downward field" and "there is something to land on", so the first ball dropped into a lake hung
  motionless in the air.
- **Clicking a step from the shelf or the guide did nothing.** The step changed underneath a page
  that was not showing one, so the bar highlighted a step and the screen stayed put.
- **Two tabs read as current at once** on the shelf and the guide.
- **Clicking anything could scroll the page out from under you.** Scrolled containers were
  remembered by name and on one axis only, so reaching the last tab and pressing it threw the bar
  back to the first.
- **The section padlock rendered nowhere**, because it was gated on an argument that is filled in
  after the fact.
- **One wrong figure in the new example's notes**: the air a 0.4 m ball displaces weighs 0.4 N,
  not 0.04 N — 0.04 is the mass in kilograms.
- **The README said eight steps.** There have been seven since the surface step was folded into
  friction.


## 1.5.0

Eleven prepared experiments, a page to reach them from, and a recorder that keeps minutes
instead of seconds.

### Prepared experiments

A new page at the end of step seven holds eleven scenes that are already set up, each with
the arrows that matter already chosen and a note on how it works, what to try, what to watch
and what it is for. Nothing is locked: once one is on the bench it is an ordinary experiment
and every control still works.

- **A crate on a slope** — friction takes exactly the value needed to hold it, until it cannot.
- **Five densities, one fluid** — the same five balls sort themselves differently in air, in
  water and in honey.
- **A ball and a box on the same slope** — same wood, same mass, same size. One rolls away and
  the other does not move; rolling and sliding are fifty times apart.
- **Three targets, one cannon** — one shot lands, and the other two need a different angle or a
  different speed. There is a limit to how far a thing can be thrown, and the angle that reaches
  highest is not the angle that reaches furthest.
- **Drive the rover round a flooded track** — arrow keys, chicanes, and water as both the brake
  and the speed limit. Four times the push buys twice the speed.
- **A Falcon 9, straight up to the ISS** — real mass, real thrust, and 370 seconds of burn. It
  arrives at the height the station flies at and falls straight back, because an orbit is a
  sideways speed and not an altitude.
- **Two masses going round each other** — nothing holding it up, nothing pushing it along. It is
  falling, and missing.
- **Four dropped at once** — two share a mass and two share a shape. In air all four land at
  different times; in a vacuum they land together, to twenty milliseconds.
- **A fifty-metre marble run** — thirty-six pieces of chute, jump, valley and deflector. Three
  identical marbles finish thirteen metres apart.
- **Drive the rover over the canyon** — sixty-five metres of platforms and six gaps, and a jump
  that is decided the moment the wheels leave the ramp.
- **Fly the slalom** — an engine that never switches off and no brakes, so every gate costs two
  presses rather than one.

### The physics

- **Gravity is an equation, not a constant.** g = G·M/r² is worked out at the object's own
  height, so a rocket at 400 km weighs an eighth less than it did on the pad — visible on the
  arrow rather than only in the readout.
- **Drag now vanishes with the air.** Stokes drag genuinely does not depend on density, and gas
  viscosity does not either, so the two together had a rocket at 4,600 km still feeling 6.23 N
  of air — the same figure it felt at 200 km — before the force went infinite and the flight
  broke. Both halves were real physics applied where the continuum they assume had stopped
  existing. The Knudsen number and the Cunningham slip correction are what was missing; drag now
  falls to nothing in a vacuum, as it must.
- **An object under an impossible load bursts** instead of being drawn doing something
  impossible. A helium sphere in honey displaces forty-seven kilograms and carries 467 N of
  buoyancy on a weight of 0.055 N — about 8,500 g, held from the first instant. It used to reach
  seven million metres a second and sit there. It now bursts, and says what the force was.
- **Buoyancy in deep space is nothing**, as ρVg with no g must be. The panel used to print a
  confident 16.9 N beside a rover that was not moving.

### Recording

The recorder kept 4,000 frames at 60 a second, which is 67 seconds — so anything longer lost
its beginning from the graphs, the scrubber, the CSV and the readouts.

- **Trails are derived rather than stored.** A copy in every frame was 97% of a frame and 720 MB
  at ten objects. Five bodies over three minutes now hold 77 MB where 67 seconds used to cost 105.
- **The sample rate follows the speed you watch at.** Slowing down is how you ask for detail, so
  0.1× records every one of the 240 physics steps a second and misses nothing; 4× records twenty,
  which is how minutes of simulation fit in the same memory.
- **A settings panel behind a gear** prints the whole ladder — each rate against how far it
  understates the sharpest peak, measured rather than asserted — and lets you set the frame
  budget, the full-rate window and the rate for each speed yourself.

### Fixes

- **A slider no longer rounds off the value it was handed.** With the push slider reaching
  110 MN its step is 1 MN, so a Falcon 9 set to 7,607,000 N sat at 8,000,000 — and touching the
  control without moving it committed that loss.
- **The ground no longer takes half the window.** A ball resting on flat ground filled 45% of the
  drawing with dirt; the view now grows upward when the ground is the floor.
- **Section headings look like headings**, on a band with a rule under them, instead of being the
  quietest thing in the panel.
- **In deep space the object goes where you put it.** The placement control read "drop it from",
  which is floored at zero, so the whole lower half of the plane was unreachable.
- **The push ceiling is sized by what a rocket needs** — 370 s to reach ISS altitude, and up to
  660 with the thrust turned down — rather than by a number picked out of the air.

## 1.4.0

Three new shapes, an atmosphere that thins with height, and seven steps instead of eight.

### The bench

- **Seven steps.** The surface step has been folded into friction, and the tilt control it owned
  now sits under "The world it is on" beside the surface gravity — a slope is a fact about the
  ground you are standing on in the same way its gravity is. A saved session or share link that
  names the old step lands on the friction step with its tilt intact, rather than at step one.
- **Fluids and objects (step 6) is only that.** Walls and cannons have moved to the playground,
  where everything you draw or fire belongs. Anything already set is kept, not deleted.

### New shapes

- **A person, as a man and as a woman** — 1.76 m / 73 kg and 1.63 m / 60 kg, laid out to published
  fractions of stature rather than by eye. Both come out at about 985 kg/m³, a whisker under water,
  which is why a person floats with full lungs and sinks with empty ones. Worth putting in the
  fluid step to watch.
- **The Magbot Rover** — 12 cm, 600 g, 0.00173 m³, drawn from the photographs with its face panel,
  sensor, connector sockets and a driven wheel that turns as it moves. It has wheels and still does
  not roll: N20 gearmotors will not back-drive, so unpowered it grips and stops rather than
  coasting, which is exactly what the real one does.

### Air that behaves like air

- **The Atmosphere** is a fluid whose density, viscosity, temperature and pressure are read at the
  object's own height, to the International Standard Atmosphere. A balloon in it does not rise for
  ever — it stops where the air is as thin as the balloon is. Measured: an 8 kg balloon of 91 m³
  settles at 19,988 m, where the air is 0.0882 kg/m³ and the balloon is 0.0882.
- The books still balance in it. Buoyancy in a fluid that thins with height is conservative, but its
  potential is the *integral* of ρ(y)·V·g rather than the local value times the rise — a fall from
  8 km closes to 0.02 J in 6.28 MJ.

### Seeing it

- **Elevation** in the corner of the drawing, wherever there is something to be above.
- **Zoom reaches millimetres.** A cap of 400 pixels per metre had been putting a floor of about two
  metres under the visible width whatever the zoom said, so a 12 cm robot could never be more than a
  fifteenth of the canvas. The grid now runs 0.25 m, 5 cm, 1 cm, 5 mm, 2.5 mm as you go in, and the
  automatic framing sizes itself to what is on the bench instead of a fixed six metres.
- **Home keeps your zoom**, and the view re-fits when you change the object rather than holding a
  window sized for the last one.
- Objects are drawn as ordered pieces where one is in front of another, so a near thing hides a far
  thing's outline instead of both being drawn through each other.

### Controls

- **The push slider is sized by the object** — zero to twenty times its own weight, so a kilogram
  gets 200 N and a hundred kilograms gets 20 kN, and the far end is twenty gravities whatever is on
  the bench. It starts at zero: a push has a size and a direction, and the direction is the slider
  underneath.
- **A cannon's projectile settings fold away**, so aiming it does not push the position controls off
  the panel. Shots also carry their own grip and roll drag, because a fired ball on the ground's
  default rolling resistance crosses the bench and keeps going.

### Fixed

- **Cannon shots passed through people.** Body-to-body contact treated every shape as a circle of
  half its width, which for a standing figure is a 22 cm disc at chest height — anything rolling
  along the floor went underneath it. Bodies are capsules now, which is the same circle whenever a
  shape is as wide as it is tall.
- Something that stopped no longer snaps round to face right; it keeps the way it was going.
- "Drop it from" works on every step that has a floor, not only the one before it.
- The size readout says "0.50 m", not "0.50 m long".

The bench holds ten objects, cannon shots included, rather than twenty.

## 1.3.0

Step seven is about fluids and objects, and now contains only those.

- **Walls and cannons have moved to the playground.** They used to appear at step seven as well,
  which made a step about drag and buoyancy open with a ramp, a cannon and a scattering of obstacles
  all competing for attention. Step seven keeps the extra objects it is named for, and the
  collisions between them; everything you draw or fire arrives at step eight.
- Walls and cannons already set are **kept, not deleted** — walk back to step seven and they are
  simply not built; walk forward and they are exactly as you left them.

Internally this was one `sandbox` flag meaning three different things at once. It is now `objects`
and `obstacles`, which is what let the two steps differ at all.

## 1.2.0

Curved obstacles, and seven fixes.

- **Walls can be curved.** A wall is now two ends and a bulge — how far its middle bows off the
  straight line between them — so a bowl, a dome, a banked corner or a loop is the same object as a
  ramp with one number changed. Zero bulge is exactly a straight wall, so nothing drawn before
  behaves differently. Draw one with "Draw an arc", or bend any existing wall with the curve slider
  beside it, through flat and out the other side.
- **Cannon shots carry their own grip.** They used to take a generic 0.4 and skate. Shots that slide
  now have a strong static coefficient of 2 by default, and — because a round shot *rolls* rather
  than slides, and no amount of μ acts on a rolling ball — they also carry their own rolling
  resistance. Both are adjustable per cannon. Measured: a fired ball that never stopped now stops
  after 7.6 m, and still rolls 30 m if the roll drag is set to zero.
- **"Drop it from" works on every step that has a floor.** It moved the object at step four and was
  silently discarded from step five on, because the starting height was hard-coded to zero wherever
  there was ground to stand on.
- **Editing a value no longer throws the page back to the top.** On a narrow screen the document is
  the thing that scrolls, and its position was never being saved across a redraw — so committing a
  value in the fourth object down meant scrolling back to it every time.
- **Zoom, Pan and Home sit above the drawing**, right-aligned in the same row as the arrow filter,
  instead of at the bottom of a sidebar panel you had to scroll away from the drawing to reach.
- **Home keeps your zoom.** It now recentres on the object being watched and goes on following it at
  the magnification you chose, rather than discarding the zoom to re-fit the whole bench. "Fit
  everything", in the drawing panel, still does that.
- **The bench holds ten objects**, cannon shots included, rather than twenty.
- **The size readout says "0.50 m", not "0.50 m long".**

Graphs now draw at most 600 points per trace rather than one per recorded frame. A long run was
handing each graph three points per pixel and rebuilding all of them several times a second, which
is what left a phone with nothing spare to answer a tap on Pause.

## 1.1.0

New starting values. The bench now opens on a prepared scene rather than a blank one.

- **The object starts as a 0.5 m sphere of expanded polystyrene**, 1.31 kg. The mass is not round
  because it is not chosen: it is 20 kg/m3 times the sphere's volume, so the density panel reads
  exactly 20 and agrees with the material table on the first screen. A light foam also gives the
  fluid step something to show — air is worth noticing at this density, and water lifts it.
- **A scene waiting in the last two steps.** A cannon at the left lobs a steel ball along the floor
  every two seconds into the polystyrene sphere, which shunts a rubber ball into a ramp. Light thing
  hit by heavy thing, heavy thing hit by light thing, then a slope — three collisions in one shot.
  None of it is visible before the step that introduces cannons, because the steps still gate what
  is drawn.
- **Fewer arrows to begin with.** Velocity, weight, friction, drag, buoyancy and the net force are
  on; acceleration, applied push, normal force and rolling resistance start off. All still
  switchable — this is only about what the first look should be, and a first look with a dozen
  arrows on one object teaches nothing but that there are a lot of arrows.
- **Friction opens on "steel on steel, oiled"** (0.15 / 0.09), and the object starts resting on the
  ground rather than 0.6 m above it.
- **The push starts at zero**, so nothing moves until it is moved.

Returning visitors keep their own saved setup — these are the values a fresh browser gets.

## 1.0.1

Three fixes for reading the bench on a phone.

- **The controls now sit directly under the drawing**, instead of below every graph and panel on the
  page. On a narrow screen reaching a slider meant scrolling past all of the output first, which is
  backwards: the picture and the controls that change it belong together.
- **"Make it a planet" scrolls the drawing into view before anything moves.** The button that starts
  that animation sits in the controls, well below the drawing on a phone, so all three seconds of it
  used to play out off-screen — arriving at the next step having seen none of the thing the
  animation exists to show.
- **Pause and Reset work while the clock is running.** They were being rebuilt from inside the
  animation loop, so a tap that began on a button and ended on its replacement never became a click
  at all. The timeline is now always present rather than appearing a few frames in, and everything
  that is words and numbers redraws on a cadence — a sixth of the frames on a phone — leaving the
  main thread free to answer a tap. Only the drawing still moves every frame, because that is the
  thing being watched. Measured: 4.3 ms a frame, against 32 ms before.

## 1.0.0

The first public release.

An interactive mechanics laboratory that builds one experiment up in eight steps — a mass, a push,
a second mass, growing that second mass into a planet, a surface, friction, fluids, and a playground
with everything switched on at once. Parameters accumulate: what you set in step one is still set in
step eight, and nothing resets when you change it, so an experiment can be adjusted while it runs.

- **Eight steps on one object**, so mass, force, gravity, surfaces, friction, drag and collisions
  arrive as one story rather than eight subjects.
- **Watch the planet happen.** The second mass swings underneath the first and inflates through
  twenty-four orders of magnitude while the object above it holds exactly the same size on screen
  and the surface beneath it flattens. Nothing is added to make weight appear.
- **Every force as its own labelled arrow**, switchable, drawn to one scale per quantity so their
  lengths can be compared — and contact forces drawn from the contact rather than the centre.
- **Real materials.** Sixteen friction pairs from a skate on ice to a racing slick, each with the
  range its published values actually span; fluids with a density *and* a viscosity, so drag changes
  law between air and honey; and restitution taken from the two materials that meet, so A into B is
  a different collision from A into C.
- **A playground**: drawn walls and ramps, cannons, twenty objects each with its own shape, size and
  material, and pointer or keyboard controls to drive one — all of them forces, all on the books.
- **Graphs against time**, synchronised to the animation, with a scrubbable timeline.
- **A measurements panel** carrying momentum, energy and an invariant that does not move whatever is
  pushed, heated, dropped or fired.
- **Export** to SVG, PNG, CSV, a shareable link, and a printable PDF with per-section toggles.

### The promise it is built around

Nothing here should have to be unlearned later. g is computed from a world's mass and radius rather
than looked up. Friction does not depend on contact area, and the app demonstrates that rather than
asserting it. Every equation carries its domain of validity and the wider statement it is a special
case of, and every step separately declares what is **reality**, what is a **model**, what has been
**assumed away** and what has been **approximated** — enforced in code, not by intention.

No build step, no dependencies, no network requests after load, and nothing leaves the browser.

---

*The entries below are the development history, kept because the reasons in them are still the
reasons the code is the way it is. Their version numbers were internal — none of them was ever
published, and this release is the first.*

## 2.5.3

- **The printed sheet now starts at the drawing.** The stepper, the question that opens the step and
  the arrow picker are ways of getting to a result rather than parts of one, and a printed page is
  somewhere you already are. The transport's host went with them — it was carrying the hint line
  beneath the bar, which would otherwise have printed on its own with nothing to belong to. Since
  nothing above the drawing survives, the printed input summary now names the step, so a sheet on
  its own still says which experiment it is of.
- **Each section starts a fresh page**: the graphs, the measurements, what was set, and the working.
  A forced break at the very start of the flow is ignored by the fragmenter, so whichever section
  happens to be first — the drawing normally, the graphs if the drawing has been switched off —
  does not leave a blank sheet in front of it.
- **The theme control is a disc with one glyph**, rather than a button with a word in it. It is the
  only thing in the header that is not about the work; its meaning is in the title and the
  accessible name, where it costs no width.

## 2.5.2

- **"The drawing" folded itself away on every click.** A panel's `open` option was winning over the
  remembered state on every render, so a panel a caller wanted closed *by default* could never be
  kept open: the first click on anything inside re-rendered the sidebar and closed it again, with
  the reader's own choice sitting in the store being ignored. That panel now holds the zoom, pan and
  print controls — the things you click several times in a row — so what had been a mild oddity on
  the view toggles became unusable. `open` is now where a panel starts, and a recorded state always
  wins. The same fault was latent in the cannons and controls panels.

## 2.5.1

- **The teardrop was drawn back to front.** Local +x is the direction of travel for every outline in
  the app, and the teardrop's point was at +x — so it flew sharp end first, which is a picture of a
  shape with roughly the drag of a flat plate rather than one with a thirtieth of it. The code
  comment beside the path had said "a round nose and a long tail" the whole time. Turned round, with
  a test on the geometry so it stays that way, and the shape's note now says which end leads and
  why: almost all of the saving is in the tail, because it is the wake behind a bluff body that
  costs rather than the air in front of it.

## 2.5.0

Eleven things, of which four were bugs.

### Fixed

- **A shape rotating past straight up did a slow barrel-roll.** Pointing just left of vertical and
  just right of it are drawn two degrees apart, but the target angles describing them sit on
  opposite sides of zero — the mirror accounts for the other 180°. Easing between the two
  descriptions sent the shape the long way round while the mirror had already switched. The drawing
  is continuous across that switch, so the number now jumps and the easing is skipped.
- **A rolling ball turned the wrong way.** `perp` returns the *left* perpendicular, so on a level
  floor it points backwards, and it was being used to measure how far the ball had rolled. The
  friction code never noticed because it only ever compares that tangent's sign against itself.
- **The view could only zoom itself.** A shot arcing away or a planet arriving pulled the framing
  out until the experiment was a speck, with no way back short of resetting it.
- **The pair table rendered blank**, because the table helper takes column objects and keyed rows
  and I gave it arrays.

### What changed

- **Step 5 is "Surface" and step 6 is "Friction."**
- **Zoom, pan, Home and a grid-size control.** Home is not "fit once" — it hands the framing back to
  the scene so it goes on following. The grid can be fixed to a spacing, which is what you want when
  comparing two runs at different scales and not what you want otherwise.
- **Bounciness comes from what things are made of.** A coefficient of restitution has never belonged
  to one object: rubber into rubber is 0.85, rubber into steel 0.80, rubber into modelling clay
  0.13. Every object, and every cannon, picks a material, and a table shows what each pairing on the
  bench is worth. The single-value slider is still there as an option.
- **Friction and the normal force are drawn from the contact**, not from the centre of mass — at the
  trailing corner of a sliding box, which is where a textbook draws them and where a reader looks.
- **Each step opens the panels it adds and folds away the ones it inherited**, once, on the first
  visit. By the last step the sidebar is eleven panels long and all of them were introduced earlier.
- **Density is on screen from the first step**, with volume, C_d and frontal area beside it, and a
  panel explaining what a density is and why it is the first *ratio* in the app.
- **C_d is on every shape in the picker**, and choosing a shape sets it to a real example at a real
  size and mass — a car is 4.4 m and 1400 kg, which works out at 183 kg/m³ because a car is mostly
  air, and a party balloon at 0.3 kg/m³, which is why it floats.
- **Print and PDF choose what to include**: the drawing, the inputs, the measurements, the graphs,
  the working. The inputs are written out as values, because a result without the settings that
  produced it is not something anyone can check or repeat. "Save as PDF" is a printer as far as a
  browser is concerned, so there is no second renderer to keep in step.

Verified across 244 rendered frames and 256 graphs — every step, both worlds, all eight shapes,
manual and automatic framing, fixed and material bounciness: no NaN, nothing outside the canvas but
cannon shots, no label collisions, every export clean.

## 2.4.2

- **The shape can be changed at every step, not only from step five.** For the first three it
  changes nothing about the motion, and the control says so rather than leaving it to be guessed:
  with no surface to rest on and no fluid to push through, a shape has nothing to act on. Being able
  to find that out by trying it is better than being prevented from asking. At step four it decides
  how the object sits when it lands, and from step five onwards it does everything it always did.
- **The C_d·A comparison now only appears where there is a fluid**, since that is the only thing it
  is about.

### Fixes found while verifying

- **Every shape rested at the same height on a planet.** Body-to-body contact treats everything as a
  circle — the point-mass assumption showing through, and right for two objects meeting side on —
  but resting on a planet is not that case: the surface is locally flat, so what decides the height
  is the distance from the centre to the underside, exactly as on the ground. A flat plate hovered
  ten times too high. It stayed invisible until the shape could be changed at that step.
- **Cannon shots no longer carry arrows**, for the same reason they carry no label and no trail.
  Twenty shots with six arrows each is a hundred and twenty arrows over a drawing trying to show
  four — and since a shot is allowed to leave the canvas, an arrow attached to one left with it,
  which quietly broke "nothing is drawn outside the drawing" for everything else.

## 2.4.1

- **The second mass now swings round the first rather than sliding at it.** It follows an arc,
  spiralling in to the separation it needs, and only starts growing once it is directly underneath.
  A straight line from wherever it happened to be sitting read as the mass being shoved into
  position — and starting level with the object, the first thing it did was set off sideways, which
  looks like the wrong direction because it is not yet obviously going anywhere. An arc is
  unambiguous from the first frame: it is going *round*, and round to underneath. It always takes
  the short way, so a mass starting on the left sweeps the other way.
- **And it no longer jumps on the first frame.** The animation was laid out in the coordinates the
  *next* step uses, so the object leapt up to its drop height as the run began — a lurch in the one
  thing the whole demonstration is claiming stays put. It is now laid out where step three already
  has everything, and the object does not move at all for the entire run. What matters at the end is
  the gap between the object and the surface, and a constant offset is invisible because the camera
  frames on the object.

## 2.4.0

Shapes that lie on the floor and point where they are going, cannon shots that behave like
scenery rather than apparatus, and the difference a shape actually makes at a contact.

### What changed

- **Cannon shots pass through each other.** They are what is being fired at the experiment, not the
  experiment, and a stream of them ricocheting off one another turns a demonstration into a ball
  pit. Everything else on the bench still stops them.
- **They no longer hold the camera.** A shot fired hard is off the side of the bench in half a
  second, and a view that kept it in frame would zoom out until the experiment was a dot. It is
  allowed to leave.
- **A spent shot fades over three seconds and is removed.** Only once it has come to rest — a body
  that vanishes takes its momentum with it, and this app puts the total on screen as a conserved
  quantity, so nothing is removed while it still has any. Its potential energy is moved onto the
  ledger on the way out, and the step it disappears on moves the books by exactly zero.
- **Shapes lie along the surface they are on.** Tilt the floor and a box on it tilts too; drop one
  onto a slope and it swings into line at a visible rate as it lands. This is a drawing rule, not a
  new physics model — nothing here has a moment of inertia, and the assumption saying so is now
  declared alongside the rest.
- **Shapes with a nose point where they are going**, and are mirrored rather than turned upside down
  when they travel left. A car on the ground lies along the ground and faces the way it drives; in
  the air it points along its velocity.
- **A new spaceship shape**, which exists to make the point that pointing somewhere and going
  somewhere are different things: turn it in deep space and its velocity does not change until a
  force acts.
- **A rolling ball's spoke now turns by exactly the distance it has covered**, θ = s/R, which is the
  only rotation in the app that corresponds to anything.

### The shape of a contact — what it changes, and what it does not

This was asked for as "a bigger cube should have more friction", and it does not, so it is not what
was built.

Sliding friction is μ·N and the apparent contact area is not in it. Real surfaces touch only at
their high points, and the real contact area is set by the load: spread the same weight over twice
the area and the pressure halves, leaving the same patches actually touching. A wider box of the
same mass has exactly the same friction, and the app now demonstrates that rather than asserting it
— change the size at a fixed mass and watch the number not move.

What does change, and changes enormously, is **rolling versus sliding**, which the app did not model
at all: spheres slid with the same μ as boxes. Rolling resistance is a different mechanism —
the ball and the ground flexing under the contact rather than surfaces being sheared — and it is ten
to a thousand times weaker. On a twelve-degree slope a sphere now rolls away while a cube does not
move at all. A car runs on wheels and rolls; the arrow is named for the mechanism actually acting,
because calling rolling resistance "friction" is how the two come to be thought of as the same thing
with a different number.

### Known and not fixed

A hard landing books about half a per cent of its own impact energy short, so "the books" steps by a
few hundredths of a joule when something drops onto the ground fast. It predates this release —
identical with the change reverted — and it is one-off per impact rather than accumulating.

A rolling shot takes a long time to stop, because that is what rolling means: a ball leaving a
cannon at 6 m/s needs about twelve seconds to come to rest, and until it does it does not fade. The
twenty-object cap and the "bench is full" banner handle the rest.

Verified across 155 rendered frames and 169 graphs spanning every step, both worlds, all eight
shapes, sixteen surface pairs, solidity both ways and every frame of the planet growth: no NaN
reaching the DOM, nothing outside its canvas, no label touching another, every export free of
unresolved custom properties.

## 2.3.1

- **A cannon could not hit the only object on the bench.** Whether bodies were solid depended on how
  many of them there were — which looks like a free optimisation, since one body has nothing to
  collide with, and is a correctness bug: cannons add their shots while the world is running, long
  after that count was taken. A bench holding one object and a cannon was therefore built with
  collisions switched off, and every shot sailed straight through the thing it was aimed at. The
  pair loop over a single body is empty anyway, so the check bought nothing even when it was right.
- **The collisions switch was somewhere nobody would look for it.** It sat at the bottom of a panel
  headed "Other objects (0 of 19)", and a cannon shot hitting the object that was already there
  involves no other objects at all. It now has a section of its own, next to the cannons that feed
  it, with a note on what a given coefficient of restitution actually keeps.
- **"Fires every: once, at the start" was cut off** at the eleven-character field beside the slider.

## 2.3.0

Real surfaces instead of a bare number, solidity you can switch off, and the third step now shows
you the fourth one happening rather than asking you to believe it.

### What changed

- **Step 7 is "Fluids and objects" and step 8 is "Playground."** The last step is where everything
  from the first seven is switched on at once, and calling it "a second object" undersold it.
- **Friction is picked from real pairs of surfaces.** Steel on ice at 0.03, wood on wood at 0.5,
  tyre on dry asphalt at 0.9, a warm racing slick at 1.4 — sixteen pairs, each with the range
  published values actually span and a note on what makes it interesting. The sliders stay
  underneath, because "what would 1.7 do?" is a fair question; it is just no longer the only way in.
  Beside them are the two numbers a coefficient is hard to picture without: the tilt it starts to
  slide at, and the braking it allows in g.
- **Solid objects can be made not solid.** One switch, applying to every pair on the bench including
  whatever the cannons fire. With twenty objects it is the difference between a pile-up and a swarm.
  It is held on under mutual gravitation, and not as a preference: 1/r² has no limit at zero
  separation, and bodies that can pass through each other find it.
- **"Make it a planet" now shows you what it means.** The second mass slides under the first and
  then inflates — the same equation and the same code path, with the mass climbing twenty-four
  orders of magnitude while the object above it does not move and does not change size on screen.
  The surface never moves either: it stays where the object was dropped from, so the run ends
  exactly where the fourth step begins, with nothing snapping into place. The caption reads out the
  surface gravity as it climbs, from 10⁻⁷ m/s² to 9.82.

### Fixes found while verifying

- **"Drop it from" did nothing, and then did the opposite.** `dropHeight` was never declared in the
  state, so `migrate` rebuilt the parameters without it on every reload and every share link; and
  `applyLive` kept its own copy of the starting-position logic that knew nothing about it, so
  dragging the slider put the object at y = 0 rather than raising it. There is now one function that
  decides where an object starts, called by both paths.
- **A world a few hundred pixels across was drawn as a circle running a thousand pixels past every
  edge of the canvas**, with its label placed at a centre that was off the bottom of the drawing.
  Invisible on screen, because SVG clips to its viewBox; very visible in an export. The arc branch
  is not a fallback for "too big to draw" — it is the correct picture of a surface crossing the view
  at any radius — so the test is now simply whether the circle fits.
- **The growth would have stalled in a background tab.** `requestAnimationFrame` stops there
  entirely, and while progress is measured from the wall clock rather than counted in frames, the
  run needed something other than a frame to finish it. It now also declines to animate at all if
  the tab is hidden when it starts, because nobody is watching.
- **The default coefficients matched no named pair**, so the new selector opened on "a value of my
  own" — the app admitting on first sight that it did not know what its own defaults represented.

Verified across 153 rendered frames and 183 graphs — every step, both worlds, every surface pair,
solidity both ways, three drop heights, and every frame of the growth at 2% intervals, plus five
custom worlds from a 500 m rock to a neutron star: no NaN reaching the DOM, nothing outside its
canvas, no label touching another, every export free of unresolved custom properties. Checked again
at 375 px.

## 2.2.0

Inputs on one side, everything the experiment says back on the other — and the sliders became
fields you can type into.

### What changed

- **The sidebar is inputs and nothing else.** Everything measured — how it is moving, the forces on
  it, where it is — has moved into the viewport under the graphs, in a panel of its own. A readout
  at the top of a column of controls meant scrolling past a control to read a number and past a
  number to reach a control.
- **Live commentary moved up** to sit beside the drawing it is commenting on, rather than three
  sections below it.
- **Every slider's value is a field you can type into.** Click it, type, press Enter. It takes the
  same engineering notation as the rest of the app (1.5k, 4k7, 0R47), clamps a value past the ends
  of the slider rather than refusing it, and puts the old value back if you type something that is
  not a number. A slider is the right control for finding out what a quantity does and the wrong one
  for setting it to 9.81.
- **The pointer control is a thruster you aim, not a magnet that is always on.** An arrow shows
  where the pointer lies from the object whether or not anything is being applied; press and hold to
  thrust along it, for exactly as long as you hold. The force is the same however far away the
  pointer is — only its direction comes from where you point, which is a fact about thrusters rather
  than the fact about springs the old model was quietly teaching.
- **The drawing is something you select before it takes the arrow keys.** Until you click it, the
  arrow keys scroll the page, which is what they should do; once selected they steer, and Escape
  hands them back. It only becomes a tab stop at the step where the keys have something to do.

### Fixes found while verifying

- **banner('danger', …) was not a level the renderer knew**, so it fell through to info in silence.
  Both of the warnings that say the model has run out — the object has passed a tenth of the speed
  of light; the Newtonian answer at this field strength should not be believed — have been rendered
  as neutral grey notes for as long as they have existed. A test now pins every level a caller asks
  for against every level the renderer honours.
- **The energy graph at the two-masses step drew a flat line through a stack of identical ticks.**
  The scaler treated any range under 10⁻¹⁵ as a single point, which is a statement about metres
  applied to joules: the kinetic energy there is around 10⁻¹⁹ J, a perfectly good range. The check
  is now relative to the magnitude.
- **Axis numbers were rounded away to nothing.** Every tick on that same graph read 0.00, telling
  the reader the quantity is zero when it is the subject of the step. A common power of ten now
  comes out to the axis label — the ticks read 0, 2, 4, 6, 8 and the unit reads N ×10⁻⁹ — and a step
  of 0.25 no longer prints as 0.3.
- **The unit label shared the right-aligned column the y-tick numbers live in**, and the time label
  was anchored at exactly the x where the last x-tick is centred. Both overlapped in every graph.
  Each now has a row of its own, reserved by the layout rather than hoped for by the renderer.
- **The first and last x-tick numbers strayed outside the plot** — the first into the y-tick column,
  where it touched the bottom number; the last off the right-hand edge of the graph.
- **A live readout of 2.5×10¹⁷ m/s² printed as twenty-three digits**, breaking the layout it landed
  in. Fixed decimals exist for legibility, so past the point where they stop delivering any they
  give way to 2.53×10¹⁷.
- **"Holds up 72358% of its weight"** — arithmetically right, unreadable. A share of the weight
  while it is a share; a multiple once it is more.
- **The inspector pushed the page sideways on a phone.** Its value column does not wrap, which only
  stayed invisible while it lived inside the sidebar's own scroll container.

Verified across 192 rendered frames and 384 graphs spanning 96 parameter combinations — every step,
both worlds, six shapes, four fluids, with walls, cannons, driving and thrusting on: no NaN reaching
the DOM, nothing outside its canvas, no label touching another in a drawing or on an axis, and every
export free of unresolved custom properties. Checked again at 375 px.

## 2.1.0

The bench stops being a diagram: you can now change things while it runs, put it in deep space,
draw the scene, and drive an object around it.

### What changed

- **Changing a value no longer restarts the run.** Set something moving, then drag the push angle
  and watch the path bend from where the object actually is. Sliders now commit on every movement
  of the thumb rather than on release, so the change is something you watch rather than something
  you submit. Only a change that alters *what bodies exist* — a different step, an object added —
  rebuilds anything.
- **Deep space, from step five onwards.** One control removes the floor and the gravitational field
  together, which is the honest pairing: there is no such thing as a world with gravity and nothing
  to stand on. Weight, the normal force and friction go with them, and the arrow picker stops
  offering them rather than offering chips that do nothing.
- **Draw walls and obstacles.** Drag on the drawing to lay down a ramp, a barrier or the side of a
  box, or add four at once. A body rests on a drawn wall exactly as it rests on the ground — same
  normal force, same friction, same settling — and rolls off the end of it, because a segment has
  ends.
- **Cannons.** They give an object an initial velocity and then have nothing more to do with it,
  which is the same lesson as the timed push in step two.
- **Up to twenty objects**, each with its own size, mass and shape, in a list you can add to,
  remove from and edit. Cannon shots count towards the twenty, and when the bench is full the
  cannons stop and say so rather than quietly dropping shots.
- **Take the controls.** Connect an object to the pointer or to the arrow keys and drive it — over
  a ramp you drew, if you like. Both are *forces*: they join the same vector sum as weight and
  friction, get their own arrow, and have their work booked on the same ledger. Moving the object
  directly would give it infinite acceleration and no momentum history, and every arrow around it
  would then be describing a motion that F = ma had no part in.
- **Arrow labels no longer land on each other.** Every label on the drawing is now placed once, as
  a set, so it can be moved out of the way of the others. On a crowded bench the numbers follow the
  selection and the rest keep their arrows — forty pieces of text on one canvas is not a labelling
  problem that spacing can fix.
- **The shapes look like the shapes.** Every outline is drawn from its own path: the teardrop was a
  rectangle before. A car is drawn side-on where there is a floor to drive on and from above in
  space, and there is a balloon.

### New physics

- **Buoyancy**, modelled rather than assumed away. F = ρ_fluid · V · g, so an object less dense
  than the fluid rises — nothing is switched on to make that happen, the comparison simply comes
  out the other way. Volume is taken from the shape, so a car and a cube of the same width displace
  very different amounts. Potential energy is computed against the buoyant mass, which is what keeps
  a floating object from rising for free.
- **Walls as surfaces.** One contact routine serves the ground and every drawn segment, so a ball
  dropped on the floor and the same ball dropped on a wall drawn along the floor bounce to the same
  height, to six decimal places.
- **A spring to the pointer**, with damping near critical, declared as a model. Its stiffness scales
  with mass so a 900 kg car and a 1 kg ball handle the same, which means the strength setting reads
  as an acceleration and F = ma decides the rest.

### Fixes found while verifying

- **A cannon minted energy.** Every shot arrived holding kinetic energy that nothing had paid for,
  and the figure the app labels *the books* — the one it promises does not move — climbed by half a
  muzzle-energy each time it fired. A cannon does work on its shot; that work is now booked, along
  with the potential energy of the height it is fired from.
- **Shape outlines were squashed twice**, once by their own coordinates and again by the shape's
  aspect ratio, which drew the car at a sixth of its height. Outlines now fill their box and the
  aspect is applied once. A test pins it, because both halves look correct on their own.
- **Labels were told they were 11 pixels tall when they render at 14 to 15**, so the placer moved
  them by less than their own height and declared them clear while they still touched.
- **The zero-weight note was stale**, explaining an absent weight in terms of a level surface in
  scenes that have no surface at all. It now says what is actually true: there is no field here, and
  the object has not become weightless.
- **A balloon rested with its neck through the floor** — its support height and its drawn height
  disagreed. Every shape's support is now exactly half its drawn height, and a test checks all of
  them.
- **The friction clamp read the ground's normal** whatever the body was standing on, which would
  have let a box creep sideways for ever on a drawn ramp at any other angle.

Verified across 450 rendered frames spanning 150 parameter combinations — every step, both worlds,
every shape, four fluids, with walls, cannons and driving switched on: no NaN reaching the DOM,
nothing outside its canvas, no label touching another, and every export free of unresolved custom
properties.

## 2.0.0

Rebuilt as one bench that grows in eight steps, rather than thirteen separate labs.

### What changed

- **The Play / Learn / Engineer mode switch is gone.** There is one view.
- **Thirteen tabs became eight steps** on one object: a mass, a push, a second mass, growing that
  second mass into a planet, standing the object on a surface, giving the surface grip, putting it
  in a fluid, and colliding it with something. Parameters accumulate — the mass set in step one is
  the mass in step eight.
- **The Pendulum, Rotation & Torque, Engineer and Challenge labs were removed** along with the
  "what if?" comparison, none of which have a place in that sequence.
- **Every arrow on the object can be hidden.** A picker above the drawing turns each of the nine
  on or off, offers only the ones that exist at that step, and never rescales the ones still
  showing when one is hidden.
- **The graphs stay**, and momentum and energy now appear from the moment anything can move rather
  than arriving as a later topic.
- **The tests were cut from 333 to 239** — the ones that checked prose lengths, label completeness
  and registry consistency are gone, and the physics invariants are all still there.

### New physics

- **Mutual gravitation.** Two masses attract by G·m₁·m₂/r², drawn as a force pointing at the thing
  pulling. `js/gravitation.js` gives worlds as a mass and a radius and computes g from them, so
  changing either changes what everything on that world weighs. A world too large to draw as a
  circle is drawn as the arc of its surface, and that arc straightens on its own as it grows —
  which is why the ground looks flat.
- **Reynolds-number-dependent drag.** One coefficient (Clift–Gauvin) that collapses exactly to
  Stokes' law below Re ≈ 1 and to the familiar constant above Re ≈ 10³. Air, water, honey,
  glycerol and engine oil, each with a density *and* a viscosity. Doubling the speed quadruples
  the drag in air and doubles it in honey, from the same equation.
- **Shape.** Sphere, cube, flat plate, streamlined teardrop and cylinder, each deciding how the
  object sits on a surface, how much fluid it shoves aside and how cleanly. At low Reynolds number
  the shape stops mattering, as it should.
- **A full energy ledger.** Work done by the push is booked as an input, friction and drag as
  heat, collisions as impact — so the totals balance while something is being pushed. They did
  not before, and an app printing "total energy" beside a number that visibly climbs had taught
  the opposite of what it meant to.

### Fixes found while verifying

- Two forces sharing the `weight` id put a zero uniform-field row above the real gravitational
  pull, hiding it entirely. Same-id forces are now merged into one arrow.
- A zero weight printed as a bare "0.00 N" read as "this object is weightless"; it now says the
  surface is level and the weight has nothing to do.
- An inviscid fluid was treated as Re = 0 rather than Re → ∞, which made a vacuum behave like
  treacle.
- Pushing a penetrating body out of the ground handed it free potential energy that nothing
  accounted for, so the totals crept upward through a long contact. Contacts now book the actual
  mechanical energy lost.
- Bodies could pass through each other, and the 1/r² singularity then flung the small one away at
  a fraction of the speed of light. Solid objects now collide.
- A camera scale floor could stop a large scene fitting, pushing its contents off the canvas — the
  failure it was meant to prevent, arriving from the other side.
- Trails kept points from outside the camera window once it began following the object, leaving a
  stray line thousands of pixels outside the viewBox and wrecking every export.
- A field strong enough to matter integrated to NaN and silently emptied the drawing. The
  simulation now holds at a tenth of the speed of light and says why.

Verified across 297 rendered frames spanning 99 parameter combinations — nothing outside its
canvas, no NaN reaching the DOM, every export free of unresolved custom properties.

## The first build

Thirteen labs over one simulation core, with the reality / model / assumption /
approximation disclosure, a live Physics Inspector, synchronised graphs, three modes, side-by-side
comparison and predict-first challenges.
