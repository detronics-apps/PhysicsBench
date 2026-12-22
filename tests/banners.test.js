import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as LEGAL from '../js/legal.js';

/**
 * The severity of a warning is not decoration.
 *
 * `banner('danger', …)` fell through an unrecognised-level check to `info` in
 * silence, so the two warnings that say the model has run out — the object has
 * passed a tenth of the speed of light, the Newtonian answer is badly wrong —
 * were rendered as neutral grey notes for as long as they have existed.
 *
 * This is checked by reading the source rather than the DOM because the widget
 * module needs a document and the point being defended is a pairing between two
 * files: every level a caller uses must be a level the renderer honours.
 */

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

const levelsHonoured = () => {
  const source = read('../js/ui/widgets.js');
  const block = source.match(/const BANNER_CLASS = \{([\s\S]*?)\};/)[1];
  return new Set([...block.matchAll(/(\w+)\s*:/g)].map((m) => m[1]));
};

const levelsUsed = (path) =>
  new Set([...read(path).matchAll(/banner\('([a-z]+)'/g)].map((m) => m[1]));

test('every banner level a caller asks for is one the renderer honours', () => {
  const honoured = levelsHonoured();
  for (const path of ['../js/ui/bench.js', '../js/ui/explain.js']) {
    for (const level of levelsUsed(path)) {
      assert.ok(honoured.has(level),
        `${path} asks for banner('${level}'), which falls back to info in silence`);
    }
  }
});

test('the marks and the classes cover the same set of levels', () => {
  const source = read('../js/ui/widgets.js');
  const marks = new Set([...source.match(/const BANNER_MARK = \{([\s\S]*?)\};/)[1]
    .matchAll(/(\w+)\s*:/g)].map((m) => m[1]));
  assert.deepEqual([...marks].sort(), [...levelsHonoured()].sort());
});

test('the severest warnings are actually asked for at the severest level', () => {
  const bench = read('../js/ui/bench.js');
  // The two places the app admits its model has stopped describing anything.
  assert.match(bench, /banner\('danger',\s*\n?\s*'The object has been accelerated past a tenth/);
  assert.match(bench, /banner\('danger', 'At this field strength/);
});

test('sorting puts the severest first, under either name', () => {
  const source = read('../js/ui/widgets.js');
  const order = source.match(/const order = \{([^}]*)\}/)[1];
  assert.match(order, /danger:\s*0/);
  assert.match(order, /error:\s*0/);
});

/**
 * A panel's `open` option is where it starts, not where it is held.
 *
 * It used to win over the remembered state on every render, so a panel a caller
 * wanted closed by default could never be kept open: the first click on
 * anything inside it re-rendered the sidebar and folded it away again, with the
 * reader's own choice sitting in the store being ignored. "The drawing" holds
 * the zoom, pan and print controls, which are exactly the things you click
 * several times in a row.
 *
 * Checked by reading the source, because the widget module needs a document and
 * what is being defended is a pairing between two files: `section` must be able
 * to tell "not recorded" from "recorded as closed", which it only can if the
 * store's getter does not fill in a default of its own.
 */
test('a remembered panel state wins over the caller default', () => {
  const widgets = read('../js/ui/widgets.js');
  // To the closing brace in the first column — `section`'s options are
  // destructured over several lines, so the first `\n}` is the signature's.
  const block = widgets.match(/export function section\([\s\S]*?\n\}\r?\n/)[0];

  // The recorded value is consulted, and only stands aside when it is absent.
  assert.match(block, /const remembered = sectionStore\.get\(id\)/);
  assert.match(block, /remembered === undefined/);
  // And `open` is only reached through that absent branch.
  assert.ok(!/open === null \? sectionStore\.get\(id\) : open/.test(block),
    'the caller default still overrides the remembered state');
});

test('the section store reports "not set" rather than guessing', () => {
  const main = read('../js/main.js');
  const getter = main.match(/get: \(id\) => state\.ui\.sections\[[^\]]*\][^,\n]*/)[0];
  assert.ok(!getter.includes('??'),
    'the getter fills in a default, so `section` cannot tell unset from closed');
});

/**
 * The printed sheet starts at the drawing.
 *
 * Everything above it — the stepper, the question that opens the step, the
 * arrow picker — is a way of getting to a result rather than part of one, and a
 * printed page is somewhere you already are. Checked in the stylesheet because
 * there is no print rendering to inspect from a test runner.
 */
test('nothing above the drawing reaches the printed page', () => {
  const css = read('../css/print.css');
  const hidden = css.match(/@media print \{([\s\S]*?)display: none !important;/)[1];
  for (const selector of ['.stepper', '#ask', '#vectors', '.app-header', '.sidebar', '#transport']) {
    assert.ok(hidden.includes(selector), `${selector} still prints`);
  }
});

test('each printed section starts on its own page', () => {
  const css = read('../css/print.css');
  const block = css.match(/#graphs,[\s\S]*?\}/)[0];
  for (const selector of ['#graphs', '.measurements', '.print-summary', '.explain-host']) {
    assert.ok(block.includes(selector), `${selector} does not start a page`);
  }
  assert.match(block, /break-before: page/);
  // Older engines need the superseded property as well.
  assert.match(block, /page-break-before: always/);
});

test('the sheet says which experiment it is, without anything above the drawing', () => {
  // The step name moved into the printed summary when the header stopped
  // printing, so a sheet on its own still identifies itself.
  const main = read('../js/main.js');
  assert.match(main, /What was set — step \$\{stageIndex\(state\.stage\) \+ 1\}, \$\{stageById\(state\.stage\)\.label\}/);
});

/**
 * Nothing in the animation loop may replace a control.
 *
 * The transport bar used to be rebuilt a few frames into every run, the moment
 * the recorder had enough to scrub through. On a desktop that window is too
 * short to notice. On a phone a tap lasts about a tenth of a second, and a tap
 * that begins on Pause and ends on a Pause that has been replaced never becomes
 * a click — which is exactly what "the button did nothing" looks like.
 */
test('the timeline is always rendered, so the bar is never rebuilt mid-run', () => {
  const transport = read('../js/ui/transport.js');
  // No conditional around the slider: it is rendered always and disabled until
  // there is something to scrub.
  assert.ok(!/if \(total > 0\.05\) \{\s*bar\.appendChild/.test(transport),
    'the slider is still added conditionally, which rebuilds the bar mid-run');
  assert.match(transport, /class: 'transport__scrub'/);
  assert.match(transport, /disabled: ready \? null : ''/);
});

test('updateTransport nudges the bar and never recreates it', () => {
  const main = read('../js/main.js');
  const fn = main.match(/function updateTransport\(\)[\s\S]*?\n\}/)[0];
  assert.ok(!fn.includes('renderTransportBar'),
    'updateTransport still rebuilds the bar, and it runs on every frame');
});

/**
 * Only the drawing is worth sixty frames a second.
 *
 * A frame that rebuilds the scene, the legend, the readouts and the banners —
 * and the graphs and inspector on top — measured over thirty milliseconds on a
 * desktop, twice the budget. On a phone that saturates the main thread and
 * takes input with it.
 */
test('words and numbers are redrawn on a cadence, and a coarser one on a phone', () => {
  const main = read('../js/main.js');
  const paint = main.match(/function paint\(force = false\)[\s\S]*?\n\}/)[0];
  assert.match(paint, /window\.innerWidth <= 640 \? 6 : 3/);
  // The legend, readouts and banners sit behind the same gate as the graphs.
  assert.match(paint, /if \(refreshNumbers\) \{[\s\S]*?dom\.legend[\s\S]*?dom\.readout[\s\S]*?dom\.banners/);
  // And the drawing itself is not behind it.
  const sceneAt = paint.indexOf('renderScene');
  const gateAt = paint.indexOf('const refreshNumbers');
  assert.ok(sceneAt < gateAt, 'the drawing is being throttled too');
});

/**
 * Zooming keeps the framing you were already looking at.
 *
 * `takeManualView` asked `autoView`, which ignores the current view entirely
 * and answers with the fit-everything box. From `auto` those are the same
 * thing, so it looked right. From `follow` — where Home leaves you — they are
 * not: zooming in threw the reader's magnification away and jumped back out to
 * the whole scene first, so pressing Home and then zooming walked the grid back
 * through 20 m and 5 m to reach the 3 m it was already showing.
 */
test('taking a manual view starts from what is on screen, in any mode', () => {
  const main = read('../js/main.js');
  const fn = main.match(/function takeManualView\(draft\)[\s\S]*?\n\}/)[0];
  assert.ok(!/autoView\(/.test(fn),
    'takeManualView is back on autoView, which discards a follow zoom');
  // sceneCamera is the one that honours all three modes, because it is the same
  // call the renderer makes to decide what to draw.
  assert.match(fn, /sceneCamera\(shownWorld\(\), 'main', state\.view\)/);
});

test('Home holds the zoom rather than handing the framing back', () => {
  const main = read('../js/main.js');
  const home = main.match(/goHome: \(\) => update[\s\S]*?\}, \{ sim: 'none' \}\),/)[0];
  assert.match(home, /mode: 'follow'/);
  assert.ok(!/mode: 'auto'/.test(home), 'Home is throwing the zoom away again');
  // And there is still a way back to framing everything.
  assert.match(main, /fitAll: \(\) => update\(\(draft\) => \{ draft\.view\.camera\.mode = 'auto'; \}/);
});

/**
 * The animation loop stands down when the bench is not showing.
 *
 * `render` empties the bench regions on the way to the gallery, and that was
 * not enough on its own: `paint` runs from the clock and for scrubbing, and it
 * filled the graphs and readouts straight back in on the next frame — so the
 * shelf appeared above a stack of charts belonging to an experiment nobody was
 * looking at. Stopping the clock does not cover it either.
 */
test('paint does nothing while the shelf is showing', () => {
  const main = read('../js/main.js');
  const fn = main.match(/function paint\(force = false\)[\s\S]*?\n\}/)[0];
  assert.match(fn, /if \(state\.page !== 'bench'\) return;/);
  // And the guard is the first thing it does, before any work.
  const guardAt = fn.indexOf("state.page !== 'bench'");
  const workAt = fn.indexOf('renderScene');
  assert.ok(guardAt > 0 && guardAt < workAt, 'the guard must come before the drawing');
});

test('the gallery, the guide and the found list are pages, not extra steps', () => {
  const state = read('../js/state.js');
  // `page` is its own field, and the stepper is left alone.
  assert.match(state, /page: oneOf\(incoming\.page, \['bench', 'examples', 'guide', 'achievements'\], 'bench'\)/);
  const stages = read('../js/stages.js');
  for (const id of ['examples', 'guide', 'achievements']) {
    assert.ok(!new RegExp(`id: '${id}'`).test(stages), `${id} must not be a stage`);
  }
});

/**
 * The welcome runs once, and never over somebody else's link.
 *
 * A share link means the reader has been sent one specific thing by a person
 * who knew what they were sending. Putting a card over it is the app talking
 * across them. A saved timestamp — not a session flag — is what makes "once"
 * mean once rather than once per tab.
 */
test('the welcome is shown once, and not to someone arriving with a link', () => {
  const main = read('../js/main.js');
  assert.match(main, /if \(!state\.ui\.onboardedAt && !location\.hash\.length\) openWelcome\(\);/);
  assert.match(main, /state\.ui\.onboardedAt = new Date\(\)\.toISOString\(\);/);

  // Persisted, and coerced on the way in — a share link carries this field.
  const stateSrc = read('../js/state.js');
  assert.match(stateSrc, /onboardedAt: null,/);
  assert.match(stateSrc, /typeof incoming\.ui\?\.onboardedAt === 'string'/);
});

test('the guide is reachable from the bar and the welcome from the guide', () => {
  const main = read('../js/main.js');
  assert.match(main, /'data-field': 'page:guide'/);
  assert.match(main, /showWelcome: \(\) => openWelcome\(\)/);
});

/**
 * The sidebar is an accordion, and the invariant has two halves.
 *
 * `widgets.js` keeps one panel open once a reader is clicking. It cannot
 * *establish* that: a `<details>` built with its `open` attribute already set
 * fires no `toggle`, so a fresh load, a share link or a restored session would
 * every one of them arrive with a dozen panels open at once. `main.js` folds
 * the extras after each render.
 *
 * Read from the source for the same reason as the tests above — the widget
 * module needs a document, and what is being defended is a pairing across two
 * files. Whether it actually holds is checked by driving the page.
 */
test('opening one grouped panel folds its siblings', () => {
  const widgets = read('../js/ui/widgets.js');

  // The group travels on the node, so a caller can group a list in one pass.
  assert.match(widgets, /function collapseSiblings/);
  assert.match(widgets, /export function grouped/);
  assert.match(widgets, /node\.dataset\.group = group/);

  // And the toggle handler reaches for it there, not in its closure.
  const toggle = widgets.match(/toggle: \(event\) => \{[\s\S]*?\n {6}\},/)[0];
  assert.match(toggle, /event\.target\.dataset\.group/);
  assert.match(toggle, /if \(event\.target\.open && g\) collapseSiblings/);
});

test('a render never leaves two panels open', () => {
  const main = read('../js/main.js');

  assert.match(main, /function soloOpenSection/);
  // Called where the sidebar is filled, not only where a step changes.
  assert.match(main, /for \(const node of bench\.controls\(ctx\)\) dom\.controls\.appendChild\(node\);\r?\n\s*soloOpenSection\(\);/);

  // It keeps the first open panel and closes the rest — it must not close
  // every one of them, which would open the app on a sidebar of headings.
  const block = main.match(/function soloOpenSection\(\)[\s\S]*?\n\}\r?\n/)[0];
  assert.match(block, /if \(!kept\) \{ kept = true; continue; \}/);
  assert.match(block, /node\.open = false/);
});

test('arriving at a step opens exactly the panel that step adds', () => {
  const block = read('../js/main.js').match(/function focusNewSections\([\s\S]*?\n\}\r?\n/)[0];

  // The last new one, so a jump from step one to step seven lands on step
  // seven's panel rather than step two's.
  assert.match(block, /\.pop\(\)/);
  assert.match(block, /const wanted = node === newest/);
});

/**
 * A level only hides. It must never restart the experiment.
 *
 * The chip handler called `rebuild()` first, which builds the world again from
 * the parameters and puts the clock back to zero — so switching from Advanced
 * to Expert two minutes into a run threw the run away. Measured before the fix
 * at 12.2231 m/s on Simple and 0.0061 m/s on Advanced; after it, 12.2231 on
 * all three with the clock held at t = 2 s.
 */
test('changing the detail level re-renders and never rebuilds', () => {
  const main = read('../js/main.js');
  const handler = main.match(/state\.ui\.level = level\.id;[\s\S]*?\n {8}\},/)[0]
    // The comment explaining why it must not rebuild says the word, so the
    // check has to read the code rather than the prose around it.
    .replace(/\/\*[\s\S]*?\*\//g, '');

  assert.ok(!handler.includes('rebuild()'),
    'the level handler rebuilds the world, which resets the clock mid-run');
  assert.match(handler, /render\(\);/);
});

/**
 * The teaching text exists once, and the level decides how much of it renders.
 *
 * Three hand-written versions of the same explanation is three things to keep
 * in step, and the one nobody is looking at is the one that goes stale.
 */
test('one explanation, rendered to the reader’s level', () => {
  const explain = read('../js/ui/explain.js');
  assert.match(explain, /if \(!at\('advanced'\)\) validWhen = null;/);
  assert.match(explain, /if \(!at\('expert'\)\) \{ becomes = null; notes = null; \}/);

  // Bound once where the panels are built, not repeated at twenty call sites.
  const bench = read('../js/ui/bench.js');
  assert.match(bench, /const explain = \(\{ need = 'simple', \.\.\.spec \}\) =>\s*\n?\s*\(ctx\.at\(need\) \? explainSpec\(\{ level: ctx\.level, \.\.\.spec \}\) : null\);/);
});

/**
 * Thirteen closed grey summaries under the measurements is not an invitation.
 *
 * Which panels appear is a separate question from how much of a panel that
 * does appear is rendered. Simple keeps the two that say where you are — the
 * prepared experiment, if one is loaded, and what this step is about.
 */
test('the teaching stack is short at Simple and complete at Expert', () => {
  const bench = read('../js/ui/bench.js');
  const fn = bench.match(/export function explains\(ctx\)[\s\S]*?\n\}\r?\n/)[0];

  // The two that survive Simple carry no `need`, and nothing else is ungated.
  const titles = [...fn.matchAll(/title: (`[^`]*`|'[^']*'),\r?\n(\s*need: '(\w+)',)?/g)]
    .map((m) => ({ title: m[1], need: m[3] || 'simple' }));
  const atSimple = titles.filter((t) => t.need === 'simple').map((t) => t.title);

  assert.deepEqual(atSimple, [
    '`This experiment: ${example.title.toLowerCase()}`',
    '`What this step adds: ${stage.label.toLowerCase()}`',
  ], 'Simple shows more than the two panels that say where the reader is');

  // The equation round-up and its triangles arrive at Advanced.
  assert.ok(titles.some((t) => t.title.includes('The equations on this step') && t.need === 'advanced'));

  // A gated panel returns null, so the stack has to drop them.
  assert.match(fn, /return out\.filter\(Boolean\);/);
});

/**
 * Clicking something must never move the page under the reader.
 *
 * A render replaces a container's children, and a container whose children are
 * replaced loses its scroll offset. This was remembered for two containers by
 * name — the sidebar and the workspace — and on one axis, so scrolling the
 * step bar right to reach "How to use" and clicking it threw the bar back to
 * step one.
 *
 * Naming the containers is the bug. A list has to be added to every time a
 * scroller appears, and the one nobody adds is the one that jumps.
 */
test('every scrolled container is found, not listed, and restored on both axes', () => {
  const main = read('../js/main.js');
  const capture = main.match(/function captureScroll\(\)[\s\S]*?\n\}\r?\n/)[0];

  // Found by walking the document, so a scroller added later is covered.
  assert.match(capture, /document\.querySelectorAll\('\*'\)/);
  assert.match(capture, /node\.scrollTop \|\| node\.scrollLeft/);

  // Both axes go back, and only onto nodes that survived the render.
  const restore = main.match(/const restoreScroll = \(scrolled\)[\s\S]*?\n\};\r?\n/)[0];
  assert.match(restore, /if \(!node\.isConnected\) continue;/);
  assert.match(restore, /node\.scrollTop = top/);
  assert.match(restore, /node\.scrollLeft = left/);

  // Nothing is remembered by name any more.
  assert.ok(!/snap\.sidebar|snap\.viewport/.test(main),
    'a container is still being restored by name, so the next one added will jump');
});

test('a scroll offset is re-applied after layout, not only before it', () => {
  const main = read('../js/main.js');
  const fn = main.match(/function restoreFocus\(snap\)[\s\S]*?\n\}\r?\n/)[0];
  // A container whose new contents are briefly shorter clamps what it is
  // handed, and the clamped value is what sticks.
  assert.match(fn, /requestAnimationFrame\(\(\) => restoreScroll\(snap\.scrolled\)\)/);
  assert.match(fn, /focus\(\{ preventScroll: true \}\)/);
});

/**
 * A control that disappears must not move anything.
 *
 * Hiding the level chips with `display: none` handed the step bar their width,
 * which changed how far it could scroll: a reader who had scrolled right to
 * reach the guide had their offset clamped on the way in — measured at 534 px
 * clamped to 337 — and did not get it back on the way out.
 */
test('hiding the level chips keeps their box', () => {
  const css = read('../css/components.css');
  const rule = css.match(/html:not\(\[data-page='bench'\]\) \.modebar-host \{[^}]*\}/)[0];
  assert.match(rule, /visibility: hidden/);
  assert.ok(!rule.includes('display: none'),
    'the chips still collapse their box, which reflows the step bar');
});

/* ------------------------------------------------- the shared furniture -- */

/**
 * The level switch sits on its own row, above the bar it governs.
 *
 * Sharing a row with the steps made it read as a filter on them. Directly
 * under the wordmark and directly above the steps, it reads as what it is —
 * and it matches where every other Detronics app puts it.
 */
test('the mode bar is its own row, above the steps', () => {
  const main = read('../js/main.js');
  assert.match(main, /class: 'modebar-host'/);
  assert.match(main, /class: 'modebar', role: 'group'/);
  assert.match(main, /class: 'chip modebar__chip'/);

  // Order in the viewport: the mode bar, then the steps.
  const order = main.match(/dom\.viewport = el\('section', \{ class: 'viewport' \}, \[([\s\S]*?)\]\);/)[1];
  assert.ok(order.indexOf('dom.workspaceBar') < order.indexOf('dom.stages'),
    'the steps come before the mode bar');
});

test('the sentence beside the chips is the current mode\u2019s own', () => {
  // Not a description of the control: a reader wants to know what they are
  // looking at, not what the four words mean in the abstract. Whichever of the
  // four is current, the sentence is that one's own note.
  const main = read('../js/main.js');
  const line = main.match(/dom\.levelHint\.textContent = ([\s\S]*?);/)[1];
  assert.match(line, /levelById\(state\.ui\.level\)\.note/, 'a level shows its own note');
  assert.match(line, /INTERACTIVE\.note/, 'and so does Interactive');
});

test('Interactive is a fourth chip in the same bar, and the way out of it', () => {
  const main = read('../js/main.js');
  // The chip, beside the three, pressed when it is the layout in force.
  assert.match(main, /'data-field': `level:\$\{INTERACTIVE\.id\}`/);
  assert.match(main, /class: 'chip modebar__chip modebar__chip--aside'/);

  /*
   * A phone opens in the mode, so leaving it must be one visible tap. Pressing
   * any level chip is also a way out, which is what makes the bar coherent:
   * all four answer "how much of the bench is on screen".
   */
  const levels = main.match(/function renderLevels\(\)[\s\S]*?\n\}/)[0];
  assert.match(levels, /state\.ui\.layout = 'page'/, 'picking a level leaves Interactive');
  assert.match(levels, /setLayout\(inInteractive \? 'page' : 'interactive'\)/);

  // And the overlay carries its own X, because in the mode the bar is hidden.
  const ui = read('../js/ui/stage-ui.js');
  assert.match(ui, /'data-field': 'corner:leave'/);

  /*
   * Hidden is not absent. The mode bar and the step bar stay in the document
   * in this mode, carrying `level:advanced` and `stage:planet` — so the
   * overlay's own copies have to be named differently, or a lookup finds
   * whichever comes first and that is the hidden one.
   */
  assert.match(ui, /`corner:\$\{item\.field\}`/);
});

/**
 * A layout is presentation, exactly like a level.
 *
 * `rebuild()` builds the world again from the parameters and puts the clock
 * back to zero, so switching layout two minutes into a run would throw the
 * run away — the same bug as a slider that resets the simulation.
 */
test('switching layout re-renders and never rebuilds', () => {
  const main = read('../js/main.js');
  const fn = main.match(/function setLayout\(id\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /\brender\(\)/);
  assert.ok(!/\brebuild\(/.test(fn), 'a layout must not rebuild the world');
  assert.match(fn, /state\.ui\.layout = id/, 'and it stores the choice');
});

/**
 * The lock is the escape hatch from the accordion.
 *
 * One panel at a time is right almost always and wrong exactly when somebody
 * is comparing two things. Rather than weaken the default, let them pin one.
 */
test('a locked panel is exempt from every path that folds a panel', () => {
  const widgets = read('../js/ui/widgets.js');
  const main = read('../js/main.js');

  // Opening a sibling.
  assert.match(widgets, /other\.dataset\.locked !== 'true'/);
  // The invariant applied after each render.
  const solo = main.match(/function soloOpenSection\(\)[\s\S]*?\n\}\r?\n/)[0];
  assert.match(solo, /node\.dataset\.locked === 'true'\) continue;/);
  // And arriving at a step.
  const focus = main.match(/function focusNewSections\([\s\S]*?\n\}\r?\n/)[0];
  assert.match(focus, /n\.dataset\.locked !== 'true'/);
});

test('the lock renders whether or not the group was passed to section()', () => {
  // The group is stamped on the node afterwards by `grouped()`, so gating the
  // lock on the `group` argument rendered no locks at all.
  const widgets = read('../js/ui/widgets.js');
  assert.match(widgets, /const lock = lockable \? el\('button'/);
  assert.match(widgets, /'data-locked': lockable \? String\(locked\) : null,/);
});

test('the lock survives a render, and is not filed per step', () => {
  const main = read('../js/main.js');
  // Pinning "The object" open means you want it in view; walking to the next
  // step does not change that, so the key carries no stage.
  assert.match(main, /get: \(id\) => !!state\.ui\.locks\[id\],/);
  assert.match(main, /set: \(id, on\) => \{ state\.ui\.locks\[id\] = on; saveSoon\(\); \},/);
  assert.match(read('../js/state.js'), /locks: sectionFlags\(incoming\.ui\?\.locks\),/);
});

/**
 * The footer is about the app; the sidebar is about the experiment.
 *
 * Sharing, printing and the downloads are things you do to an experiment, so
 * they belong in the column where everything else you do to one already is.
 */
test('the exports moved to the sidebar and the footer took their place', () => {
  const bench = read('../js/ui/bench.js');
  const main = read('../js/main.js');

  // Last in the sidebar, and never lockable — an export you cannot find is an
  // export nobody uses.
  assert.match(bench, /exportSection\(ctx\),\r?\n\s*\]\.filter\(Boolean\), 'controls'\);/);
  assert.match(bench, /\{ key: 'export', open: false, lockable: false \}/);

  const footer = main.match(/function buildFooter\(\)[\s\S]*?\n\}\r?\n/)[0];
  for (const label of ["What's new", 'Licence & terms', 'Imprint & privacy', 'I am new here']) {
    assert.ok(footer.includes(label), `the footer has lost "${label}"`);
  }
  for (const gone of ['SVG', 'PNG', 'CSV', 'Share link']) {
    assert.ok(!footer.includes(`button('${gone}'`), `${gone} is still in the footer`);
  }
});

const licenceText = () => LEGAL.LICENCE.body.map(([, t]) => t).join(' ');
const imprintText = () => LEGAL.IMPRINT.body.map(([, t]) => t).join(' ');

test('each footer panel says something, and none of it is invented', () => {
  // What changed in this build is release content and lives with the guide;
  // the two legal panels live in `js/legal.js`, where a test can hold them
  // against the LICENSE file and against the shipped source.
  assert.match(read('../js/guide.js'), /export const WHATS_NEW = \{/);

  const legal = read('../js/legal.js');
  for (const name of ['LICENCE', 'IMPRINT', 'LICENCE_ID', 'COPYRIGHT']) {
    assert.ok(new RegExp(`export const ${name}`).test(legal), `${name} is missing`);
  }
  /*
   * Checked against the rendered text rather than the source, because the
   * source wraps the sentences across lines and a regex over it is really a
   * test of the line breaks. What matters is what the reader is shown.
   */
  assert.match(licenceText(), /Use it, change it, ship it, teach with it, sell it\./);
  assert.match(imprintText(), /There is no server, no account, no analytics, no cookies/);
});

/**
 * Simple is the controls and the result, and nothing else at all.
 *
 * Three things were still showing there, and each is prose rather than a
 * number a reader is looking for: the explanatory line under every control,
 * the exhaustive per-body readout under the headline tiles, and the panel
 * that says which parts of the model are approximated.
 */
test('the explanatory lines are gone at Simple and back on paper', () => {
  const css = read('../css/components.css');
  assert.match(css, /html\[data-level='simple'\] \.field__hint \{ display: none; \}/);

  // A printed sheet is read away from the app, so it keeps the prose whatever
  // the level was on screen.
  const printBlock = css.match(/@media print \{[\s\S]*?\n\}/)[0];
  assert.match(printBlock, /html\[data-level='simple'\] \.field__hint \{ display: block; \}/);

  // And the level has to reach the stylesheet for either rule to fire.
  const main = read('../js/main.js');
  assert.match(main, /document\.documentElement\.dataset\.level = state\.ui\.level;/);
  assert.match(main, /applyTheme\(\);\r?\n\s*applyLevel\(\);/);
});

test('one rule covers every hint, including ones written later', () => {
  // Thirty call sites is thirty chances to miss one, so the gate is central:
  // `field()` builds its hint through the same helper.
  const dom = read('../js/ui/dom.js');
  assert.match(dom, /export const showHints = \(on\) =>/);
  assert.match(dom, /export const hint = \(text\) => \(hintsShown && text/);
  assert.match(dom, /hint\(hintText\),/);
});

test('the exhaustive readout and the model disclosure wait for Advanced', () => {
  const main = read('../js/main.js');

  // The tiles above it already say what the step is about; this is the same
  // thing exhaustively, and on step one it is a column of velocities under an
  // object that is not moving.
  assert.match(main, /clear\(dom\.inspector\);\r?\n\s*if \(ctx\.at\('advanced'\)\) \{/);
  assert.match(main, /if \(sim\.scenario\?\.disclosure && ctx\.at\('advanced'\)\) \{/);

  // The heading's own note travels with the rest of the prose.
  assert.match(main, /class: 'measurements__note field__hint',/);
});

/**
 * A message you cannot close or shorten is furniture.
 *
 * Step three shows two at once, and written out in full they were 220 px on a
 * phone — 27% of the screen, above the drawing the app is for. Collapsed to
 * their first line they are 83 px, and closing one removes it.
 */
test('every banner can be closed, and stays closed', () => {
  const widgets = read('../js/ui/widgets.js');

  assert.match(widgets, /class: 'banner__close', type: 'button',/);
  assert.match(widgets, /'aria-label': 'Dismiss this message',/);
  // Closed once, gone for the session: it returns null rather than a node.
  assert.match(widgets, /if \(dismissible && dismissed\.has\(id\)\) return null;/);
  // So the callers have to filter rather than track state themselves — which
  // `renderNotices` does on the way to folding two or more into one line.
  assert.match(read('../js/main.js'), /const notices = renderNotices\(bench\.banners\(ctx\)\);/);
  assert.match(read('../js/ui/widgets.js'), /const rows = list\.filter\(Boolean\);/);
  assert.match(widgets, /\.filter\(Boolean\);/);
});

test('a live figure in a banner does not resurrect it', () => {
  // "These two masses attract with 5.46e-9 N" changes whenever a slider
  // moves; keying the dismissal on the whole string would bring it back.
  const widgets = read('../js/ui/widgets.js');
  const keyLine = widgets.match(/const bannerKey = [^\n]*/)[0];
  assert.match(keyLine, /replace\(/);
  // The digits are flattened out, so the key names the message not its value.
  assert.ok(keyLine.includes('#'), 'the key does not normalise numbers away');

  // Dismissals are in memory, not in storage: closing one means "I have read
  // this", not "never tell me again", and a reload is a fresh look.
  assert.match(widgets, /const dismissed = new Set\(\);/);
  assert.ok(!/localStorage[^\n]*dismiss/i.test(widgets), 'dismissals are being persisted');
  // Reset is a fresh start in every sense.
  assert.match(read('../js/main.js'), /reset\(\);\r?\n\s*clearDismissed\(\);/);
});

test('a banner is one line until it is asked for', () => {
  const css = read('../css/components.css');
  const rule = css.match(/\.banner__text \{[^}]*\}/)[0];
  assert.match(rule, /-webkit-line-clamp: 1;/);
  assert.match(css, /\.banner__text\[aria-expanded='true'\] \{ -webkit-line-clamp: unset;/);

  // Keyboard-reachable, because it is a real button rather than a click handler.
  const widgets = read('../js/ui/widgets.js');
  assert.match(widgets, /class: 'banner__text', type: 'button',/);
  // Collapsed unless the caller asks otherwise — a hint arrives readable.
  assert.match(widgets, /'aria-expanded': String\(open\),/);
  assert.match(widgets, /open = false \} = \{\}\) \{/);
});

test('paper gets the whole message and no buttons', () => {
  const css = read('../css/components.css');
  assert.match(css, /@media print \{ \.banner__close \{ display: none; \} \}/);
  const printBlock = css.match(/@media print \{\r?\n\s*\.banner__text \{ -webkit-line-clamp: unset;[\s\S]*?\n\}/)[0];
  assert.match(printBlock, /line-clamp: unset/);
});

/**
 * A level's rule has to hold on every panel, not the one that was in view.
 *
 * "Derived figures wait for Advanced" was applied to the object and the fluid
 * and missed on the world, the surface and the slope, so walking the steps at
 * Simple went 0, 0, 0, 1, 3, 3, 3 read-only grids — the rule looked right from
 * step one and fell apart at step four.
 *
 * Checked over the source rather than per panel, because the failure is
 * always the *next* panel somebody adds.
 */
test('every derived figure grid waits for Advanced', () => {
  const lines = read('../js/ui/bench.js').split('\n');

  // Which function each line sits in, by the nearest declaration above it.
  let fn = '(top level)';
  const ungated = [];
  for (const [i, line] of lines.entries()) {
    const declared = /^(?:export )?function (\w+)/.exec(line);
    if (declared) fn = declared[1];
    if (!line.includes("class: 'dims'")) continue;
    // The recording panel is Expert in its entirety, so its grid needs no gate.
    if (fn === 'recordingSection') continue;
    if (!line.includes("at('advanced')")) ungated.push(`${fn} (line ${i + 1})`);
  }

  assert.deepEqual(ungated, [],
    `read-only grids with no level gate: ${ungated.join('; ')}`);
});

test('the theme control reports its state with three different glyphs', () => {
  const main = read('../js/main.js');
  const line = main.match(/const THEME_GLYPH = [^\n]*/)[0];

  // The brand spec: a half disc for "follow the machine", a sun, a moon. It
  // drew an empty and a filled circle, which is the same shape three times
  // and says nothing about which is light and which is dark.
  assert.match(line, /system: '◐'/);
  assert.match(line, /light: '☀'/);
  assert.match(line, /dark: '☾'/);

  const glyphs = [...line.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.equal(new Set(glyphs).size, 3, 'two states share a glyph');
});

/**
 * Several messages at once fold into one line.
 *
 * One banner is a message; four stacked above the drawing are a wall, and on
 * the second step — which raises two — they were already most of a phone
 * screen. Folded, the reader gets a count and the worst of them, and opens it
 * when they want the rest.
 */
test('two or more notices fold, and one never does', () => {
  const widgets = read('../js/ui/widgets.js');
  const fn = widgets.match(/export function renderNotices\(list\)[\s\S]*?\n\}\r?\n/)[0];

  // Nothing to fold, and nothing to summarise.
  assert.match(fn, /if \(rows\.length === 0\) return null;/);
  assert.match(fn, /if \(rows\.length === 1\) return rows\[0\];/);

  // Worst first, so the summary describes the thing that matters most.
  assert.match(fn, /\['danger', 'error', 'warn', 'ok', 'info'\]/);
  assert.match(fn, /rows\.sort\(/);

  // The count re-tallies as rows are closed, and the fold unwraps at one —
  // a count that still says "3 messages" over two rows is worse than none.
  assert.match(fn, /const left = body\.querySelectorAll\('\.banner'\)\.length;/);
  // The message goes in its own span so the CSS can clamp it to one line.
  assert.match(fn, /summary\.replaceChildren\(/);
  assert.match(fn, /details\.replaceWith\(body\.firstElementChild\);/);
  assert.match(fn, /new MutationObserver\(tally\)/);
});

// --- Interactive: tapping the drawing --------------------------------------

test('the sheet is the sidebar\u2019s own sections, never a second set', () => {
  /*
   * The rule the whole mode rests on. A second copy of a control is two things
   * to keep in step, and it drifts within a month - different parsing,
   * different limits, different names for the same field.
   */
  const bench = read('../js/ui/bench.js');
  const fn = bench.match(/export function sheet\(ctx, target\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /objectSection\(/, 'the object panel is the sidebar\u2019s own');
  assert.match(fn, /pushSection\(/, 'and so is the push');
  assert.match(fn, /sectionsFor\(target\)/, 'and which ones is decided in targets.js');
  // Nothing in the sheet builder may define a control of its own.
  for (const maker of ['numberField(', 'sliderField(', 'selectField(', 'chipField(']) {
    assert.ok(!fn.includes(maker), `the sheet builds its own ${maker} instead of reusing one`);
  }
});

test('the sidebar is not built at all in Interactive', () => {
  /*
   * Hidden is not absent. Four hundred controls still in the document carry
   * the same `data-field` names the sheet uses, and a lookup finds whichever
   * comes first - the hidden one. The corner menus already paid for this bug
   * once.
   */
  const main = read('../js/main.js');
  assert.match(main, /if \(!interactive\(\)\) \{\s*\n\s*for \(const node of bench\.controls\(ctx\)\)/);
});

test('the sheet shows one panel, unwrapped, with no heading', () => {
  /*
   * The sheet already says what it is about along its top, and the thing it
   * is about is six inches away on the drawing. A fold-out heading repeating
   * "object" above the only fields on screen is the app describing its own
   * furniture - and a second section collapsed underneath, which has its own
   * door, is the sidebar growing back.
   */
  const bench = read('../js/ui/bench.js');
  const fn = bench.match(/export function sheet\(ctx, target\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /const id = ids\.includes\(target\?\.focus\) \? target\.focus : ids\[0\]/,
    'the tapped arm picks the panel');
  assert.match(fn, /\.querySelector\('\.section__body'\)/, 'and its contents are what is shown');
  assert.ok(!/\.map\(\(id\) =>/.test(fn), 'never more than one panel');

  // Built open, whatever the sidebar's accordion last remembered - a folded
  // one would leave the sheet empty.
  const main = read('../js/main.js');
  assert.match(main, /state\.ui\.sections\[`\$\{state\.stage\}:\$\{open\.focus\}`\] = true/);
});

test('a panel with nothing in it never opens', () => {
  /*
   * Every section is guarded by the feature that creates it, so walking back
   * from the playground to the fluid step with a wall selected leaves a sheet
   * whose only panel no longer exists. An empty card reads as a failure to
   * load; closing it says what actually happened.
   */
  const main = read('../js/main.js');
  assert.match(main, /if \(open && sheetNodes\.length === 0\) \{\s*\n\s*setSheet\(null\);\s*\n\s*open = null;/);
});

test('adding something puts it on the bench and stops', () => {
  /*
   * It used to open the list it had joined. On a phone that is a panel
   * sliding over the bench at the moment you wanted to look at it - and the
   * thing is already in front of you, in the drawing, where tapping it opens
   * its own settings.
   */
  const main = read('../js/main.js');
  const call = main.match(/renderStageUI\(dom\.stageUI, \{[\s\S]*?\n  \}\);/)[0];
  for (const add of ['addObject', 'addBox', 'addCannon']) {
    assert.match(call, new RegExp(`${add}: ctx\.${add},`), `${add} does more than add`);
  }
});

test('a tap resolves to exactly one thing, and empty space deselects', () => {
  const main = read('../js/main.js');
  /*
   * The hit test runs on the way *down*: a press might become a drag, and a
   * drag has to know what it started on. What the gesture actually was - a
   * tap, a throw, a move - is only known when the finger lifts.
   */
  const down = main.match(/function beginGesture\(event\) \{[\s\S]*?\n\}/)[0];
  assert.match(down, /hitTest\(targetScene\(\), at, \{ minRadius \}\)/);
  // The finger-sized floor is converted from screen pixels where the stage's
  // width is known, not guessed at inside the pure hit test.
  assert.match(down, /22 \* \(VIEW_W \/ stageShape\.w\)/);

  const fn = main.match(/function resolveTap\(hit\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /hit\.kind === 'sky'/, 'empty space is a case, not a null check');
  assert.match(fn, /state\.selectedId = null/, 'and it deselects');
});

test('the satellites are placed without measuring anything', () => {
  /*
   * They follow a moving body, so this runs on every animation frame.
   * A `getBoundingClientRect` here forces the browser to finish laying the
   * page out sixty times a second, which is the whole frame budget.
   */
  const ui = read('../js/ui/stage-ui.js');
  const fn = ui.match(/export function placeSatellites\([\s\S]*?\n\}/)[0];
  assert.ok(!/getBoundingClientRect|offsetWidth|clientWidth/.test(fn));
  assert.match(fn, /node\.style\.transform/);
  assert.match(fn, /Math\.min\(Math\.max\(/, 'and clamped, so a thrown object leaves its buttons behind');
});

test('the background dismisses before it means anything', () => {
  /*
   * Tapping empty space to put something away is the one gesture everybody
   * already knows. The background also opens the fluid - but only once there
   * is nothing to dismiss, or that gesture is gone.
   */
  const main = read('../js/main.js');
  const fn = main.match(/function resolveTap\(hit\) \{[\s\S]*?\n\}/)[0];
  const sky = fn.indexOf("hit.kind === 'sky'");
  const dismiss = fn.indexOf('setSheet(null)');
  const other = fn.indexOf("hit.kind !== 'body'");
  assert.ok(sky >= 0 && dismiss > sky, 'the sky dismisses first');
  assert.ok(other > dismiss, 'and only then opens a panel');
});

test('only a body gets the buttons; everything else opens on one tap', () => {
  // There is nothing to do with the ground but change it, so making the
  // reader tap twice for it would be ceremony.
  const main = read('../js/main.js');
  const fn = main.match(/function resolveTap\(hit\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /if \(hit\.kind !== 'body'\) \{[\s\S]*?setSheet\(\{ \.\.\.hit, focus: sectionsFor\(hit\)\[0\] \}\)/);
});

test('a panel with nothing in it never opens', () => {
  /*
   * Every section is guarded by the feature that creates it, so walking back
   * from the playground to the fluid step with a wall selected leaves a sheet
   * whose only panel no longer exists. An empty card reads as a failure to
   * load; closing it says what actually happened.
   */
  const main = read('../js/main.js');
  assert.match(main, /if \(open && sheetNodes\.length === 0\) \{\s*\n\s*setSheet\(null\);\s*\n\s*open = null;/);

  // And the panel is opened before the sheet is built, or it is built folded
  // and the sheet comes up empty.
  const opened = main.indexOf('state.ui.sections[`${state.stage}:${open.focus}`] = true');
  const built = main.indexOf('const sheetNodes = open ? bench.sheet(ctx, open)');
  assert.ok(opened > 0 && built > opened, 'the panel is opened before the sheet is built');
});

test('every section the sheet can ask for is guarded by its own feature', () => {
  // A panel rendered for something the step does not have is a panel about
  // nothing - and the hit test cannot protect against a step changing under
  // an open sheet.
  const bench = read('../js/ui/bench.js');
  const build = bench.match(/const build = \{[\s\S]*?\n  \};/)[0];
  for (const [id, guard] of [['push', 'applied'], ['world', 'planet'], ['surface', 'ground'],
    ['fluid', 'fluid'], ['walls', 'obstacles'], ['cannons', 'obstacles']]) {
    const line = build.split('\n').find((l) => l.trim().startsWith(`${id}:`));
    assert.ok(line, `no builder for ${id}`);
    assert.ok(line.includes(`f.has('${guard}')`), `${id} is not guarded by ${guard}`);
  }
});

test('the overlay\u2019s actions never reach for the transport bag', () => {
  /*
   * `actions` at module scope in main.js is the transport - play, pause,
   * scrub. The things the menu does live on `ctx`. Writing `actions.addObject`
   * compiles cleanly and throws at the click, which is the worst place to find
   * out, and it has now happened twice in this file: once when the pages were
   * wired, once when the menu was.
   *
   * So the rule is mechanical: nothing inside the overlay's action bag may
   * name `actions` at all.
   */
  const main = read('../js/main.js');
  const call = main.match(/renderStageUI\(dom\.stageUI, \{[\s\S]*?\n  \}\);/)[0];
  const offenders = [...call.matchAll(/\bactions\.(\w+)/g)].map((m) => m[1]);
  assert.deepEqual(offenders, [], `the overlay calls actions.${offenders[0]} - it wants ctx`);
});

test('the menu offers only what the step has', () => {
  // A menu that offers a wall on a step that cannot draw one is a button that
  // does nothing, and the reader cannot tell that from one that is broken.
  const ui = read('../js/ui/stage-ui.js');
  const menu = ui.match(/const menu = menuFor\('menu', \{[\s\S]*?\n  \}\);/)[0];
  for (const field of ['add:object', 'open:objects']) {
    assert.ok(menu.includes(`f.has('objects')`), `${field} is not gated on the objects feature`);
  }
  for (const field of ['add:wall', 'add:box', 'add:cannon', 'open:obstacles']) {
    assert.ok(menu.includes(`f.has('obstacles')`), `${field} is not gated on obstacles`);
  }
  // Arrows and the teaching panel exist on every step, so they are not gated.
  assert.match(menu, /'open:arrows'/);
  assert.match(menu, /'open:explain'/);
});

test('every sheet the menu opens has a name of its own', () => {
  // Falling through to the fluid's name, as this did first, titled the arrow
  // picker "Air".
  const main = read('../js/main.js');
  const titles = main.match(/const MENU_TITLES = \{[\s\S]*?\n\};/)[0];
  for (const kind of ['objects', 'walls', 'cannons', 'arrows', 'explain']) {
    assert.ok(titles.includes(`${kind}:`), `${kind} has no title`);
  }
  assert.match(main, /if \(target\.kind === 'sky'\) return fluidById/, 'only the sky is named after the fluid');
});

test('each object opens its own panel, not the first one\u2019s', () => {
  /*
   * The main object is held in named parameters and the extras in a list, and
   * "the object" meant the main one wherever it was asked for - so tapping a
   * second object opened the *first* object's fields and edited that instead.
   * The per-object editor already existed inside the list; it just was not
   * reachable on its own.
   */
  const bench = read('../js/ui/bench.js');
  const fn = bench.match(/export function sheet\(ctx, target\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /target\.id !== 'main'/, 'the sheet asks which object');
  assert.match(fn, /objectEditor\(ctx, extra\)/, 'and builds that one\u2019s fields');
  assert.match(fn, /objectSection\(ctx, object, f\)/, 'while the main one keeps its own panel');

  // One set of fields, not two: the sidebar renders the same function.
  const list = bench.match(/function objectsSection\(ctx\) \{[\s\S]*?\n\}/)[0];
  assert.match(list, /objectEditor\(ctx, selected\)/);

  // And the push is the main object's; an extra is given motion by its own
  // starting velocity, so a Force button on it would open an empty panel.
  assert.match(fn, /f\.has\('applied'\) && !extra/);
  const main = read('../js/main.js');
  assert.match(main, /canPush: state\.selectedId === 'main'/);
});

// --- Interactive: the controls that can be found by looking ----------------

test('pan, zoom and home are always on screen in Interactive', () => {
  /*
   * Each has a gesture - drag, pinch, double-tap - and none of the gestures can
   * be seen. A reader who has not been told has a drawing they cannot move, and
   * a reader with a mouse has no pinch at all.
   */
  const ui = read('../js/ui/stage-ui.js');
  for (const field of ['pan', 'in', 'out', 'home']) {
    assert.match(ui, new RegExp(`'${field}'`), `no ${field} button`);
  }
  assert.match(ui, /class: 'stage-ui__view'/);
});

test('the wheel zooms in Interactive and only there', () => {
  // On the page layout the wheel scrolls the page; a drawing that swallowed
  // it would trap a reader halfway down with no way past the bench.
  const main = read('../js/main.js');
  const wheel = main.match(/addEventListener\('wheel', \(event\) => \{[\s\S]*?\}, \{ passive: false \}\);/)[0];
  assert.match(wheel, /if \(!interactive\(\) \|\| state\.page !== 'bench'\) return;/);
  assert.match(wheel, /zoomAbout\(state\.view\.camera, about,/, 'about the pointer, not the middle');
  assert.match(wheel, /deltaMode === 1/, 'lines turned into pixels');
});

test('the plus offers what this step can add, and is absent when nothing can', () => {
  const ui = read('../js/ui/stage-ui.js');
  assert.match(ui, /const add = addItems\.length \? menuFor\('add'/, 'not drawn when it would offer nothing');
  assert.match(ui, /f\.has\('fluid'\) \? 'an object' : 'a mass'/, 'a mass until the fluid step');
  // The adds moved out of the hamburger rather than being duplicated there.
  const menu = ui.match(/const menu = menuFor\('menu', \{[\s\S]*?\n  \}\);/)[0];
  assert.ok(!/add:object|add:wall|add:box|add:cannon/.test(menu), 'adds are still in the hamburger too');
});

test('the corner icons are drawn, not typed', () => {
  /*
   * The graphs button was U+25A6, which on a phone renders as a plain square:
   * a Stop button, sitting beside the transport.
   */
  const ui = read('../js/ui/stage-ui.js');
  assert.match(ui, /label: icon\('graph'\)/);
  assert.match(ui, /label: icon\('plus'\)/);
  assert.ok(!ui.includes("label: '\u25A6'"), 'the square glyph is back');
});

test('the height box survives a render while it is being typed in, and Enter commits', () => {
  const ui = read('../js/ui/stage-ui.js');
  assert.match(ui, /const keepHeight = isField && oldHeight\?\.contains\(active\)/);
  assert.match(ui, /if \(e\.key !== 'Enter'\) return;\s*\n\s*actions\.setHeight\(e\.target\.value\);/);
  // And a typed height moves the object now, as the handle beside it does.
  const main = read('../js/main.js');
  const fn = main.match(/function setHeight\(text\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /live\.pos = vec\(/);
});

test('position and velocity in the panel take effect at once', () => {
  /*
   * They were start values only: "moving at" set to zero mid-run left the
   * object going at its old speed under a slider reading 0, which looks like
   * a reading the app calculates and will not let you change.
   */
  const main = read('../js/main.js');
  const set = main.match(/setObject: \(id, patch\) => \{[\s\S]*?\n    \},/)[0];
  assert.match(set, /nudgeLive\(id, patch\);/);
  const nudge = main.match(/function nudgeLive\(id, patch\) \{[\s\S]*?\n\}/)[0];
  assert.match(nudge, /live\.vel = vec\(/);
  assert.match(nudge, /sim\.world\.t > 1e-9/, 'at the start the live update already does it');
  // And an added object always has a material, or its list comes up blank.
  assert.match(main, /shapeId: 'sphere',\s*\n(\s*\/\*[\s\S]*?\*\/\s*\n)?\s*materialId: 'rubber',/);
});

test('delete is top centre, red, and only for an object that was added', () => {
  const ui = read('../js/ui/stage-ui.js');
  assert.match(ui, /actions\.canDelete \? el\('div', \{ class: 'stage-ui__cluster stage-ui__cluster--tc' \}/);
  assert.match(ui, /corner__btn--danger/);
  const main = read('../js/main.js');
  // An added object, or a selected wall or cannon - never the main object,
  // which is not in the list of added ones.
  assert.match(main, /canDelete: !!input\.picked\s*\n\s*\|\| \(!!state\.selectedId && \(state\.bench\.objects \|\| \[\]\)\.some/,
    'the main object is never offered');
});

test('the sheet and the popups stand clear of the timeline', () => {
  /*
   * Fixed to the window, the panel came up over Play, Step and Reset, and the
   * toast and the found-something card landed on them too.
   */
  const css = read('../css/components.css');
  const sheet = css.match(/\.sheet \{[\s\S]*?\n\}/)[0];
  assert.match(sheet, /position: absolute;/);
  assert.match(css, /\.toast,\s*\nhtml\[data-layout='interactive'\]\[data-page='bench'\] \.unlock \{\s*\n\s*bottom: calc\(var\(--chrome-bottom/);
  const main = read('../js/main.js');
  assert.match(main, /setProperty\('--chrome-bottom'/);
});

// --- walls and cannons ------------------------------------------------------

test('the wall curve slider commits on release, snaps to straight, and has a Straight button', () => {
  /*
   * It wrote to the bench on every pixel, which rebuilt the slider while it was
   * being dragged: it stuck and jumped, and exactly straight was luck.
   */
  const bench = read('../js/ui/bench.js');
  const row = bench.match(/function wallRow\(ctx, w, i\) \{[\s\S]*?\n\}/)[0];
  const input = row.match(/input: \(event\) => \{[^\n]*\}/)[0];
  assert.ok(!/setWall/.test(input), 'the input handler writes to the bench again');
  assert.match(row, /change: \(event\) => \{/);
  assert.match(row, /Math\.abs\(v\) < span \* 0\.04 \? 0 : v/);
  assert.match(row, /button\('Straight'/);
});

test('every list deletes one thing with a bin, never the word Remove', () => {
  const bench = read('../js/ui/bench.js');
  assert.ok(!/button\('Remove'/.test(bench), 'a text Remove button is back');
  for (const field of ['wall:delete:', 'cannon:delete:', 'object:delete:']) {
    assert.ok(bench.includes(field), `no bin for ${field}`);
  }
});

test('a selected cannon opens only itself: a name and three sliders', () => {
  const bench = read('../js/ui/bench.js');
  const panel = bench.match(/export function cannonPanel\(ctx, i\) \{[\s\S]*?\n\}/)[0];
  assert.match(panel, /c:name:/);
  assert.match(panel, /cannonAim\(ctx, c, i\)/);
  assert.ok(!/At x|At y/.test(panel), 'position belongs to the handle, not to sliders');
  const main = read('../js/main.js');
  assert.match(main, /\{ kind: 'cannon', index: p\.index \}/);
});

test('anything that can be selected shows it is selected', () => {
  const scene = read('../js/ui/scene-svg.js');
  assert.match(scene, /function drawWalls\(cam, walls, picked = -1\)/);
  assert.match(scene, /function drawCannons\(cam, cannons, picked = -1\)/);
  assert.ok((scene.match(/class: 'scene__picked'|'class', 'scene__picked'/g) || []).length >= 2);
});

test('removing a wall or cannon keeps the selection on the same one', () => {
  const main = read('../js/main.js');
  const fn = main.match(/function shiftPicked\(kind, removed\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /p\.index === removed\) input\.picked = null/);
  assert.match(fn, /p\.index > removed\) input\.picked = \{ kind, index: p\.index - 1 \}/);
});

test('no return is followed by a comment on the next line', () => {
  /*
   * `return` then a block comment that runs over a line break is `return;` -
   * the value on the line after it is never returned. Moving a fold into its
   * own function wrote exactly that, and the cannon's advanced panel would have
   * silently vanished from the sidebar.
   */
  // `fs` is already imported at the top of this file; an ES module has no require.
  const files = fs.readdirSync(new URL('../js/', import.meta.url), { recursive: true })
    .filter((f) => String(f).endsWith('.js'));
  const hits = files.filter((f) => /\breturn\s*\/\*/.test(fs.readFileSync(new URL(`../js/${String(f).replace(/\\/g, '/')}`, import.meta.url), 'utf8')));
  assert.deepEqual(hits, []);
});

test('above the line is the air; the line and below it are what is underfoot', () => {
  const bench = read('../js/ui/bench.js');
  const sheet = bench.match(/export function sheet\(ctx, target\) \{[\s\S]*?\n\}/)[0];
  assert.match(sheet, /target\?\.kind === 'ground'[\s\S]*?surfaceSection\(ctx, object\)/,
    'the ground panel is the surface panel');
  // What the world is made of leads the surface panel, not the fluid panel.
  const surface = bench.match(/function surfaceSection\(ctx, object\) \{[\s\S]*?\n\}/)[0];
  assert.match(surface, /underfootField\(ctx, object\)/);
  const fluid = bench.match(/function fluidSection\(ctx, object\) \{[\s\S]*?\n\}/)[0];
  assert.doesNotMatch(fluid, /underfootField/);

  // In a liquid world the line is the top of the liquid, not the bed.
  const main = read('../js/main.js');
  assert.match(main, /if \(world\.env\?\.surfaceFluid\) \{\s*\n\s*const top = at\(0, world\.env\.surfaceY/);
});

test('the drawing names the fluid above the line and below it', () => {
  const scene = read('../js/ui/scene-svg.js');
  assert.match(scene, /function drawMedia\(cam, world, media\)/);
  const main = read('../js/main.js');
  const fn = main.match(/function mediaNames\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /'Solid ground'/);
  assert.match(fn, /if \(!f\.has\('friction'\) && !f\.has\('fluid'\)\) return null;/,
    'from the step where what the ground is made of is a choice');
  assert.match(fn, /above: f\.has\('fluid'\)/, 'and the word above only once the fluid is');
});
