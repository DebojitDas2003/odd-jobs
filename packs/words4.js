// Talk Shop
(() => {
// Alarm Bells: the words for things that go wrong, and how to read what the machine says about them.
ODD.set({
  id: 'alarmbells',
  ideas: [
    {
      term: 'Error, exception, warning, panic', idea: 'An error is anything that went wrong. An exception is an error that leaves the normal path and looks for somebody to handle it. A panic is the program giving up. A warning only tells you something, and the program goes on.',
      formula: 'warning: go on, exception: exit, panic: over', use: 'Go and Rust return errors as ordinary values and keep panic for bugs. JavaScript, Java and Python throw exceptions.',
      breaks: 'Two hundred warnings scroll by and nobody reads them. The one that mattered was among them. Keep that list close to empty.',
      steps: [
        { kind: 'fill', goal: 'Three messages from your car. What do you do about each?', pic: { type: 'table', cols: ['The car says', 'You'], rows: [['One tyre is flat', ''], ['Washer fluid low', ''], ['Engine in two pieces', '']], wide: [0.58, 0.42] }, slots: [1, 3, 5], want: { 1: 'fix, then go', 3: 'drive on', 5: 'call a truck' }, tray: ['drive on', 'call a truck', 'fix, then go'], no: 'Can you drive on, can you mend it, or is it over?', miss: { 1: 'You have a spare wheel and ten minutes.', 3: 'The car runs well. The windscreen can wait.', 5: 'No spare part in the boot helps with that.' },
          nudge: 'For which one do you not even have to stop?', aha: 'One can wait, one stops you until it is handled, one ends the trip.' },
        { kind: 'pair', goal: 'Which word belongs to which trouble on the road?', pairs: [['warning', 'fluid low: drive on, and see to it soon', 'You were told, and nothing stopped.'], ['exception', 'flat tyre: off the road until it is handled', 'It leaves the road, and somebody has to deal with it.'], ['panic', 'broken engine: this trip is over', 'Nothing goes on from here.'], ['error', 'the loose word for all that went wrong', 'That one says trouble, and not which kind.']],
          nudge: 'Exception and exit begin alike.', aha: 'Warning: drive on. Exception: take the exit. Panic: trip over. Error: the loose word for trouble.' },
        { kind: 'trace', from: 'Nadia', goal: 'Monday, half past eight. Tap what Nadia sorts out.', cmd: 'The [warning] can wait. The [exception] needs somebody to catch it. The [panic] took the stock service down.',
          pic: { type: 'tokens', lines: ['shop  ⟦i:INFO order 88 received⟧', 'shop  ⟦e:Uncaught CardError⟧', 'shop  ⟦w:WARN key ends in 9 days⟧', 'stock ⟦p:panic: index out of range⟧', 'stock exit status 2'] }, path: ['w', 'e', 'p'],
          miss: { i: 'That is good news. Somebody bought something.', w: 'Nine days left, and the shop runs.', e: 'That one left the road, and nobody was there to take it.', p: 'That one ended the program.' },
          nudge: 'Which line can wait nine days?', aha: 'One waits, one looks for a catcher, one has already stopped the program. Start from the end.' },
        { kind: 'choose', from: 'Marek, review', goal: 'What does Marek want?', say: '"Please do not panic here. Return an error, the caller can live without this file."', right: 'Report it back and let the program go on', wrong: [['Stay calm, it is only one missing file', 'Kind, but another panic. This one ends the whole program.'], ['Print a warning and say nothing else', 'Then the caller never hears that the file is missing.'], ['Stop the program before anything worse happens', 'That is what panic does already. Marek wants it gone.']],
          nudge: 'Who should decide whether the trip is over?', aha: 'Panic decides for everybody. An error lets the caller decide.' },
      ],
    },
    {
      term: 'Stack trace, frame, line, cause', idea: 'A stack trace lists the calls that were open when it went wrong. Each row is a frame: one function, with its file and line. A cause is an earlier error that led to this one.',
      formula: 'trace: all frames, frame: one open call', use: '"Send me the trace" means all of it, as text, and not a photo of the first three rows.',
      breaks: 'Every name in the trace is one letter long. The code was shrunk for the release. Load the source map and read it again.',
      steps: [
        { kind: 'fill', goal: 'The vase is broken. Write the report, newest name first.', say: 'Olga asked Ben to get it moved. Ben asked Kofi to carry it. Kofi slipped.', pic: { type: 'grid', cells: [[''], [''], ['']], side: ['1', '2', '3'], wide: 170, max: 60 }, slots: [0, 1, 2], want: { 0: 'Kofi', 1: 'Ben', 2: 'Olga' }, tray: ['Ben', 'Olga', 'Kofi'], no: 'First the hands, then who sent them, then who began it.', miss: { 0: 'Who had it in their hands when it fell?', 1: 'Who had asked Kofi?', 2: 'Who started it all?' },
          nudge: 'Start with the hands that held the vase.', aha: 'Kofi, sent by Ben, sent by Olga. Each one below was waiting for the one above.' },
        { kind: 'pair', goal: 'Which word is which part of the report?', pairs: [['stack trace', 'the whole report, newest at the top', 'That is all the rows together.'], ['frame', 'one row of it: one person, one job', 'That is a single row.'], ['line', 'the exact spot: stairs, third step', 'That says where, to the step.'], ['cause', 'the wet floor that started it all', 'That came before the accident.']],
          nudge: 'A frame is one picture of a film.', aha: 'Trace: the whole film. Frame: one picture of it. Line: the spot. Cause: what came before.' },
        { kind: 'trace', from: 'Ivo', goal: 'An order was not saved. Tap where Ivo sends you.', cmd: 'The [top frame] is in the library. Go to the first [line in our own code], and do read the [cause].',
          pic: { type: 'tokens', lines: ['Error: could not save order', '  at ⟦f1:save⟧ (lib/db.js:⟦l1:41⟧)', '  at ⟦f2:checkout⟧ (src/cart.js:⟦l2:17⟧)', '  at ⟦f3:onPress⟧ (src/page.js:⟦l3:8⟧)', '  [cause]: ⟦ca:Error: disk full⟧'] }, path: ['f1', 'l2', 'ca'],
          miss: { f1: 'That is the top frame, inside the library.', l1: 'That is a line in lib, and lib is not ours.', f2: 'That is the function. Which number is the line?', l2: 'That is a line in our own code, in src.', f3: 'That frame is at the bottom, the oldest call.', l3: 'Ours as well, but one call further from the accident.', ca: 'That is the earlier error. It comes last.' },
          nudge: 'Our own code lives in src. The number after the colon is the line.', aha: 'Top frame: where it fell. First line of ours: where to look. Cause: why.' },
        (r) => {
          const [a, b, c] = r.sample([12, 17, 23, 28, 34, 39, 46, 51, 58, 63, 72, 85], 3);
          return { kind: 'pad', from: 'Python service', goal: 'Which line do you open first, where it really happened?', say: 'It fell over in the night and left you this.', pic: { type: 'code', lines: ['Traceback (most recent call last):', `  File "main.py", line ${a}, in run`, `  File "cart.py", line ${b}, in sum`, `  File "tax.py", line ${c}, in rate`, 'ZeroDivisionError'] }, answer: c, unit: '',
            traps: [[a, 'That is the oldest call. This list puts the newest somewhere else.'], [b, 'That one was only waiting for the next to answer.']],
            nudge: 'Read what stands in the brackets at the top.', aha: `Python puts the newest call last, so it is line ${c}. Many other languages put it first.` };
        },
      ],
    },
    {
      term: 'Throw, catch, finally, rethrow', idea: 'To throw is to stop here and send an error up to whoever called. The nearest catch gets it. To rethrow is to throw the same error again from inside a catch. A finally block runs in every case, error or not.',
      formula: 'try → catch → finally', use: 'Catch where something useful can be done: try again, ask the user, show a message. Everywhere else let it pass.',
      breaks: 'An error vanishes although nobody handled it. Look for a return inside finally: it replaces the error. Keep finally for cleaning up.',
      steps: [
        (r) => {
          const [first, second] = r.pick([[2, 3], [2, 4], [2, 5], [3, 4], [3, 5], [4, 5]]), miss = { 0: 'That is where it starts. Go down from here.' };
          for (let i = first + 1; i < 6; i++) miss[i] = 'It never gets down there. Something held it before.';
          return { kind: 'trace', goal: 'A marble falls from the top floor. Follow it until it stops.', pic: { type: 'grid', side: ['6', '5', '4', '3', '2', '1'], cells: [0, 1, 2, 3, 4, 5].map((i) => [i === 0 ? { art: 'marble', t: 'drops' } : i === first || i === second ? { art: 'basket', t: 'basket' } : { t: 'a hole' }]), wide: 150, max: 50 }, path: Array.from({ length: first }, (_, i) => i + 1), miss, no: 'One floor at a time, from the top down.', tempting: second,
            nudge: 'Which basket does it reach first?', aha: 'The first basket on the way down gets it. A basket below never hears of it.' };
        },
        { kind: 'pair', goal: 'Marbles and baskets. Which word is which?', pairs: [['throw', 'drop the marble: I cannot deal with it', 'That is where the fall begins.'], ['catch', 'the basket that stops the fall', 'That is where the fall ends.'], ['rethrow', 'look at it, then let it fall further', 'It was held for a moment, and goes on falling.'], ['finally', 'sweep the floor, marble or no marble', 'That is done on good days as well.']],
          nudge: 'One of them happens on good days, too.', aha: 'Throw: drop it. Catch: stop it. Rethrow: drop it again. Finally: sweep up either way.' },
        { kind: 'trace', from: 'Selma', goal: 'Selma reads your code aloud. Tap along.', cmd: 'You [catch] it, write it down and [rethrow] it, fine. And [whatever happens], the spinner goes away.',
          pic: { type: 'tokens', lines: ['try {', '  ⟦go:send(order)⟧', '} ⟦ca:catch (e)⟧ {', '  ⟦lg:log(e)⟧', '  ⟦re:throw e⟧', '} ⟦fi:finally⟧ {', '  ⟦sp:spinner.hide()⟧', '}'] }, path: ['ca', 're', 'fi'],
          miss: { go: 'That is where it may go wrong.', ca: 'That is the basket.', lg: 'That writes it down. It does not send it on.', re: 'That lets it fall further.', fi: 'That part runs in every case. It comes last.', sp: 'That is the work. Which word makes it run in every case?' },
          nudge: 'There is no word rethrow in the code. What does it look like?', aha: 'Rethrow is a plain throw inside a catch. Finally is the word for whatever happens.' },
        { kind: 'choose', from: 'Joon', goal: 'Which version does Joon want?', say: '"This catch swallows the error. Handle it, or pass it on."', right: 'catch (e) { log(e); throw e }', wrong: [['catch (e) { log(e) }', 'It is written down, and the caller still thinks all went well.'], ['catch (e) { }', 'That is the swallow itself, in its purest form.'], ['catch (e) { return true }', 'Now it even reports that all went well.']], mono: true,
          nudge: 'Does the caller find out?', aha: 'An error that is caught and not passed on is gone. Log and rethrow, or really deal with it.' },
      ],
    },
    {
      term: 'Bug, crash, hang, leak', idea: 'A bug is a mistake in the code or in its rules. What you notice is something else: a crash ends the program, a hang leaves it there without an answer, a leak takes memory and never gives it back.',
      formula: 'the bug is the cause, the rest is what shows', use: 'Say what you saw before you say what you think. "It hangs" and "it crashed" send people to different places.',
      breaks: 'A restart helps every time, for about a week. Something fills up slowly. Draw the memory as a line over days.',
      steps: [
        { kind: 'trace', goal: 'Tap the story from its beginning.', say: 'The tea machine went dark at five in the morning. That had been coming for days.', pic: { type: 'row', items: [{ art: 'plug', t: 'goes dark' }, { art: 'wrench', t: 'loose pipe' }, { art: 'jug', t: 'tray full' }, { art: 'tapwater', t: 'drip, drip' }], max: 88 }, path: [1, 3, 2, 0], whys: ['Something came before that. Who left the pipe like this?', 'The pipe is loose. What does it do all day?', 'It drips. Where does the water go?', 'Water everywhere. What comes last?'],
          nudge: 'Begin with somebody who went home too early.', aha: 'It went dark at five, but it went wrong at the loose pipe. The bang comes last.' },
        { kind: 'pair', goal: 'Four tea machines, four troubles. Name them.', pairs: [['bug', 'you press tea and you get soup', 'It runs well and does the wrong thing.'], ['crash', 'dark, in the middle of a cup', 'It is off. Nothing runs any more.'], ['hang', '"One moment please", since Monday', 'It is on, and it never answers.'], ['leak', 'a slow drip, and nobody empties the tray', 'It fills up, a little with every cup.']],
          nudge: 'One is gone, one is silent, one fills up.', aha: 'Crash: gone. Hang: there, and silent. Leak: takes and never gives back. Bug: the mistake behind it.' },
        { kind: 'trace', from: 'Tariq', goal: 'What happened on Tuesday? Tap along with Tariq.', cmd: 'First the [leak], then the [hang], then the [crash]. And behind all three, one small [bug].',
          pic: { type: 'tokens', lines: ['each page: ⟦bug:cache.push(page)⟧', 'memory  ⟦lk:200, 900, 3800 MB⟧', '15:02   ⟦hg:no answer for 90 s⟧', '15:10   ⟦cr:process was killed⟧', '15:11   ⟦up:process started again⟧'] }, path: ['lk', 'hg', 'cr', 'bug'],
          miss: { lk: 'That number only ever grows.', hg: 'It is still there, and says nothing.', cr: 'Here it is gone.', up: 'That is the restart. It hides the trouble until next week.', bug: 'That line only adds and never removes. It comes at the end.' },
          nudge: 'What grows, what is silent, what is gone?', aha: 'The crash made the noise, the leak did the work, and one line of code started it.' },
        { kind: 'clues', from: 'Support', goal: 'Which of the four is it? Spend as few minutes as you can.', say: '"The app does not work." That is the whole message.', suspects: ['A crash', 'A hang', 'A leak', 'A wrong rule'], checks: [{ t: 'Ask the customer once more', mins: 5, y: '"It does not work."', n: '"It does not work."' }, { t: 'Is the process still there?', mins: 1, y: 'Yes, for nine days', n: 'No, it is gone', yes: [1, 3], no: [0] }, { t: 'Does it answer a small request?', mins: 2, y: 'Yes, at once', n: 'No answer', yes: [3], no: [0, 1] }, { t: 'Memory over the last nine days', mins: 3, y: 'Climbs and never falls', n: 'Flat all the time', yes: [2], no: [0, 1, 3] }],
          nudge: 'Is it there? Does it answer? Does it grow?', aha: 'Gone, silent, growing or wrong: three quick looks tell the four apart.' },
      ],
    },
    {
      term: 'Syntax, type, reference, range error', idea: 'A syntax error means the code cannot be read at all. A reference error: there is no such name here. A type error: the value is there, and it is the wrong kind of thing. A range error: the right kind, and an impossible size.',
      formula: 'unreadable, unknown, wrong kind, wrong size', use: 'The word before the colon says where to look: at the brackets, at the spelling, at what arrived, or at a number.',
      breaks: '"x is not a function" points at the call. The mistake is often earlier, where x was made. Print it one line before.',
      steps: [
        { kind: 'fill', goal: 'What does the robot in the tool shop answer to each note?', pic: { type: 'table', cols: ['Your note', 'Robot'], rows: [['Bring hammer the me', ''], ['Bring me a flurbel', ''], ['Switch on the hammer', ''], ['Bring me -3 nails', '']], wide: [0.6, 0.4] }, slots: [1, 3, 5, 7], want: { 1: 'Say again?', 3: 'Never heard', 5: 'No switch', 7: 'How many?' }, tray: ['No switch', 'Say again?', 'How many?', 'Never heard'], no: 'Is it the sentence, the word, the thing or the number?', miss: { 1: 'The words are in the wrong order. It cannot even be read.', 3: 'A fine sentence, with a word nobody knows.', 5: 'It knows hammers. They do not do that.', 7: 'It knows nails, too. What is odd about the number?' },
          nudge: 'One sentence is broken. In one, a word is unknown.', aha: 'Broken sentence, unknown name, wrong kind of thing, impossible number. Four ways to go wrong.' },
        { kind: 'pair', goal: 'Which code gets which error?', pairs: [['SyntaxError', 'if (x > 3 {', 'A bracket is missing, so it cannot even be read.'], ['ReferenceError', 'nmae.trim()  // no nmae anywhere', 'Nobody here has that name.'], ['TypeError', 'null.trim()', 'null is well known. It has no trim.'], ['RangeError', '"ab".repeat(-1)', 'Minus one copies: that number is impossible.']], mono: 'both',
          nudge: 'Broken sentence, unknown name, wrong kind, impossible number.', aha: 'Syntax: cannot be read. Reference: no such name. Type: wrong kind of thing. Range: impossible number.' },
        { kind: 'trace', from: 'Leila', goal: 'Four red lines this morning. Tap them as Leila sorts them.', cmd: 'The [syntax error] first, that file never runs. Then the [reference error] and the [type error]. The [range error] is mine.',
          pic: { type: 'tokens', lines: ['a.js  ⟦ref:total is not defined⟧', 'b.js  ⟦typ:cart.sum is not a function⟧', 'c.js  ⟦rng:Invalid array length⟧', 'd.js  ⟦syn:Unexpected token \'}\'⟧'] }, path: ['syn', 'ref', 'typ', 'rng'],
          miss: { ref: 'Nobody here has the name total.', typ: 'It found cart.sum, and cannot call it.', rng: 'An array, and a length that cannot be.', syn: 'The reader stumbled over a bracket.' },
          nudge: 'Which line complains about how it is written?', aha: 'Not defined: no such name. Not a function: a name, and the wrong kind of thing behind it.' },
        { kind: 'choose', from: 'Crash report', goal: 'Which part is undefined here?', say: 'order.user.name stopped with "Cannot read properties of undefined (reading \'name\')".', right: 'order.user', wrong: [['name', 'That is what it was looking for, not where it looked.'], ['order', 'Then it would say: reading \'user\'.'], ['order.user.name', 'That alone stops nothing. You would get undefined and go on.']], mono: true,
          nudge: 'It wanted to read the name. Of what?', aha: 'Look one step to the left of the word in the brackets. That part is missing.' },
      ],
    },
  ],
});
})();
(() => {
// Shelf Maker: where data lies, how it hangs together, and how code finds its way back to it.
ODD.set({
  id: 'shelves',
  ideas: [
    {
      term: 'Array, linked list, set, map', idea: 'An array keeps things in numbered places. In a linked list each thing points to the next. A set only knows what is in it, each thing once. A map finds a value by its key.',
      formula: 'row[2], map.get("bo"), set.has("bo")', use: 'Names differ between languages: a Python list is an array inside, a dict is a map. Ask how it finds things, not what it is called.',
      breaks: 'It was quick with ten rows and crawls with ten thousand. Look for a search through an array inside a loop.',
      steps: [
        (r) => {
          const way = [0, ...r.shuffle([1, 2, 3, 4, 5])], path = way.slice(0, 4), L = 'ABCDEF'; if (path.join() === '0,1,2,3') return null;
          const note = (i) => { const k = way.indexOf(i); return k === 5 ? `${L[i]}: the end` : `${L[i]}: go to ${L[way[k + 1]]}`; };
          return { kind: 'trace', goal: 'Treasure hunt. Start at A and tap your way to the fourth box.', pic: { type: 'grid', cells: [[0, 1, 2], [3, 4, 5]].map((row) => row.map((i) => ({ art: 'box', t: note(i) }))), wide: 110, max: 92 }, path, no: 'Read the note in the box you opened last. The start is A.',
            nudge: 'Each note names the next box. Nothing else does.', aha: 'Four boxes opened to reach number four. On a numbered shelf you go straight there.' };
        },
        { kind: 'pair', goal: 'Four ways to put things away. Match the words.', pairs: [['array', 'numbered shelves: straight to number 4', 'You need the number, and one step.'], ['linked list', 'each box tells you where the next one is', 'That is the treasure hunt.'], ['set', 'a guest list: on it or not, nobody twice', 'That one answers yes or no.'], ['map', 'pigeonholes: say a name, get the mail', 'A name goes in, something comes out.']],
          nudge: 'By number, by name, one by one, or only yes and no?', aha: 'Array: by number. Map: by name. Set: in or out. Linked list: one after the other.' },
        { kind: 'trace', from: 'Renata', goal: 'Tap each thing Renata names.', cmd: 'Use the [set] against doubles. Ask the [map] by [key], not by position. And [index] two is bo again.',
          pic: { type: 'tokens', lines: ['const ⟦arr:rows⟧ = ["ann", "bo", "bo"]', 'const ⟦set:seen⟧ = new Set(rows)', 'const ⟦map:ages⟧ = new Map()', 'ages.set(⟦key:"bo"⟧, ⟦val:41⟧)', 'print(rows[⟦ix:2⟧])'] }, path: ['set', 'map', 'key', 'ix'],
          miss: { arr: 'That is the array. It keeps bo twice.', set: 'That one keeps each name once.', map: 'That one finds an age by a name.', key: 'That is what you ask the map with.', val: 'That is what the map gives back.', ix: 'That is a place in the row, counted from zero.' },
          nudge: 'The key goes in. What comes out is the value.', aha: 'A map is asked by key, an array by index. Index two is the third in the row.' },
        { kind: 'fill', from: 'Pull request', goal: 'Which shelf fits each question?', say: '"Right data, wrong shelf. Look at what is being asked."', pic: { type: 'table', cols: ['Question', 'Use'], rows: [['Was this coupon used?', ''], ['Who came in third?', ''], ['What does item 88 cost?', ''], ['How often is each word used?', '']], wide: [0.68, 0.32] }, slots: [1, 3, 5, 7], want: { 1: 'set', 3: 'array', 5: 'map', 7: 'map' }, tray: ['array', 'set', 'map'], reuse: true, no: 'Look at what is asked: a yes, a place, or something looked up?', miss: { 1: 'Yes or no is all you want to know here.', 3: 'Third: that is a place in a row.', 5: 'An item goes in, a price comes out.', 7: 'Yes or no is not enough. Each word needs its own number.' },
          nudge: 'Yes or no, a place in the row, or something looked up?', aha: 'In or not: a set. Which place: an array. Something by its name: a map, and counting too.' },
      ],
    },
    {
      term: 'Stack, heap, overflow, garbage', idea: 'The stack holds one frame for each open call, with its local values, and clears it when the call returns. The heap holds objects that may live longer. Garbage is what no reference in use reaches any more, and a collector clears it away.',
      formula: 'stack: open calls, heap: objects', use: 'A stack is small, often a few megabytes or less. The heap can take most of the memory you have.',
      breaks: 'Memory grows although there is a garbage collector. Something still holds a reference: a listener, a cache, a timer.',
      steps: [
        { kind: 'trace', goal: 'Which do you finish first? Tap all three in that order.', say: 'You are reading. The phone rings. While you talk, somebody is at the door.', pic: { type: 'row', items: [{ art: 'book', t: 'reading' }, { art: 'phone', t: 'the call' }, { art: 'door', t: 'the door' }], arrows: [], max: 96 }, path: [2, 1, 0], whys: ['Somebody stands outside in the rain. That came last, and it is done first.', 'The caller is still on the line.', 'One thing is still open.'],
          nudge: 'What did you interrupt for what?', aha: 'Started last, finished first. What you left open waits underneath.' },
        { kind: 'pair', goal: 'Desk and storeroom. Which word is which?', pairs: [['the stack', 'the pile of unfinished jobs on your desk', 'The newest lies on top and is done first.'], ['the heap', 'the storeroom, for what stays longer', 'That is large, and in no special order.'], ['stack overflow', 'the pile of jobs hits the ceiling', 'Too many jobs begun, none of them finished.'], ['garbage', 'boxes whose place nobody has noted any more', 'They are still there, and nobody can find them.']],
          nudge: 'Desk, storeroom, ceiling, forgotten boxes.', aha: 'Stack: open jobs, newest on top. Heap: the big storeroom. Garbage: what nobody can find again.' },
        { kind: 'trace', from: 'Viktor', goal: 'Where does it all lie? Tap what Viktor points at.', cmd: 'The [object] goes on the heap, the [plain number] stays on the stack, and after [this line] the object is garbage.',
          pic: { type: 'tokens', lines: ['void load() {', '  int ⟦num:count⟧ = 3;', '  User ⟦ref:user⟧ = ⟦obj:new User("Bo")⟧;', '  print(user.name, count);', '  ⟦clr:user = null⟧;', '}'] }, path: ['obj', 'num', 'clr'],
          miss: { num: 'That is a small local value, on the desk.', ref: 'That is only the note that says where the object lies.', obj: 'That makes the object, in the storeroom.', clr: 'That throws the note away. It comes last.' },
          nudge: 'What says new goes to the storeroom.', aha: 'The note lay on the stack, the object on the heap. Without a note it is garbage.' },
        { kind: 'choose', from: 'Crash report', goal: 'What went wrong here?', say: '"Stack overflow in openFolder. 11,000 frames, and every one of them is openFolder."', right: 'A function calls itself and never stops', wrong: [['Too many objects were kept in the heap', 'That fills the storeroom. This was the desk.'], ['The garbage collector came by too late', 'It tidies the heap. Open calls are none of its business.'], ['A file was too large to fit into memory', 'Then it would say out of memory, and not name 11,000 calls.']],
          nudge: 'What puts one more job on the pile?', aha: 'A stack overflow is too many open calls. More memory only makes it fall later.' },
      ],
    },
    {
      term: 'Node, edge, root, leaf', idea: 'A node is one thing in the net. An edge is the link between two of them. In a tree, the root is the node at the top, and a leaf is a node with nothing below it. Root and leaves are nodes as well.',
      formula: 'root → node → leaf', use: 'Folders, web pages, menus and comment threads are trees. "Walk the tree" means visit every node once, from the root.',
      breaks: 'The walk never ends. Somewhere a node points back up, so it is no tree any more. Keep a set of the nodes you have visited.',
      steps: [
        { kind: 'mark', goal: 'Which pieces can you take off without dropping another?', say: 'A mobile hangs over the cot. The baby is asleep.', pic: { type: 'tree', nodes: ['hook', 'sun', 'moon', 'fish', 'star', 'bird', 'bell'], kids: [[1, 2], [3, 4], [5], [], [], [6], []] }, want: [3, 4, 6], fills: ['sage'], miss: { 0: 'Then the whole mobile is in the cot.', 1: 'Fish and star hang from the sun.', 2: 'The bird hangs from the moon, and the bell from the bird.', 3: 'Nothing hangs from the fish.', 4: 'Nothing hangs from the star.', 5: 'The bell hangs from the bird. It would ring.', 6: 'Nothing hangs from the bell.' },
          nudge: 'Look for the pieces with no string below.', aha: 'Fish, star and bell have nothing below them. All the others carry somebody.' },
        { kind: 'pair', goal: 'Which word names which part of the mobile?', pairs: [['node', 'any piece of it, large or small', 'That fits every piece, wherever it hangs.'], ['edge', 'a string between two pieces', 'That is not a piece, it connects two.'], ['root', 'the hook that all the rest hangs from', 'There is only one of these.'], ['leaf', 'a piece with nothing hanging below it', 'That is where it ends.']],
          nudge: 'Does a tree keep its leaves at the start or at the ends?', aha: 'Root at the top, leaves at the bottom. Programmers draw their trees upside down.' },
        { kind: 'trace', from: 'Bashir', goal: 'The shop menu is a tree. Tap what Bashir names.', cmd: 'Below toys there is one [leaf]. Cut the [edge] above it, and hang it straight from the [root].',
          pic: { type: 'net', spots: [{ x: 0.75, y: 0, t: 'shop' }, { x: 0, y: 1, t: 'toys' }, { x: 1.5, y: 1, t: 'tools' }, { x: 0, y: 2, t: 'kites' }, { x: 1, y: 2, t: 'saws' }, { x: 2, y: 2, t: 'nails' }], links: [{ a: 0, b: 1 }, { a: 0, b: 2 }, { a: 1, b: 3 }, { a: 2, b: 4 }, { a: 2, b: 5 }] }, path: [3, 'l2', 0],
          miss: { 0: 'That is the top, where all begins.', 1: 'That is toys itself. Look below it.', 2: 'That is tools, the other branch.', 3: 'That is the leaf.', 4: 'A leaf too, but it hangs from tools.', 5: 'A leaf too, but it hangs from tools.', l0: 'That line carries toys and all below it.', l1: 'That line carries tools and all below it.', l2: 'That is the line above the leaf.', l3: 'That line belongs to saws.', l4: 'That line belongs to nails.' },
          nudge: 'A leaf is a word in the picture, an edge is a line.', aha: 'Leaf, edge, root. And toys has nothing below it now: it has become a leaf itself.' },
        (r) => {
          const n = r.int(12, 60);
          return { kind: 'pad', from: 'Zofia', goal: 'How many edges must it have?', say: `"One comment tree, ${n} nodes, all connected, no loops. Your file lists ${n} edges. Count again."`, answer: n - 1, unit: 'edges',
            traps: [[n, 'Each node hangs from one line. Except one: which?'], [n + 1, 'Every line you add beyond that makes a loop.'], [n - 2, 'Now one of them hangs from nothing at all.']],
            nudge: 'Try a small one. How many strings do three pieces need?', aha: `Every node but the root hangs from one edge: ${n} nodes, ${n - 1} edges.` };
        },
      ],
    },
    {
      term: 'Pointer, reference, address, dangling', idea: 'An address is the number of a place in memory. A pointer is a variable that holds one. A reference leads to a thing without showing you the number. Dangling means that it leads to something that is gone.',
      formula: 'p holds the address, *p goes there', use: 'In JavaScript, Java and Python, variables hold references to objects. In C you see the address itself and can count with it.',
      breaks: 'Strange values, or a crash that comes and goes. In C, look for memory that is still used after it was freed.',
      steps: [
        { kind: 'mark', goal: 'Number 12 got its door painted red. Which of these lead you to it?', pic: { type: 'row', items: [{ art: 'camera', t: 'photo of 12' }, { art: 'page', t: 'note: no. 12' }, { art: 'page', t: 'note: no. 14' }, { art: 'key', t: 'key to 12' }], max: 88 }, want: [1, 3], fills: ['sage'], miss: { 0: 'The photo is from last year. Its door stays blue for ever.', 1: 'Go to number 12 and look: red.', 2: 'That leads next door.', 3: 'It opens number 12, whatever the colour.' },
          nudge: 'Which lead to the house, and which only remember it?', aha: 'A note with the address leads to the house as it is now. A copy keeps the old one.' },
        { kind: 'pair', goal: 'Houses and notes. Which word is which?', pairs: [['address', 'Mill Lane, number 12', 'That is the place, written as a number.'], ['pointer', 'a note with Mill Lane 12 written on it', 'That is the paper, not the place.'], ['dangling pointer', 'that note, after the house was pulled down', 'The paper is fine. The house is not.'], ['reference', 'a second name for the very same house', 'Two names, one house.']],
          nudge: 'The note is not the address. It carries one.', aha: 'Address: the place. Pointer: the note. Dangling: the note outlived the house. Reference: another name.' },
        { kind: 'trace', from: 'Chidi', goal: 'A bug in C, in one breath. Tap it piece by piece.', cmd: 'You return the [address] of a [local variable]. So the [pointer] is dangling before you even [follow it].',
          pic: { type: 'tokens', lines: ['int *⟦fn:make⟧() {', '  int ⟦loc:n⟧ = 7;', '  return ⟦ad:&n⟧;', '}', 'int *⟦p:p⟧ = make();', 'print(⟦d:*p⟧);'] }, path: ['ad', 'loc', 'p', 'd'],
          miss: { fn: 'That is the name of the function.', loc: 'That one lives only as long as make runs.', ad: 'The sign in front asks: where does it live?', p: 'That is the note that keeps the address.', d: 'The star goes to the place on the note.' },
          nudge: 'The sign & asks for the address. The star goes there.', aha: 'When make returns, its house is pulled down. The note still has the address on it.' },
        { kind: 'choose', from: 'Noor, review', goal: 'What does Noor say about your code?', say: '"You did not copy the basket, you copied the reference. So the test empties the real one."', right: 'Two names lead to one and the same basket', wrong: [['There are now two baskets with equal items', 'That would be a copy. Then the test could empty its own.'], ['The copy is missing a few of the items', 'Nothing is missing. There is no copy at all.'], ['The link to the basket page is out of date', 'Another kind of link. This one is a variable.']],
          nudge: 'How many baskets are there?', aha: 'With objects, b = a gives one thing two names. A copy has to be made on purpose.' },
      ],
    },
    {
      term: 'Recursion, iteration, base case, tail call', idea: 'Recursion: a function solves a task by calling itself on a smaller one. The base case is small enough to answer at once. Iteration does it with a loop. In a tail call, nothing is left to do after the call.',
      formula: 'sum(n) = n + sum(n − 1), sum(0) = 0', use: 'Recursion fits things that hold things of their own kind: folders, menus, comments. A loop fits a plain row.',
      breaks: 'It never comes back, or the stack overflows. Check the base case first, then whether each call really gets something smaller.',
      steps: [
        (r) => {
          const own = Array.from({ length: 4 }, () => r.int(2, 5)), sums = own.map((_, i) => own.slice(i).reduce((a, b) => a + b, 0)), extra = r.shuffle([1, 2, 3].map((k) => sums[0] + k).concat([sums[1] + 1, sums[2] + 1]).filter((x, i, a) => !sums.includes(x) && a.indexOf(x) === i)).slice(0, 2);
          return { kind: 'fill', goal: 'Box in box, the largest on the left. What does each one answer?', say: 'Each box asks the smaller one inside, then adds its own coins. The smallest has nobody to ask.', pic: { type: 'row', items: ['', '', '', ''], under: own.map((n) => `own: ${n}`), max: 76 }, slots: [3, 2, 1, 0], want: Object.fromEntries(sums.map((s, i) => [i, String(s)])), tray: [...sums, ...extra].sort((a, b) => a - b).map(String), no: 'Its own coins, plus what the box inside answered.',
            nudge: 'Who can answer without asking anybody?', aha: `The smallest answers ${sums[3]} by itself. Then the answers come back out, up to ${sums[0]}.` };
        },
        { kind: 'pair', goal: 'Four ways to deal with the boxes. Name them.', pairs: [['recursion', 'ask the smaller box inside the same question', 'Each one asks, and waits.'], ['iteration', 'open them one by one, keep a running total', 'One person does it all, round after round.'], ['base case', 'the smallest box, which answers by itself', 'Without that one, the asking never ends.'], ['tail call', 'pass the running total on, and go home', 'Nobody has to wait for the answer.']],
          nudge: 'Who waits, who goes home, who has nobody to ask?', aha: 'Recursion asks itself. The base case answers. After a tail call you may go home. Iteration is a loop.' },
        { kind: 'trace', from: 'Greta', goal: 'It fell over in production. Tap what Greta names.', cmd: 'The [base case] is fine, but the [recursive call] goes 50,000 deep. Take the [iteration] below instead.',
          pic: { type: 'tokens', lines: ['function total(⟦par:box⟧) {', '  if (⟦ba:!box.inner⟧) return box.n', '  return box.n + ⟦re:total(box.inner)⟧', '}', '', '⟦it:for (const b of boxes)⟧ sum += b.n'] }, path: ['ba', 're', 'it'],
          miss: { par: 'That is the parameter, the box in hand.', ba: 'There the asking stops.', re: 'There total asks itself, one box smaller.', it: 'That is a plain loop. It comes last.' },
          nudge: 'Where does it stop, where does it ask itself, where is the loop?', aha: 'Both give the same sum. The loop needs one frame, the recursion one for each box.' },
        { kind: 'choose', from: 'Anouk', goal: 'Which line is a tail call?', say: '"Make it a proper tail call, so that no frame has to wait."', right: 'return sum(n - 1, total + n)', wrong: [['return n + sum(n - 1)', 'It looks last. But the plus is still waiting for an answer.'], ['return sum(n - 1) * 1', 'Somebody has to come back and multiply.'], ['sum(n - 1, total + n)\nreturn total', 'After the call there is still a line to do.']], mono: true,
          nudge: 'When the call is over, is anything left to do?', aha: 'The call must be the very last thing. Few JavaScript engines make use of it, so test it first.' },
      ],
    },
  ],
});
})();
(() => {
// Race Track: the words engineers use when they talk about how fast something is, and why.
ODD.set({
  id: 'racetrack',
  ideas: [
    {
      term: 'Worst, average and amortised complexity', idea: 'Complexity says how the work grows with the input. Worst case: the unluckiest input. Average case: over typical inputs. Amortised: the cost of a long run of operations, shared out evenly, even if a single one is dear.',
      formula: 'amortised = total cost / number of operations', use: 'Interviewers ask "average or worst?" because hash maps and quicksort differ a lot between the two.',
      breaks: 'Quick in every test, then stuck for one customer. Some real input comes close to the worst case. Ask what is special about it.',
      steps: [
        (r) => {
          const L = r.pick([50, 60, 70]), p = r.pick([20, 30, 40]);
          return { kind: 'pad', goal: 'Share the pit stop out fairly. How long is a lap, then?', say: `Nine laps take ${L} s each. The tenth has a pit stop and takes ${L + p} s.`, pic: { type: 'bars', items: Array.from({ length: 10 }, (_, i) => i === 9 ? { n: L + p, t: '10', fill: 'rose' } : L), under: Array.from({ length: 10 }, (_, i) => String(i + 1)) }, answer: L + p / 10, unit: 's',
            traps: [[L + p / 2, 'That is halfway between the two. But nine of ten laps are quick.'], [L + p, 'That is the slow lap on its own.'], [L, 'Then nobody has paid for the pit stop.']],
            nudge: 'What does each of the ten laps have to add for the stop?', aha: `${p} s shared by ten laps is ${p / 10} s each: ${L + p / 10} s a lap, although no lap takes that.` };
        },
        { kind: 'pair', goal: 'Four things people say at the track. Match them.', pairs: [['complexity', 'how race time grows with the number of laps', 'That is about growing, not about one lap.'], ['worst case', 'the slowest lap that can happen', 'That is a promise: never slower than this.'], ['average case', 'a usual lap on a usual day', 'That one counts on ordinary luck.'], ['amortised', 'the pit stop, shared out over ten laps', 'No luck in it. The bill is shared.']],
          nudge: 'Good luck, bad luck, or a bill that is shared?', aha: 'Average is about luck. Amortised is not: the cheap laps pay for the rare dear one.' },
        { kind: 'trace', from: 'Idris', goal: 'From the docs, in one sentence. Tap along with Idris.', cmd: 'Look-ups are quick in the [average case], but mind the [worst case]. Appending is quick only [amortised].',
          pic: { type: 'tokens', lines: ['hash map look-up', '  ⟦av:O(1) for most data⟧', '  ⟦wo:O(n) if all keys collide⟧', 'array append', '  ⟦cp:O(n) for the one that copies⟧', '  ⟦am:O(1) each, over many appends⟧'] }, path: ['av', 'wo', 'am'],
          miss: { av: 'That is the ordinary day.', wo: 'That is the unluckiest data there is.', cp: 'That is the single dear one. Idris means the shared price.', am: 'That is the price when many share it. It comes last.' },
          nudge: 'Most data, unlucky data, many together.', aha: 'Hash maps count on luck, growing arrays share the bill. Both write O(1), and mean different things.' },
        { kind: 'choose', from: 'Audio team', goal: 'What are they worried about?', say: '"Amortised O(1) is not good enough here. We have 3 ms for each piece of sound."', right: 'Even one slow append would make a click', wrong: [['Appending is too slow, seen over the day', 'Over the day it is cheap. That is what amortised promises.'], ['Amortised is a guess, and we need proof', 'It is no guess. The sum is certain, the single call is not.'], ['It takes up too much memory for sound', 'Nobody mentioned memory. The trouble is one late moment.']],
          nudge: 'What happens at the one append that copies everything?', aha: 'Amortised speaks for all calls together. If every single one has a deadline, ask for the worst case.' },
      ],
    },
    {
      term: 'In place, stable, auxiliary, streaming', idea: 'In place: the input is rearranged where it lies, with hardly any extra memory. That extra is the auxiliary space. Stable: equal items keep their order. Streaming: items are handled one by one and then forgotten.',
      formula: 'space = input + auxiliary space', use: 'Sort by name, then by city with a stable sort, and the names stay in order within each city.',
      breaks: 'You sorted a list in place, and another screen changed as well. It was holding the same list. Sort a copy instead.',
      steps: [
        (r) => {
          const nums = r.shuffle([1, 1, 2, 2, 3]), cars = nums.map((n, i) => `${'ABCDE'[i]}${n}`), out = [...cars].sort((a, b) => a[1] - b[1] || (a < b ? -1 : 1)); if (out.join() === cars.join()) return null;
          return { kind: 'fill', goal: 'Line the cars up by number. Equal numbers keep their order.', say: 'Car A came first, car E came last.', pic: { type: 'group', way: 'down', pics: [{ type: 'row', items: cars, max: 60 }, { type: 'row', items: ['', '', '', '', ''], max: 60, touch: true }] }, slots: [0, 1, 2, 3, 4], want: Object.fromEntries(out.map((x, i) => [i, x])), tray: cars, no: 'Smallest number first. Among equals, the earlier letter.',
            nudge: 'Two cars have the same number. Who was there first?', aha: 'Sorted by number, and among equals nobody was overtaken.' };
        },
        { kind: 'pair', goal: 'Sorting cars in a yard. Which word fits?', pairs: [['in place', 'move the cars about where they stand', 'No second yard is needed for that.'], ['auxiliary space', 'the extra yard you need meanwhile', 'That is room on top of what the cars take.'], ['stable', 'equal cars leave in the order they came', 'That is about equals, not about speed.'], ['streaming', 'wave each car through, keep only a count', 'Nobody parks. Each one is seen once.']],
          nudge: 'Auxiliary is a grand word for extra.', aha: 'In place: no extra yard. Stable: equals keep their order. Streaming: one at a time, then gone.' },
        { kind: 'trace', from: 'Suda', goal: 'Which sort do we take? Tap what Suda compares.', cmd: 'Merge sort is [stable], but look at the [auxiliary space]. Heap sort works [in place] and is [not stable].',
          pic: { type: 'table', cols: ['Sort', 'Equals', 'Extra room'], rows: [['merge', 'keep order', 'n items'], ['heap', 'may swap', 'hardly any'], ['insertion', 'keep order', 'hardly any']] }, path: [1, 2, 5, 4],
          miss: { 0: 'That is its name. Which property is meant?', 1: 'That is about equals in merge sort.', 2: 'That is the extra room of merge sort.', 3: 'That is its name. Which property is meant?', 4: 'That is about equals in heap sort.', 5: 'That is the extra room of heap sort.', 6: 'Nobody has mentioned that one.', 7: 'That row is insertion sort.', 8: 'That row is insertion sort.' },
          nudge: 'Find the row first, then the column.', aha: 'Two questions for every sort: do equals keep their order, and how much extra room does it take?' },
        { kind: 'mark', from: 'Piotr, data export', goal: 'Which of these can you work out while the rows stream past?', say: '"The file has 40 GB, the machine has 4. One pass, and you may keep a handful of numbers."', pic: { type: 'grid', cells: [[{ t: 'Sum' }, { t: 'Exact median' }], [{ t: 'Number of rows' }, { t: 'Largest value' }], [{ t: 'Sorted list' }, { t: 'Average' }]], wide: 160, max: 66 }, want: [0, 2, 3, 5], fills: ['sage'], miss: { 0: 'Add each row to one number. That is all it takes.', 1: 'For the exact middle you need all the values side by side.', 2: 'One more, one more, one more. That fits.', 3: 'Keep the largest so far. One number is enough.', 4: 'The smallest row may come last, so all the others would have to wait.', 5: 'Sum and count are enough for that one.' },
          nudge: 'Must the first row still be around when the last one arrives?', aha: 'Sum, count, largest and average need a number or two. Sorting needs everybody at once.' },
      ],
    },
    {
      term: 'Brute force, heuristic, greedy, dynamic programming', idea: 'Brute force tries everything. A greedy way takes what looks best now, such as the biggest coin first, and never goes back. A heuristic is a rule that mostly works, without a promise. Dynamic programming solves small parts once and builds the answer from them.',
      formula: 'try all, grab now, mostly right, small parts first', use: 'Brute force is fine for ten items, and a good check for a cleverer way. A greedy way needs a reason why it fits the task.',
      breaks: 'It passes three tests and fails the fourth. Compare it with brute force on small inputs: the first difference shows you the mistake.',
      steps: [
        { kind: 'trace', goal: 'Pay exactly 6, with only two coins.', say: 'The ticket machine at the track likes it short.', pic: { type: 'row', items: [{ art: 'coin', t: '4' }, { art: 'coin', t: '3' }, { art: 'coin', t: '3' }, { art: 'coin', t: '1' }, { art: 'coin', t: '1' }], max: 64 }, path: [[1, 2]], tempting: 0, no: 'The two together have to make 6.', miss: { 0: 'The 4 leaves 2 to pay, and there is no coin of 2.', 3: 'The other coin would have to be a 5.', 4: 'The other coin would have to be a 5.' },
          nudge: 'The biggest coin is not always a good start.', aha: '3 and 3. Grabbing the 4 first ends in 4, 1 and 1: one coin more.' },
        { kind: 'pair', goal: 'Four ways to pay 6. Which name fits which?', pairs: [['brute force', 'try every handful of coins there is', 'Slow, and it misses nothing.'], ['biggest first', 'grab what fits now, and never look back', 'Quick, and it cannot change its mind.'], ['heuristic', 'a rule of thumb: mostly good, no promise', 'Useful, as long as nobody asks for the best.'], ['dynamic programming', 'best way to pay 1, then 2, then 3, up to 6', 'Each answer builds on the smaller ones.']],
          nudge: 'Who looks at everything, and who never looks back?', aha: 'Try all, grab, hope, or build on small answers: four ways, four prices.' },
        { kind: 'trace', from: 'Femi', goal: 'Four attempts in one file. Tap them as Femi goes on.', cmd: 'The [brute force] runs till Friday, [biggest first] is wrong for these coins, stopping early is a [heuristic]. Use [dynamic programming].',
          pic: { type: 'tokens', lines: ['1 ⟦gr:pick = biggestThatFits(left)⟧', '2 ⟦dp:best[n] = 1 + min(best[n - c])⟧', '3 ⟦bf:for (s of allSubsets(coins))⟧', '4 ⟦he:if (tries > 1000) return soFar⟧'] }, path: ['bf', 'gr', 'he', 'dp'],
          miss: { bf: 'That goes through every choice there is.', gr: 'That grabs the biggest and moves on.', he: 'That gives up after a while and hopes it is good.', dp: 'That uses the best answers for smaller sums.' },
          nudge: 'All of them, the biggest, good enough, or built from smaller ones?', aha: 'best[n] is made from smaller best answers. That line gives dynamic programming away.' },
        { kind: 'choose', from: 'Ticket 512', goal: 'What do you build?', say: '"Plan 200 stops for the van, within a second. Three percent longer than the best way is fine."', right: 'A heuristic: good routes, no promise', wrong: [['Brute force: try the stops in every order', 'The number of orders has 375 digits.'], ['Dynamic programming: the exact best route', 'For 200 stops its table of parts fits into no computer.'], ['The stops in the order of their street names', 'Quick, and the van crosses town all day long.']],
          nudge: 'Does the ticket ask for the best route?', aha: '"Good enough, and fast" is where a heuristic belongs. Say openly that the best is not promised.' },
      ],
    },
    {
      term: 'Memoise, cache, precompute, lazy', idea: 'All four save work. Precompute: do it before anybody asks. Lazy: do it when it is first needed, not earlier. Memoise: keep the result of a function for each set of arguments. Cache: keep any copy close at hand.',
      formula: 'memo[arguments] = result', use: 'In React, useMemo remembers only the last result. A browser cache keeps files, a CDN keeps them near the user.',
      breaks: 'People see the price of yesterday. The copy outlived the original. For every cache, say when an entry is thrown away.',
      steps: [
        (r) => {
          const [a, b, c] = r.sample(['Oslo', 'Rome', 'Cairo', 'Lima', 'Paris'], 3), asked = r.shuffle([a, a, b, b, c, r.pick([a, b, c])]), firsts = asked.map((x, i) => asked.indexOf(x) === i ? i : -1).filter((i) => i >= 0);
          return { kind: 'mark', goal: 'Every answer goes on a note. Which questions need a walk to the cellar?', say: 'People ask how far it is to a city. The big atlas is in the cellar.', pic: { type: 'row', items: asked, under: ['1', '2', '3', '4', '5', '6'], max: 58 }, want: firsts, fills: ['peach'], miss: Object.fromEntries(asked.map((x, i) => [i, firsts.includes(i) ? `Nobody has asked for ${x} before.` : `The note for ${x} is on the desk already.`])),
            nudge: 'Go from left to right. Is there a note yet?', aha: 'Six questions, three walks. The notes answer the rest.' };
        },
        { kind: 'pair', goal: 'Four ways to spare your legs. Match them.', pairs: [['memoise', 'a note for each question, with its answer', 'One note for each different question.'], ['cache', 'the popular maps, kept up here on the desk', 'A copy, close at hand.'], ['precompute', 'print all distances before we open', 'The work is done before anybody asks.'], ['lazy', 'fetch nothing until somebody asks', 'Maybe nobody will.']],
          nudge: 'Before we open, at the first question, or after it?', aha: 'Precompute: before. Lazy: on demand. Memoise: once per question. Cache: a copy close by.' },
        { kind: 'trace', from: 'Mirjam', goal: 'Why is the page so quick? Tap what Mirjam lists.', cmd: 'The chart is [lazy], the total is [memoised], the years are [precomputed]. Only the logo may stay [cached] longer.',
          pic: { type: 'tokens', lines: ['build: ⟦pre:write years.json⟧', '⟦me:useMemo(() => sum(xs), [xs])⟧', '⟦lz:lazy(() => import("./Chart"))⟧', 'Cache-Control: ⟦ca:max-age=3600⟧'] }, path: ['lz', 'me', 'pre', 'ca'],
          miss: { pre: 'That happens at build time, before anybody comes.', me: 'That keeps the sum until the numbers change.', lz: 'That loads the chart when it is first needed.', ca: 'That lets the browser keep its copy for an hour.' },
          nudge: 'What happens before the user comes, and what waits for one?', aha: 'Four ways round the same work: later, once, earlier, or from a copy nearby.' },
        { kind: 'choose', from: 'Shop owner', goal: 'Why does it go wrong?', say: '"At midnight your page says that we are open." Last week isOpen() was memoised.', right: 'The answer changes, the question does not', wrong: [['The cache is too small for so many shops', 'One shop, one note. The trouble is that the note is old.'], ['It should be lazy and wait for a visitor', 'It did wait. Then it kept the first answer for good.'], ['It should be precomputed early each morning', 'Then it says the same thing all day long.']],
          nudge: 'What does isOpen look at, besides its arguments?', aha: 'Memoise only what depends on the arguments alone. The clock is not one of them.' },
      ],
    },
    {
      term: 'Substring, subsequence, subset, permutation', idea: 'A substring is one piece without gaps. A subsequence may skip, and keeps the order. A subset is any choice, and order does not count. A permutation is all of them in some order. Every substring is also a subsequence.',
      formula: 'substring: no gaps, subsequence: gaps allowed', use: 'Search boxes look for substrings. A diff tool looks for the longest common subsequence. Seating plans are permutations.',
      breaks: 'It works with five items and never ends with thirty. Going through all subsets or all orders explodes. Look for another way.',
      steps: [
        { kind: 'mark', goal: 'Rub out letters of PLANET, move none. Which words can be left?', pic: { type: 'grid', cells: [['PLAN', 'PANT', 'TAP'], ['NET', 'LATE', 'PET']], wide: 104, max: 72 }, want: [0, 1, 3, 5], fills: ['sage'], miss: { 0: 'Rub out E and T. PLAN is left.', 1: 'Rub out L and E. What is left?', 2: 'The T is the last letter. You would have to move it.', 3: 'Rub out the first three.', 4: 'In PLANET the T comes after the E.', 5: 'P, then E, then T: the order is right.' },
          nudge: 'Where does the T stand in PLANET?', aha: 'TAP and LATE need the T earlier. Rubbing out never changes the order.' },
        { kind: 'pair', goal: 'What was done to STREAM each time?', pairs: [['substring', 'cut out one piece: TREA', 'One cut in front, one behind, no gaps.'], ['subsequence', 'rub some out, keep the order: SEM', 'There are gaps, and nobody has moved.'], ['subset', 'a few in a bag, order lost: M, S, A', 'In a bag nobody stands first.'], ['permutation', 'shuffle all six: MASTER', 'Everybody is still there, in other places.']],
          nudge: 'Are there gaps? Is the order kept? Are all still there?', aha: 'Substring: one piece. Subsequence: gaps, same order. Subset: order lost. Permutation: all, shuffled.' },
        { kind: 'trace', from: 'Hugo', goal: 'Hugo looks at your test cases. Tap what is meant.', cmd: 'Search needs a [substring], you return a [subsequence]. The seating plan is a [permutation], not a [subset].',
          pic: { type: 'tokens', lines: ['input: "abcde"', '  1  ⟦sq:"ace"⟧', '  2  ⟦pm:"ecadb"⟧', '  3  ⟦ss:"bcd"⟧', '  4  ⟦st:{ "d", "a" }⟧'] }, path: ['ss', 'sq', 'pm', 'st'],
          miss: { ss: 'That is one piece, without a gap.', sq: 'That one skips letters and keeps the order.', pm: 'All five are there, in another order.', st: 'Two of them, in a bag. It comes last.' },
          nudge: 'One has no gaps, one skips, one has all five.', aha: 'No gaps, gaps, everybody, some. Say which one you mean before you write the loop.' },
        (r) => {
          const n = r.int(4, 7), all = 2 ** n, orders = { 4: 24, 5: 120, 6: 720, 7: 5040 }[n];
          return { kind: 'pad', from: 'Test plan', goal: 'How many cases does that make?', say: `"Test every subset of the ${n} filters. No filter at all is a case as well."`, pic: { type: 'row', items: Array.from({ length: n }, (_, i) => ({ art: 'switch', t: `${i + 1}` })), max: 56 }, answer: all, unit: 'cases',
            traps: [[2 * n, 'That is each filter on its own, on and off. What about two together?'], [all - 1, 'No filter at all is a case as well.'], [orders, 'That counts orders. Filters have none.']],
            nudge: 'One filter makes 2 cases. What does a second one do?', aha: `Each filter doubles it: ${Array(n).fill(2).join(' × ')} = ${all}.` };
        },
      ],
    },
  ],
});
})();
(() => {
// Drawing Room: the words engineers use for the shape of a program.
(() => {
  const odd = (n) => Array.from({ length: n }, (_, i) => 2 * i + 1);
  const even = (n) => Array.from({ length: n }, (_, i) => 2 * i);

  ODD.set({
    id: 'drawingroom',
    ideas: [
      {
        term: 'Coupling, cohesion, encapsulation, abstraction', idea: 'Coupling is how much two parts hang on each other. Cohesion is how well the things inside one part belong together. Encapsulation shuts the inside away. Abstraction shows only what the outside needs to know. Aim for loose coupling and high cohesion.',
        formula: 'couple: between two. cohere: inside one.', use: '"Tightly coupled" means: change one, and the other breaks. "Leaky abstraction" means: you have to know the inside after all.',
        breaks: 'A small change spreads over ten files. Ask of each file why it had to know. Every weak answer is a rope that could be cut.',
        steps: [
          (r) => {
            const names = r.shuffle(['books', 'lamps', 'plates', 'shoes', 'tools', 'toys', 'maps', 'coats', 'paints']), all = [];
            for (let i = 0; i < 9; i++) { if (i % 3 < 2) all.push([i, i + 1]); if (i < 6) all.push([i, i + 3]); }
            const ropes = r.sample(all, 6), start = r.int(0, 8), up = [start];
            for (let i = 0; i < up.length; i++) for (const [a, b] of ropes) { const o = a === up[i] ? b : b === up[i] ? a : -1; if (o >= 0 && !up.includes(o)) up.push(o); }
            if (up.length < 4 || up.length > 6 || ropes.every(([a]) => up.includes(a))) return null;
            const miss = {};
            names.forEach((_, i) => { miss[i] = up.includes(i) ? 'Follow the ropes: that one hangs on too.' : 'No rope leads from the lifted box to that one.'; });
            return { kind: 'mark', goal: `Moving day. You lift the ${names[start]} box. Mark all that comes along.`,
              pic: { type: 'net', spots: names.map((n, i) => ({ x: i % 3, y: Math.floor(i / 3), art: 'crate', under: n, ...(i === start ? { fill: 'butter' } : {}) })), links: ropes.map(([a, b]) => ({ a, b })) },
              touch: names.map((_, i) => i).filter((i) => i !== start), want: up.slice(1), fills: ['rose'], miss,
              nudge: 'A box on a rope may have a rope to the next one.', aha: `One lift, ${up.length} boxes in the air. With fewer ropes you could carry them one at a time.` };
          },
          { kind: 'pair', goal: 'Four words, one removal van. What belongs together?', pairs: [['coupling', 'the ropes from box to box', 'That is between two boxes, not inside one.'], ['cohesion', 'one box, and all of it is for the bathroom', 'That is about what shares a box.'], ['encapsulation', 'the lid is taped, nobody reaches in', 'That keeps hands out of the inside.'], ['abstraction', 'a label: "Bathroom, upstairs"', 'That says what you need to know and no more.']],
            nudge: 'A couple is two. What coheres sticks together, inside one.', aha: 'Rope, contents, lid, label. Few ropes and tidy boxes: loose coupling, high cohesion.' },
          { kind: 'trace', from: 'Yusuf', goal: 'Tap each thing Yusuf talks about.', cmd: 'Checkout is [tightly coupled] to one bank. Let it depend on the [abstraction], and [encapsulate] that public list.',
            pic: { type: 'tokens', lines: ['class Basket {', '  ⟦pub:items = []⟧', '  ⟦tot:total()⟧ { … }', '}', 'interface ⟦abs:Payments⟧ { pay() }', 'function checkout(sum) {', '  ⟦cup:new EuroBank().send(sum)⟧', '}'] }, path: ['cup', 'abs', 'pub'],
            miss: { cup: 'That line names one bank and no other.', abs: 'That only promises a pay(). Any bank could keep the promise.', pub: 'That is the list anybody can reach into.', tot: 'That is a proper door: you ask, it answers. Leave it open.' },
            nudge: 'Which line names one bank? Which name would fit any bank?', aha: 'Coupled: it names one bank. Abstract: any will do. Encapsulated: hands off the list.' },
          (r) => {
            const pool = { dates: ['dayName(day)', 'isWeekend(day)', 'daysLeft(day)'], money: ['addVat(sum)', 'roundCents(sum)', 'toEuro(sum)'], login: ['refreshToken()', 'signOut()', 'checkPin(pin)'] };
            const why = { dates: 'It is given a day. Who else works with days?', money: 'It is given a sum of money. Look for its family.', login: 'That one is about who is signed in.' };
            const rows = r.shuffle(Object.keys(pool).flatMap((k) => r.sample(pool[k], 2).map((f) => [f, k])));
            const want = {}, miss = {};
            rows.forEach(([, k], i) => { want[2 * i + 1] = k; miss[2 * i + 1] = why[k]; });
            return { kind: 'fill', from: 'Marguerite', goal: 'Do what Marguerite asks. Where does each function move?', say: '"utils.ts has no cohesion. Split it into modules with one reason to change each."',
              pic: { type: 'table', cols: ['In utils.ts today', 'Moves to'], rows: rows.map(([f]) => [f, '']), wide: [0.6, 0.4] }, slots: odd(6), want, tray: ['money', 'login', 'dates'], reuse: true, miss, no: 'Look in the brackets: what is the function given?',
              nudge: 'If the tax rules change, which functions change with them?', aha: 'They shared a file and nothing else. Now each file has one topic, and one reason to be opened.' };
          },
        ],
      },
      {
        term: 'Refactor, rewrite, patch, workaround', idea: 'A patch closes one hole. A workaround leaves the hole and goes around it. A refactor changes the shape of the code and keeps what it does. A rewrite starts again from nothing. They differ in size, in risk, and in whether the cause is gone.',
        formula: 'refactor: same results, better shape', use: 'Say the right word in the plan. A "small refactor" that turns out to be a rewrite is how two days become two months.',
        breaks: 'The same fault comes back in another place. It was a workaround, sold as a fix. Write down which of the two it is, and when it goes away.',
        steps: [
          { kind: 'mark', goal: 'Your boat has a hole. Mark what leaves you sailing with the hole.', pic: { type: 'grid', cells: [[{ art: 'jug', t: 'Bail with a jug' }, { art: 'brush', t: 'Tar on the hole' }], [{ art: 'bag', t: 'Move the bags' }, { art: 'wrench', t: 'Fit a new plank' }], [{ art: 'runner', t: 'Row faster' }, { art: 'boat', t: 'Build a new boat' }]], wide: 160, max: 88 }, want: [0, 2, 4], fills: ['rose'],
            miss: { 0: 'The water goes out. How does it get in?', 1: 'That closes it. Smelly, but closed.', 2: 'Dry bags, same hole.', 3: 'The old plank goes, and the hole goes with it.', 4: 'You arrive sooner, and still wet.', 5: 'The new one has no hole yet.' },
            nudge: 'Does water still come in tomorrow?', aha: 'Three ways to live with a hole, three to end it. Out on the lake, the jug comes first.' },
          { kind: 'fill', goal: 'Back on land. What would an engineer call each of these?', pic: { type: 'table', cols: ['What you do to the boat', 'Called'], rows: [['Tar on that one hole', ''], ['Bail on every trip', ''], ['Tidy the inside, sails as before', ''], ['Build a new one from zero', '']], wide: [0.64, 0.36] }, slots: [1, 3, 5, 7], want: { 1: 'patch', 3: 'workaround', 5: 'refactor', 7: 'rewrite' }, tray: ['refactor', 'workaround', 'rewrite', 'patch'], no: 'Ask what is left of the hole, and what is left of the boat.',
            miss: { 1: 'One hole, one small repair.', 3: 'The hole stays. You found a way around it.', 5: 'It sails as before. Only the inside is in better order.', 7: 'Nothing of the old boat is kept.' },
            nudge: 'One of the words says it goes around something.', aha: 'Patch the hole, work around it, refactor the inside, or rewrite the whole boat.' },
          { kind: 'trace', from: 'Tendai', goal: 'Four commits on the branch. Tap the ones Tendai means.', cmd: 'Ship the [patch] tonight. The [refactor] gets its own pull request, and the [workaround] needs a ticket, or it stays for years.',
            pic: { type: 'table', cols: ['Commit', 'Message'], rows: [['a41f', 'Wait 2 s, then login works'], ['9c02', 'Empty cart no longer crashes'], ['77be', 'Split cart.ts, same results'], ['e310', 'New cart, from scratch']], wide: [0.24, 0.76] }, touch: odd(4), path: [3, 5, 1], tempting: 7,
            miss: { 1: 'It waits and hopes. The cause is still in there.', 3: 'One fault, repaired where it was.', 5: 'Same results, another shape.', 7: 'All of it new: a rewrite. Tendai does not mention that one yet.' },
            nudge: 'One repairs, one tidies, one hopes. Which is which?', aha: 'The patch ships, the tidying waits, and the two second nap gets a ticket with a date on it.' },
          (r) => {
            const same = r.sample([['let t = 0', 'let total = 0', 'A new name. It still starts at 0.'], ['if (a) { if (b) go() }', 'if (a && b) go()', 'Both go only when a and b hold.'], ['x = x + 1', 'x += 1', 'Two spellings of the same step.'], ['a ? true : false', 'Boolean(a)', 'Both turn a into true or false.']], 3);
            const moved = r.sample([['if (n > 5)', 'if (n >= 5)', 'With exactly 5 the two part ways.'], ['return null', 'return []', 'Whoever checks for null now gets a list.'], ['name.trim()', 'name', 'Spaces at the ends now stay in.'], ['wait(100)', 'wait(1000)', 'Ten times the wait. Somebody will notice.'], ['x || 10', 'x ?? 10', 'If x is 0, the old line gave 10 and the new one gives 0.'], ['round(p * n)', 'round(p) * n', 'Three times 0.4: the old line gives 1, the new one 0.']], 2);
            const rows = r.shuffle([...same.map((x) => [...x, 0]), ...moved.map((x) => [...x, 1])]), miss = {};
            rows.forEach((x, i) => { miss[2 * i + 1] = x[2]; });
            return { kind: 'mark', from: 'Zsofia', goal: 'Mark the lines that prove the title wrong.', say: '"The title says: refactor only, no functional changes. I count two lines that disagree."',
              pic: { type: 'table', cols: ['Before', 'After'], rows: rows.map((x) => [x[0], x[1]]), wide: [0.54, 0.46] }, touch: odd(5), want: rows.flatMap((x, i) => x[3] ? [2 * i + 1] : []), fills: ['rose'], miss,
              nudge: 'Put a nasty value in: 0, 5, a space, nothing at all.', aha: 'A refactor may touch every line, but no result. Here two results moved, so the title has to change.' };
          },
        ],
      },
      {
        term: 'Factory, singleton, observer, decorator', idea: 'Four patterns, one job each. A factory decides how a thing is made and hands it over. A singleton exists once, for everybody. Observers ask to be told when something happens. A decorator wraps a thing, keeps its shape and adds something.',
        formula: 'makes it, is the only one, gets told, wraps it', use: 'You have used them all: document.createElement is a factory, addEventListener signs up an observer, a higher-order component is a decorator.',
        breaks: 'Tests pass alone and fail together. They share one object and leave things lying in it. Look for a singleton that nobody resets.',
        steps: [
          (r) => {
            const on = r.sample(['moss', 'paper', 'foil', 'cloth', 'film'], 4), tiles = r.shuffle(on), miss = {};
            tiles.forEach((t, i) => { miss[i + 1] = t === on[3] ? 'That is the outside. Start there.' : `Something is still wrapped round the ${t}.`; });
            return { kind: 'trace', from: 'Florist', goal: 'Unwrap the bouquet, one layer at a time.', say: `I wrapped the flowers in ${on[0]}, put ${on[1]} round that, then ${on[2]}, and ${on[3]} came last.`,
              pic: { type: 'row', items: [{ art: 'flower' }, ...tiles], max: 72 }, touch: [1, 2, 3, 4], path: on.slice().reverse().map((t) => tiles.indexOf(t) + 1), count: true, miss,
              nudge: 'What went on last is on the outside.', aha: 'Four layers on, four layers off, and inside are the same flowers as before.' };
          },
          { kind: 'pair', goal: 'Four patterns run this flower shop. Who does what?', pairs: [['factory', '"For a wedding": they choose and make it', 'You say what it is for. They know how it is made.'], ['singleton', 'the only till, used by everybody', 'There is one of it in the whole shop.'], ['observer', 'tulips are in: ring all names on the list', 'Those people asked to be told.'], ['decorator', 'wrapping paper, same flowers inside', 'That goes around and adds something.']], extra: [['the cat asleep in the window', 'Not a pattern. Not even at work.']],
            nudge: 'Who makes, who is alone, who gets told, who wraps?', aha: 'The factory makes, the singleton is single, the observer gets told, the decorator wraps.' },
          { kind: 'trace', from: 'Kenji', goal: 'Four patterns in one breath. Tap them as Kenji names them.', cmd: 'Take both clients from the [factory]. The retry [decorator] stays, and so does the [observer] on the cart, but the [singleton] has to go.',
            pic: { type: 'tokens', lines: ['const lang = ⟦one:Settings.shared⟧.lang', 'const api = ⟦fac:createClient("eu")⟧', 'const pay = ⟦new:new Client("us", 3)⟧', 'const save = ⟦dec:withRetry(api.save)⟧', '⟦obs:cart.on("change", redraw)⟧'] }, path: ['fac', 'dec', 'obs', 'one'], tempting: 'new',
            miss: { one: 'One shared object for the whole app.', fac: 'You say "eu" and get a finished client.', new: 'Made by hand, past the factory. That is what Kenji wants to end.', dec: 'It takes save, and gives back a save that tries again.', obs: 'The cart changes, and redraw gets told.' },
            nudge: 'Look for: create, with, on, shared.', aha: 'The names give them away: create makes, with wraps, on gets told, shared is the only one.' },
          (r) => {
            const n = r.int(2, 5), inner = r.chance(0.6);
            return { kind: 'pad', from: 'Ingrid', goal: `mail fails ${n} times, then it works. How many lines in the log?`, say: '"Two decorators on mail. Mind the order, or the log fills up."',
              pic: { type: 'code', lines: ['// withLog: one line per call', '// withRetry: calls until it works', 'const send =', inner ? '  withRetry(withLog(mail))' : '  withLog(withRetry(mail))', 'send()'] }, answer: inner ? n + 1 : 1, unit: 'in the log',
              traps: inner ? [[n, 'Those are the failures. The try that worked is a call too.'], [1, 'That would be the log on the outside. Here the retry calls the log each time.']] : [[n + 1, 'That many tries, yes. But who calls the log, and how often?'], [n, 'Those are the failures. Does the log see any of them?']],
              nudge: 'Unwrap it from the outside. Who calls whom?', aha: inner ? `The log sits inside the retry, so it sees all ${n + 1} tries. On the outside it would see one call.` : `The log is on the outside and sees one call. Inside the retry it would write ${n + 1} lines.` };
          },
        ],
      },
      {
        term: 'Injection, locator, inversion, composition', idea: 'Dependency injection: a part is handed what it needs. Service locator: it goes and asks for things by name. Inversion of control: the framework calls your code, not the other way round. Composition: build big things out of small parts, instead of inheriting.',
        formula: 'injected: given to you. locator: go and locate.', use: 'React is full of it: props hand things in, the framework decides when your component runs, and screens are composed of smaller components.',
        breaks: 'One small test needs half the app before it can start. Ask of the part you test: where does it get its tools, and could you hand it others?',
        steps: [
          (r) => {
            const things = r.sample(['Scissors', 'Thread', 'Lamp', 'Tape', 'Gloves', 'Clamp', 'Mask'], 5), k = r.int(2, 3);
            const far = r.sample(['from a cupboard down the hall', 'from a coat pocket', 'borrowed from next door'], k);
            const rows = r.shuffle(things.map((t, i) => [t, i < k ? far[i] : 'handed over by the nurse', i < k])), miss = {};
            rows.forEach((x, i) => { miss[2 * i] = x[2] ? 'Nobody laid that out. It gets fetched halfway through.' : 'On the list and on the tray. No surprise there.'; });
            return { kind: 'mark', from: 'Nurse', goal: 'An operation. Which things are missing from the list on the door?', say: 'The list names what I hand over. I cannot check the rest beforehand.',
              pic: { type: 'table', cols: ['Thing', 'How the surgeon gets it'], rows: rows.map((x) => [x[0], x[1]]), wide: [0.32, 0.68] }, touch: even(5), want: rows.flatMap((x, i) => x[2] ? [2 * i] : []), fills: ['rose'], miss,
              nudge: 'What does the nurse not know about?', aha: 'Handed over: known beforehand, easy to swap. Fetched halfway: a surprise when it is not there.' };
          },
          { kind: 'pair', goal: 'Back to the operation. Who or what plays which part?', pairs: [['dependency injection', 'the nurse puts the scissors in your hand', 'You are given it. You did not look for it.'], ['service locator', 'a cupboard: ask for "scissors", get some', 'You go there and ask by name.'], ['inversion of control', '"Wait here. We call you when it is time."', 'Somebody else decides when you run.'], ['composition', 'a team put together from single skills', 'Small parts, joined into something bigger.']], extra: [['the scissors, left to you by grandfather', 'That is inheritance, the other way to get things.']],
            nudge: 'An injection is given to you. A locator makes you go and locate.', aha: 'Injection: given. Locator: go and locate. Inversion: they call you. Composition: joined from parts.' },
          { kind: 'trace', from: 'Paolo', goal: 'Three long words in one review. Tap where each one lives.', cmd: 'The mailer is [injected], fine. The db comes from a [service locator], so inject it too. Do not call start yourself: [inversion of control].',
            pic: { type: 'tokens', lines: ['class Report {', '  constructor(⟦di:mailer⟧) { … }', '  send() {', '    const db = ⟦loc:locator.get("db")⟧', '    const log = ⟦new:new FileLog()⟧', '  }', '}', 'framework.onReady(⟦ioc:start⟧)'] }, path: ['di', 'loc', 'ioc'], tempting: 'new',
            miss: { di: 'Handed in from outside, before the work begins.', loc: 'Report goes and asks for it by name, halfway through.', new: 'Made on the spot. Neither handed in nor looked up.', ioc: 'No brackets: the framework will call it when it is ready.' },
            nudge: 'What is handed in, what is asked for, what gets called later?', aha: 'The constructor is the tray, the locator is the cupboard, and the framework says when.' },
          { kind: 'order', from: 'Thandiwe', goal: 'Put the lines of the composition root in an order that runs.', say: '"No container. Wire it by hand in one composition root: build what others need first, then hand it in."', steps: [{ t: 'config = readConfig()', after: [], why: '' }, { t: 'db = new Db(config)', after: [0], why: 'Db is handed the config, and there is no config yet.' }, { t: 'mailer = new Mailer(config)', after: [0], why: 'The mailer is handed the config, and there is no config yet.' }, { t: 'cart = new Cart(db)', after: [1], why: 'The cart is handed a db that nobody has built yet.' }, { t: 'shop = new Shop(cart, mailer)', after: [2, 3], why: 'The shop wants a cart and a mailer. One of them is still missing.' }, { t: 'shop.db = locator.get("db")', never: true, why: 'That is the cupboard again. Thandiwe wants things handed in.' }], obvious: [4, 3, 1, 2, 0],
            nudge: 'Look inside the brackets: what must exist already?', aha: 'One place builds everything, from the ground up. No other file needs to know how.' },
        ],
      },
      {
        term: 'Monolith, microservice, module, layer', idea: 'A monolith is one program, released as one. A microservice is a small program with releases of its own, reached over the network. A module groups code by topic, a layer by kind of work. You find both inside monoliths and inside services.',
        formula: 'monolith = one stone', use: 'A monolith with clean modules is a good place to start. Splitting pays when teams or loads get in each other\'s way.',
        breaks: 'One tap crosses five services and nobody can say where it got slow. A function call became a network call, and those can be slow, fail or arrive twice.',
        steps: [
          (r) => {
            const bad = r.int(0, 1), two = r.chance(0.7), off = two ? [4, 7 + bad] : [4];
            const homes = [0, 1, 2, 3, 5, 6], cold = two ? [0, 1, 2, 3, 5 + bad] : [0, 1, 2, 3], miss = {};
            homes.forEach((h) => { miss[h] = cold.includes(h) ? 'Follow its pipe. That boiler is off tonight.' : 'That cabin has a boiler of its own, and it runs.'; });
            const flip = r.chance(0.5), who = r.sample(['Ada', 'Bo', 'Cem', 'Dina', 'Eli', 'Fay', 'Gus', 'Hana'], 6);
            const spot = (x, y, art, under, id) => ({ x: flip ? 3 - x : x, y, art, under, ...(off.includes(id) ? { fill: 'rose' } : {}) });
            return { kind: 'mark', goal: `${two ? 'Two boilers are' : 'One boiler is'} off tonight. Who gets a cold shower?`, say: 'Four flats in one big house, and two cabins next door.', pic: { type: 'net', spots: [spot(0, 0, 'door', who[0], 0), spot(1, 0, 'door', who[1], 1), spot(0, 2, 'door', who[2], 2), spot(1, 2, 'door', who[3], 3), spot(0.5, 1, 'fire', 'off', 4), spot(2, 0, 'house', who[4], 5), spot(3, 0, 'house', who[5], 6), spot(2, 1, 'fire', off.includes(7) ? 'off' : 'on', 7), spot(3, 1, 'fire', off.includes(8) ? 'off' : 'on', 8)], links: [{ a: 0, b: 4 }, { a: 1, b: 4 }, { a: 2, b: 4 }, { a: 3, b: 4 }, { a: 5, b: 7 }, { a: 6, b: 8 }] },
              touch: homes, want: cold, fills: ['sky'], miss, nudge: 'Follow the pipe from each home to its boiler.', aha: two ? 'The shared boiler chills four homes, the small one chills one. But who looks after them all?' : 'One boiler off, four cold homes. The cabins never notice, but each has its own to look after.' };
          },
          { kind: 'pair', goal: 'Houses and cabins again. Which word fits where?', pairs: [['monolith', 'one big house, one boiler for all', 'One thing: it runs or stops as a whole.'], ['microservice', 'a cabin with its own boiler, reached by phone', 'It stands alone, and you have to ring it up.'], ['module', 'a room with a door, for one purpose', 'It sits inside a house, sorted by topic.'], ['layer', 'a floor: the stairs reach only the next one', 'It lies across the whole house.']], extra: [['the muddy path between the cabins', 'That is the network. It floods now and then.']],
            nudge: 'Mono is one. A layer of a cake lies right across it.', aha: 'Two words for how it is released: monolith, microservice. Two for how it is sorted: module, layer.' },
          (r) => {
            const mods = r.shuffle(['cart', 'users', 'billing']), lays = ['screen', 'route', 'rules', 'data'], ends = ['tsx', 'api', 'ts', 'sql'], m = r.int(0, 2), l = r.int(0, 3), down = r.chance(0.5);
            const want = [], miss = {};
            lays.forEach((lay, y) => mods.forEach((mod, x) => {
              const id = y * 3 + x, yes = down ? x === m && y !== l : y === l && x !== m;
              if (yes) want.push(id);
              miss[id] = yes ? 'That one is allowed too. Read down, then across.' : x === m && y === l ? (down ? `Right module, but that is its ${lay} layer.` : `Right layer, but ${mod} was left out.`) : down ? `That belongs to the ${mod} module.` : `That is in the ${lay} layer.`;
            }));
            return { kind: 'mark', from: 'Rashid', goal: 'Mark every file you may change.', say: down ? `"Keep the change inside the ${mods[m]} module, and do not touch its ${lays[l]} layer."` : `"The change belongs in the ${lays[l]} layer of every module except ${mods[m]}."`,
              pic: { type: 'grid', head: mods, side: lays, cells: lays.map((_, y) => mods.map((mod) => `${mod}.${ends[y]}`)), wide: 100, max: 56 }, want, fills: ['sage'], miss,
              nudge: 'One of the two words is a column, the other is a row.', aha: 'A module runs down, by topic. A layer runs across, by kind of work. Every file sits in one of each.' };
          },
          { kind: 'flaw', from: 'Oksana', goal: 'Which part ties the three services together?', say: '"Microservices, they said. Yet when Orders renames one column, three teams have to release on the same night."', parts: [
            { t: 'App', art: 'phone', at: [0, 0], why: 'It talks to the gateway and knows nothing about columns.' },
            { t: 'Gateway', art: 'door', at: [1, 0], why: 'One front door is normal. It passes calls on and knows no columns.' },
            { t: 'Orders', art: 'basket', at: [0, 1], why: 'It may rename its own columns. Why does anybody else notice?' },
            { t: 'Users', art: 'badge', at: [1, 1], why: 'A service with a topic of its own. It suffers, it is not the cause.' },
            { t: 'Stock', art: 'crate', at: [2, 1], why: 'It has to release because of somebody else. Follow what it reads.' },
            { t: 'Shared tables', art: 'database', at: [1, 2], why: 'All three read the same tables, so one new column name hits all three.' }],
            links: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]], weak: 5, tempting: 1,
            nudge: 'Who sees the name of a column?', aha: 'Services that must be released together are one monolith with a network in between.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// The Big Ask: long requests full of jargon, taken apart until they are a short list.
(() => {
  const odd = (n) => Array.from({ length: n }, (_, i) => 2 * i + 1);
  // One column of sentences: yes and no are [text, why], the yes ones have to be marked.
  const sift = (r, yes, no) => {
    const rows = r.shuffle([...yes.map((x) => [...x, 1]), ...no.map((x) => [...x, 0])]), miss = {};
    rows.forEach((x, i) => { miss[i] = x[1]; });
    return { rows: rows.map((x) => [x[0]]), want: rows.flatMap((x, i) => x[2] ? [i] : []), miss };
  };

  ODD.set({
    id: 'bigasks',
    ideas: [
      {
        term: 'Do, to, but: a refactoring request', idea: 'A long request is a short list in disguise. Find each doing word, the thing it happens to, and the limit: what has to stay as it is. A reason may come along. It explains the job, but it is not one.',
        formula: 'do + to + but = one job', use: 'Jargon verbs are plain verbs in a suit. Decouple: untangle. Colocate: put side by side. Dedupe: keep one copy. Limits hide behind "only", "without" and "keep".',
        breaks: 'You finish, and hear "that is not what I meant". Say the request back before you start: I will do this, to that, and leave those alone.',
        steps: [
          (r) => {
            const s = sift(r, r.sample(['Please water the ferns', 'Feed the cat at six', 'Post the letter in the hall', 'Take in the washing', 'Turn the heating down'], 3).map((t) => [t, 'That asks for a pair of hands: yours.']), r.sample(['The ferns were a gift from my aunt', 'The cat thinks it is a lion', 'I wrote that letter three times', 'It always rains on Tuesdays', 'The heating is older than I am'], 3).map((t) => [t, 'Nice to know. But what would you do about it?']));
            return { kind: 'mark', goal: 'Your neighbour is on holiday and left a note. Mark your jobs.', pic: { type: 'table', cols: ['The note on your door'], rows: s.rows }, want: s.want, fills: ['sage'], miss: s.miss,
              nudge: 'Which lines begin with something to do?', aha: 'Six sentences, three jobs. Look for the doing words, and a long note gets short.' };
          },
          { kind: 'pair', from: 'Leila', goal: 'Take the request apart. Which piece is which?', say: '"Nobody can follow this file. Split upload.ts by step, and keep the exports as they are."', pairs: [['do', 'split by step', 'That is the doing word.'], ['to', 'upload.ts', 'That is the thing it happens to.'], ['but', 'keep the exports as they are', 'That is the limit: where you stop.'], ['because', 'nobody can follow this file', 'That is the reason. It is no job.']],
            nudge: 'Do what? To what? But not what?', aha: 'Do, to, but, because. One request, four small pieces, and only one of them is work.' },
          { kind: 'trace', from: 'Anders', goal: 'Two jobs and a limit. Tap what each one is about.', cmd: '[Extract the effect] into a useName hook, [inline the helper] that is used once, and leave the [public props] alone.',
            pic: { type: 'tokens', lines: ['function Profile(⟦props:{ id }⟧) {', '  const [n, setN] = useState("")', '  ⟦fx:useEffect(() => {…}, [id])⟧', '  return <p>{⟦call:bold(n)⟧}</p>', '}', 'function ⟦help:bold⟧(t) {', '  return <b>{t}</b>', '}'] }, path: ['fx', 'help', 'props'], tempting: 'call',
            miss: { fx: 'That runs after drawing, whenever id changes.', help: 'That is the small function with one caller.', props: 'That is what other files pass in. It is the limit.', call: 'The body will land here. Which function disappears?' },
            nudge: 'Extract, inline, leave: out, in, hands off.', aha: 'Extract: into a place of its own. Inline: back to where it is used. The limit is no work.' },
          (r) => {
            const no = r.sample([['price.ts', 'rounds up, not down', 'People pay another price now. That is a change of behaviour.'], ['package.json', 'one money library more', 'Handy, and a new dependency.'], ['price.ts', 'sends each price to the log server', 'Pure means it only calculates. This one makes a phone call.'], ['Cart.tsx', 'shows the total in bold', 'Pretty, and something users see change.']], r.int(2, 3));
            const yes = r.sample([['price.ts', 'new, does only the sums', 'That is the pure module Chiamaka wants.'], ['Cart.tsx', 'asks price.ts for the total', 'That is what is left when the pricing moves out.'], ['index.ts', 'gone, it only re-exported', 'That was the barrel file.'], ['price.test.ts', 'new, five checks', 'Tests change nothing for anybody. Welcome.']], 3);
            const rows = r.shuffle([...no.map((x) => [...x, 1]), ...yes.map((x) => [...x, 0])]), miss = {};
            rows.forEach((x, i) => { miss[2 * i + 1] = x[2]; });
            return { kind: 'mark', from: 'Chiamaka', goal: 'Your pull request. Which rows break what Chiamaka asked for?', say: '"Pull the pricing out of Cart into a pure module and drop the barrel file. No behaviour change, no new dependencies."',
              pic: { type: 'table', cols: ['File', 'What you did'], rows: rows.map((x) => [x[0], x[1]]), wide: [0.36, 0.64] }, touch: odd(rows.length), want: rows.flatMap((x, i) => x[3] ? [2 * i + 1] : []), fills: ['rose'], miss,
              nudge: 'A barrel file is an index.ts that only re-exports. Now find the limits.', aha: 'Two jobs, two limits, and "pure" hides a third: only calculate. Check your work against the limits.' };
          },
        ],
      },
      {
        term: 'Blocking, nit, question', idea: 'A review mixes three kinds of comment. Blocking has to be fixed before the merge. A nit is small and a matter of taste. A question wants an answer, and perhaps no change at all. Sort first, then work: the pile shrinks at once.',
        formula: 'blocking: fix. nit: your choice. question: answer.', use: 'Many teams write the label in front: "nit:", "blocking:". If there is none, ask: "Does this hold up the merge?" It is a normal question.',
        breaks: 'You spend the evening on names, and the real fault goes live. Take the blocking ones first, and answer the rest, even with "left it, because".',
        steps: [
          (r) => {
            const pool = { must: ["That is not the bride's name", 'Page three is missing', 'You have 5 minutes, this is 40'], taste: ['I would say lovely, not nice', 'Blue cards would be prettier', 'I like a poem at the end'], question: ['Why is there a goat in it?', 'Who is Uncle Bo?', 'Do you know it by heart?'] };
            const why = { must: 'Leave that, and the evening goes wrong.', taste: 'That is what your aunt would do. The speech works without it.', question: 'That wants an answer. Perhaps nothing has to change.' };
            const rows = r.shuffle([...r.sample(pool.must, 2).map((t) => [t, 'must']), ...r.sample(pool.taste, 2).map((t) => [t, 'taste']), [r.pick(pool.question), 'question']]), want = {}, miss = {};
            rows.forEach(([, k], i) => { want[2 * i + 1] = k; miss[2 * i + 1] = why[k]; });
            return { kind: 'fill', goal: 'Your aunt has read your wedding speech. What kind of note is each?', pic: { type: 'table', cols: ['Your aunt says', 'That is a'], rows: rows.map(([t]) => [t, '']), wide: [0.68, 0.32] }, slots: odd(5), want, tray: ['taste', 'question', 'must'], reuse: true, miss, no: 'Does it ask, does it wish, or does it warn?',
              nudge: 'What happens on Saturday if you ignore it?', aha: 'Five notes, and two of them have to be fixed. It felt like more before you sorted them.' };
          },
          { kind: 'pair', goal: 'Same sorting, now on your pull request. Which label fits?', pairs: [['blocking', '"This mails every customer twice."', 'That cannot go live as it is.'], ['nit', '"I would call it userList."', 'Tiny, and a matter of taste. You may say no.'], ['question', '"Why 30 seconds here?"', 'That wants an answer first. Perhaps 30 is fine.'], ['LGTM', '"Fine by me. Merge when you like."', 'Looks good to me: that is a yes.']], extra: [['"My cat walked over the keyboard."', 'There is no label for that, sadly.']],
            nudge: 'Must, taste, question, and one that is a yes.', aha: 'Blocking stops the merge. A nit does not. A question waits for you. LGTM: looks good to me.' },
          { kind: 'trace', from: 'Viktor', goal: 'A review comment on your save function. Tap what Viktor means.', cmd: 'Blocking: that is a [floating promise], so we [report success] before anything is saved. Nit: [u] is a thin name.',
            pic: { type: 'tokens', lines: ['async function save(⟦n:u⟧) {', '  const ok = ⟦chk:isValid(u)⟧', '  if (!ok) ⟦early:return false⟧', '  ⟦ins:db.insert(u)⟧', '  ⟦ret:return true⟧', '}'] }, path: ['ins', 'ret', 'n'],
            miss: { n: 'A short name. It annoys, it breaks nothing.', chk: 'That one only checks. Nothing gets saved there.', early: 'That reports a failure, and rightly so.', ins: 'Work that was started, and nobody waits for it: no await.', ret: 'It says all went well, whatever the database thinks.' },
            nudge: 'A floating promise: work was started, and nobody waits for it.', aha: 'One missing await holds up the merge. The thin name can be fixed in passing.' },
          (r) => {
            const n = r.int(12, 48);
            return { kind: 'pad', from: 'Kofi', goal: `The page shows ${n} posts. How many queries run today?`, say: '"N+1 on this page. Please get all the authors in one query."', pic: { type: 'code', lines: ['// each await is one query', `const posts = await firstPosts(${n})`, 'for (const p of posts) {', '  p.by = await author(p.userId)', '}'] },
              answer: n + 1, unit: 'queries', traps: [[n, 'Those fetch the authors. What fetched the posts?'], [2, 'That is what Kofi wants to see. How many run now?'], [2 * n, 'The posts come in one go. Only the authors come one by one.'], [1, 'That gets the posts. Now go round the loop.']],
              nudge: 'Count the awaits, and how often each one runs.', aha: `1 for the list, ${n} for the authors: ${n + 1}. Kofi asks for 2, however long the list gets.` };
          },
        ],
      },
      {
        term: 'Steps, expected, actual, hunch', idea: 'A bug report mixes what somebody noticed with what somebody supposes. Steps to reproduce, expected and actual can be checked by anyone. The hunch is a guess. From a senior it is often a good one, and still a guess until the bug can be watched.',
        formula: 'do this, wanted that, got this, suspect that', use: 'Seniors pack all four into two sentences. Write them on four lines, and the missing one shows up. That is the one to ask about.',
        breaks: 'You repair the supposed cause, close the ticket, and on Friday it is back. Nobody had watched the bug happen before the change, and not after it either.',
        steps: [
          (r) => {
            const s = sift(r, r.sample(['It went dark at nine', 'The fridge is off too', 'The street lamps are on', 'It smells burnt by the door', 'The radio runs on its battery'], 3).map((t) => [t, 'Anybody standing there would notice that.']), r.sample(['It must be the mice', 'The electrician was careless', 'Old wires, I bet', 'Somebody next door did it', 'The frost got into the cables'], 3).map((t) => [t, 'Possible. But did anybody see it happen?']));
            return { kind: 'mark', from: 'Downstairs', goal: 'The lights went out. Mark only what somebody noticed.', say: 'I have told you everything I know, and a bit more.', pic: { type: 'table', cols: ['What you were told'], rows: s.rows }, want: s.want, fills: ['sage'], miss: s.miss,
              nudge: 'Could you have seen, heard or smelt it yourself?', aha: 'Three things noticed, three supposed. The mice may be guilty, but start from what is certain.' };
          },
          { kind: 'fill', goal: 'The next report is much better. Name its four parts.', pic: { type: 'table', cols: ['The report says', 'Part'], rows: [['One fuse for both, perhaps', ''], ['Turn on oven, then kettle', ''], ['All the lights go out', ''], ['Both should get hot', '']], wide: [0.64, 0.36] }, slots: [1, 3, 5, 7], want: { 1: 'hunch', 3: 'steps', 5: 'actual', 7: 'expected' }, tray: ['expected', 'steps', 'hunch', 'actual'], no: 'Is it something to do, to hope for, to see, or to suspect?',
            miss: { 1: '"Perhaps" gives it away: nobody has looked yet.', 3: 'That is something you can do yourself, right now.', 5: 'That is what really happened.', 7: 'That is what should have happened.' },
            nudge: 'One of the four is only a suspicion.', aha: 'Steps, expected, actual: with those three, anybody can make it happen again. The hunch comes last.' },
          { kind: 'trace', from: 'Beatriz', goal: 'A bug report and a log. Tap the line for each piece.', cmd: 'Regression since the [last deploy]. The token runs out, the [refresh works], but the [retry] still sends the old token, so people get [kicked out].',
            pic: { type: 'tokens', lines: ['09:14 ⟦dep:release 4.2 is live⟧', '09:20 ⟦ok:GET /me 200⟧', '09:31 ⟦a:GET /me 401⟧', '09:31 ⟦ref:POST /refresh 200⟧', '09:31 ⟦b:GET /me 401⟧', '09:31 ⟦out:sign out, show login⟧'] }, path: ['dep', 'ref', 'b', 'out'], tempting: 'a',
            miss: { dep: 'That is when the new version went out.', ok: 'Here the token was still good. No trouble.', a: 'That is the first refusal, when the token had run out. A retry comes later.', ref: 'The new token has arrived: 200.', b: 'The same request once more, refused again.', out: 'That is where people are thrown back to the login.' },
            nudge: 'Read the log downwards. Each piece comes a little later.', aha: 'One dense sentence, four lines of a log. The fault sits between the refresh and the retry.' },
          { kind: 'choose', from: 'Hiroshi', goal: 'What does Hiroshi want from you first?', say: '"Flaky since Tuesday. Smells like a race between refresh and logout. Get me a solid repro before you touch anything."', right: 'Steps that make it fail every time', wrong: [['A lock around refresh and logout', 'That cures the guess. "Smells like" means Hiroshi is not sure.'], ["Tuesday's release rolled back", 'It may come to that, but "before you touch anything" rules it out for now.'], ['A list of all the calls that could race', 'More guesses. Hiroshi has one already.']],
            nudge: 'Find the doing word. The rest is background.', aha: 'Flaky: fails now and then. Race: whoever is first decides. Repro: a way to make it fail on purpose.' },
        ],
      },
      {
        term: 'Context, proposal, trade-off, non-goal', idea: 'An architecture proposal answers four questions. What is it like now? What shall it be? What do we pay for that? What do we leave out on purpose? Every design has a price, so a proposal that names none is not finished.',
        formula: 'now, then, the price, not this time', use: 'Design documents such as RFCs and decision records (ADRs) have headings for these. In a meeting, four short questions do the same job.',
        breaks: 'Everybody agreed, and three weeks later each builds something else. Nobody had drawn it. Sketch now and then side by side, and ask which arrows are new.',
        steps: [
          (r) => {
            const s = sift(r, r.sample(['Tall ships cannot pass any more', 'The ferry crew needs other work', 'It has to be painted for ever', 'More lorries on the main street', 'Two years of noise and dust'], 3).map((t) => [t, 'The mayor said that one rather quietly.']), r.sample(['You can cross at night', 'The doctor comes in four minutes', 'No more waiting in the rain', 'Fresh bread from the other side', 'The shop over there is open late'], 3).map((t) => [t, 'That is something the village gets.']));
            return { kind: 'mark', from: 'The mayor', goal: 'A bridge instead of the ferry. Mark what the village pays for it.', say: 'It is good news from top to bottom, believe me.', pic: { type: 'table', cols: ['If the bridge is built'], rows: s.rows }, want: s.want, fills: ['rose'], miss: s.miss,
              nudge: 'Who will miss the ferry, and why?', aha: 'Three gains and three prices, all from the same bridge. You cannot order only the first half.' };
          },
          { kind: 'pair', goal: "The mayor's paper has four headings. What goes under which?", pairs: [['context', 'one ferry an hour, none at night', 'That is how things are today.'], ['proposal', 'a bridge from the mill to the church', 'That is what shall be built.'], ['trade-off', 'tall ships cannot pass any more', 'That is the price of the gain.'], ['non-goal', 'a wider road to the church: not this time', 'Left out on purpose, so that nobody waits for it.']],
            nudge: 'Now, then, the price, and what is left out on purpose.', aha: 'Context: now. Proposal: then. Trade-off: the price. Non-goal: not this time, and on purpose.' },
          { kind: 'trace', from: 'Anneli', goal: 'Dashed is planned. Tap what Anneli names, lines count too.', cmd: 'Orders must not wait for mail. Cut the [synchronous call], put an event on the [queue], and let a [worker] talk to the mail service.',
            pic: { type: 'net', directed: true, square: true, spots: [{ x: 0, y: 0, t: 'App' }, { x: 1, y: 0, t: 'Orders' }, { x: 2, y: 0, t: 'Data' }, { x: 0, y: 1, t: 'Queue' }, { x: 0, y: 2, t: 'Jobs', under: 'background' }, { x: 1, y: 2, t: 'Mail' }], links: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 1, b: 5 }, { a: 1, b: 3, dash: true }, { a: 3, b: 4, dash: true }, { a: 4, b: 5, dash: true }] },
            touch: [0, 1, 2, 3, 4, 5, 'l0', 'l1', 'l2'], path: ['l2', 3, 4], tempting: 5,
            miss: { 0: 'The app stays out of this.', 1: 'Orders stays. Which line makes it wait for mail?', 2: 'An order has to be stored, so waiting for that is fine.', 3: 'That keeps the notes until somebody has time for them.', 4: 'That takes one note after another off the queue.', 5: 'The mail service stays as slow as it is.', l0: 'That is how people come in.', l1: 'That one stores the order. It may take its time.', l2: 'That one goes straight from Orders to Mail, and waits.' },
            nudge: 'Synchronous: somebody stands there and waits for the answer.', aha: 'Synchronous means waiting. With a queue, Orders drops a note and goes on.' },
          (r) => {
            const w = 'That changes something. Writes go to the primary.', own = 'Your own fresh write. The replica may not have it yet.', rd = 'An ordinary read. Nobody minds if it is seconds old.';
            const rows = r.shuffle([...r.sample(['Save a new address', 'Place an order', 'Change the password'], 2).map((t) => [t, 'primary', w]), [r.pick(['Show my address, saved 1 s ago', 'Show my order, placed 1 s ago', 'Show my new name, set 1 s ago']), 'primary', own], ...r.sample(['List all shops in town', 'Report on last year', 'Search old articles', 'Show the help pages'], 2).map((t) => [t, 'replica', rd])]), want = {}, miss = {};
            rows.forEach((x, i) => { want[2 * i + 1] = x[1]; miss[2 * i + 1] = x[2]; });
            return { kind: 'fill', from: 'Sanjay', goal: 'Two databases now. Send each request where Sanjay wants it.', say: '"Writes go to the primary, reads to the replica. It lags a few seconds, so read your own writes from the primary."', pic: { type: 'table', cols: ['The app wants to', 'Ask the'], rows: rows.map((x) => [x[0], '']), wide: [0.66, 0.34] }, slots: odd(5), want, tray: ['replica', 'primary'], reuse: true, miss, no: 'Does it write, or does it read? And how fresh must it be?',
              nudge: 'The replica is a copy that arrives a little late.', aha: 'Write: primary. Read: replica. Read what you wrote a moment ago: primary again, the copy is late.' };
          },
        ],
      },
      {
        term: 'Expand, backfill, contract', idea: 'Change stored data in steps that old and new code both survive. Expand: add the new place beside the old one. Backfill: copy over what exists. Then switch the readers. Contract: take the old place away. Each step is a small release of its own.',
        formula: 'add → copy → switch → remove', use: 'For a renamed column, a split table, a moved file store. Also called parallel change, because both ways work side by side for a while.',
        breaks: 'Errors during the release, none before and none after. Old code met the new table, or new code met the old one. Check which of the two went out first.',
        steps: [
          { kind: 'order', from: 'Flatmate', goal: 'A new lock for six people. Nobody may stand in the rain. What order?', say: 'The door has room for two locks, and either of them opens it.', steps: [{ t: 'Fit the new lock beside the old one', after: [], why: '' }, { t: 'Give everybody a new key', after: [], why: '' }, { t: 'Let everybody try the new key', after: [0, 1], why: 'For that they need both: a new key, and a lock to try it in.' }, { t: 'Take the old lock out', after: [2], why: 'Not everybody has tried the new key yet, and it is raining.' }, { t: 'Throw the old keys away', after: [2], why: 'Until the new key has been tried, the old one is all they can trust.' }, { t: 'Swap the locks tonight, send a note tomorrow', never: true, why: 'Six people, one door, no key. It will be a long night.' }], obvious: [0, 3, 1, 2, 4],
            nudge: 'When may the old lock go without anybody getting wet?', aha: 'For a while both locks work. That overlap is the whole trick, and the reason nobody gets wet.' },
          { kind: 'pair', goal: 'The same door, in the words of a database team.', pairs: [['expand', 'fit the new lock beside the old one', 'From here on, both work.'], ['backfill', 'new keys for those who live here already', 'That brings the old residents up to date.'], ['contract', 'take the old lock out', 'Only when nobody needs it any more.'], ['rollback', 'the new lock sticks: back to the old one', 'That is the way back when something goes wrong.']],
            nudge: 'Contract here is the opposite of expand, not a piece of paper.', aha: 'Expand, backfill, contract: grow, fill, shrink. The way back is open until the shrinking.' },
          { kind: 'trace', from: 'Milica', goal: 'A migration and a release in one sentence. Tap each piece.', cmd: '[Expand] first, then [backfill] in batches. Show it [behind a flag], and [contract] in the next release.',
            pic: { type: 'tokens', lines: ['ALTER TABLE users', '  ⟦add:ADD COLUMN phone2 text⟧', '⟦fill:UPDATE users SET phone2 = …⟧', '  WHERE id BETWEEN 1 AND 1000', '⟦flag:if (flags.newPhone)⟧ show(phone2)', 'else ⟦old:show(phone)⟧', 'ALTER TABLE users', '  ⟦drop:DROP COLUMN phone⟧'] }, path: ['add', 'fill', 'flag', 'drop'], tempting: 'old',
            miss: { add: 'An empty column more. Nobody reads it yet.', fill: 'That copies old numbers over, a thousand rows at a time.', flag: 'A switch: it decides who sees the new number.', old: 'The old way, for everybody without the flag. It stays for now.', drop: 'That removes the old column. Last of all, please.' },
            nudge: 'Grow, fill, switch, shrink. Which line does which?', aha: 'Grow, fill, switch, shrink. The drop comes last, because a dropped column is hard to get back.' },
          (r) => {
            const s = sift(r, r.sample([['Rename phone to tel in the reply', 'The March app looks for phone and finds nothing.'], ['Remove the fax field it shows', 'The March app still wants to show it.'], ['Refuse orders without a country', 'The March app has never heard of a country field. Its orders fail.'], ['Send the price as text', 'The March app does sums with it, and expects a number.']], r.int(2, 3)), r.sample([['Add phone2 next to phone', 'An extra field. The March app does not look at it.'], ['Accept a note, if there is one', 'Optional: the March app sends none, and that is fine.'], ['Same reply, twice as fast', 'Nobody has complained about that so far.'], ['Add a new route for invoices', 'The March app never calls it.']], 3));
            return { kind: 'mark', from: 'Emre', goal: 'Which changes to the API have to wait?', say: '"Backwards compatible changes only. Half our users still run the app from March, which knows no country field."', pic: { type: 'table', cols: ['Planned for this release'], rows: s.rows }, want: s.want, fills: ['rose'], miss: s.miss,
              nudge: 'The old app sends and expects what it did in March.', aha: 'Adding is safe. Renaming, removing or demanding something breaks an app you cannot reach.' };
          },
        ],
      },
    ],
  });
})();
})();
