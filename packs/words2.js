// Shop Front
(() => {
// Parcel Post: what an app hands in at the counter of a server, and what comes back.
ODD.set({
  id: 'parcelpost',
  ideas: [
    {
      term: 'Request, response, header, body', idea: 'A request goes from the app to the server, a response comes back. Both have a first line, headers and sometimes a body. Headers describe the message: its type, its length, who is asking. The body is the content itself.',
      formula: 'headers = stickers, body = what is in the box', use: 'The network panel of a browser shows these parts for every call. Open one and read the first line, then the headers, then the body.',
      breaks: 'The server says a field is missing although you sent it. Compare the Content-Type header with what is really in the body.',
      steps: [
        { kind: 'mark', goal: 'What does the driver know without opening the box?', pic: { type: 'grid', cells: [[{ art: 'house', t: 'It goes to Oslo' }, { art: 'sock', t: 'Blue socks' }], [{ art: 'glass', t: 'Fragile' }, { art: 'scales', t: 'Weighs 2 kg' }], [{ art: 'cake', t: 'A birthday card' }, { art: 'badge', t: 'Sent by Ola' }]], wide: 160, max: 84 }, want: [0, 2, 3, 5], fills: ['sage'],
          miss: { 0: 'It says so on the label.', 1: 'Those are inside, under the tape.', 2: 'A red sticker, hard to miss.', 3: 'Written next to the stamp.', 4: 'That lies in the box, on top of the socks.', 5: 'The sender is on the back.' },
          nudge: 'What is written on the outside?', aha: 'Outside: where it goes, how to treat it, who sent it. Inside: the thing itself.' },
        { kind: 'pair', goal: 'Post office words, web words. What goes together?', pairs: [['request', 'the parcel you hand in at the counter', 'That one goes out and asks for something.'], ['response', 'the parcel that comes back', 'That one is the answer.'], ['header', 'a sticker on the outside: fragile, 2 kg', 'It tells about the parcel. It is not the content.'], ['body', 'what is in the box', 'That is the thing itself.']], extra: [['the queue behind you', 'Real enough, but none of these four.']],
          nudge: 'Two are parcels, two are parts of a parcel.', aha: 'The request goes, the response comes back. Headers are the stickers, the body is in the box.' },
        { kind: 'trace', from: 'Ingrid', goal: 'A request, as it travels. Tap what Ingrid means.', cmd: 'The [body] is JSON, but the [type header] says plain text. The token is in the [auth header], so that part is right.',
          pic: { type: 'tokens', lines: ['⟦start:POST /orders HTTP/1.1⟧', '⟦host:Host: shop.example⟧', '⟦ct:Content-Type: text/plain⟧', '⟦auth:Authorization: Bearer 7f3a⟧', '', '⟦body:{ "item": "lamp", "count": 2 }⟧'] }, path: ['body', 'ct', 'auth'], miss: { start: 'That is the first line: what you want, and where.', host: 'A header too, but it only says which server.', ct: 'That sticker says what is in the box.', auth: 'That sticker says who is asking.', body: 'That is the content, after the empty line.' },
          nudge: 'An empty line parts the stickers from the box.', aha: 'The box holds JSON, the sticker says text. Many servers then leave the box closed. Fix the sticker.' },
        { kind: 'choose', from: 'Browser console', goal: 'You asked for JSON. Where does that < come from?', say: 'Unexpected token \'<\', "<html>The "... is not valid JSON', pic: { type: 'code', lines: ['HTTP/1.1 502 Bad Gateway', 'Content-Type: text/html', '', '<html>The shop is closed</html>'] }, right: 'The server sent an error page instead of data', wrong: [['The request we sent has a < somewhere in its body', 'The complaint comes from reading the answer, not from sending.'], ['The JSON lacks a bracket at the start', 'There is no JSON in there at all. Look at the type.'], ['The browser is too old to read this JSON', 'It reads JSON well. This is a web page.']],
          nudge: 'Read the stickers before you open the box.', aha: 'HTML starts with <, JSON never does. Look at the status and the Content-Type first.' },
      ],
    },
    {
      term: 'Method, status code, path, query string', idea: 'The method says what you want done, the path says to what. The query string after the question mark adds wishes: filter, sort, page. The answer carries a status code, a number of three digits whose first digit tells how it went.',
      formula: '2 done, 3 elsewhere, 4 your slip, 5 ours', use: 'GET /parcels?late=true with 200 reads as: please fetch parcels, only the late ones. Here they are. Server logs are full of such lines.',
      breaks: 'A 4xx says: look at what you sent. A 5xx says: look at the server log. People lose hours by searching on the wrong side.',
      steps: [
        { kind: 'fill', from: 'Post clerk', goal: 'Four letters got a stamp. What does each stamp tell the sender?', say: 'You are the sender. "Our" means us, the post.', pic: { type: 'table', cols: ['Stamp', 'It means'], rows: [['Delivered', ''], ['Moved, new address below', ''], ['There is no such street', ''], ['Our van broke down', '']], wide: [0.62, 0.38] }, slots: [1, 3, 5, 7], want: { 1: 'all fine', 3: 'look there', 5: 'your slip', 7: 'our slip' }, tray: ['your slip', 'look there', 'our slip', 'all fine'],
          miss: { 1: 'It arrived. Nobody has to do anything.', 3: 'The letter was right once. Now it lives elsewhere.', 5: 'Who wrote that street on the envelope?', 7: 'The address was right. The van was not.' }, no: 'Who has to do something now?', nudge: 'Who has to do something now, and is it anybody at all?', aha: 'Fine, elsewhere, your slip, our slip. Four kinds of answer cover nearly every letter.' },
        { kind: 'pair', goal: 'One call, four parts. Find each of them.', pairs: [['method', 'what you want: fetch it, or hand it in', 'A verb. It says what to do, not to what.'], ['path', 'which shelf: /parcels/77', 'That is the address inside the server.'], ['query string', 'extra wishes after the ?: sort=newest', 'It starts at the question mark.'], ['status code', 'the stamp on the answer: 404', 'That comes back, it is never sent.']], extra: [['the colour of the van', 'Nice van. Not part of the call.']],
          nudge: 'Three are in the question, one is in the answer.', aha: 'Method, path and query ask. The status code answers: 2 fine, 3 elsewhere, 4 your slip, 5 ours.' },
        { kind: 'trace', from: 'Matteo', goal: 'Tap along while Matteo reads the log.', cmd: 'The [404] comes from a typo in the [path]. The [query string] is fine, and so is the [method].',
          pic: { type: 'tokens', lines: ['⟦m1:GET⟧ ⟦p1:/parcels/77⟧', '   ⟦s1:200 OK⟧', '', '⟦m2:GET⟧ ⟦p2:/parcles⟧⟦q2:?late=true⟧', '   ⟦s2:404 Not Found⟧'] }, path: ['s2', 'p2', 'q2', 'm2'], miss: { m1: 'That call went well. The trouble is in the second one.', p1: 'Spelled right, and answered with 200.', s1: '200: all fine. Matteo means the other answer.', m2: 'That is the verb: fetch.', p2: 'That says which shelf. Read it letter by letter.', q2: 'That comes after the question mark: an extra wish.', s2: 'That is the answer: no such thing here.' },
          nudge: 'Read both paths letter by letter.', aha: '404 is a 4: the question was wrong, not the server. Here it was two letters in the path.' },
        { kind: 'choose', from: 'Olek, review', goal: 'What should this answer be instead?', say: '"Please never return 200 with an error inside. Our alarms only look at the status."', pic: { type: 'code', lines: ['GET /parcels/9999', 'HTTP/1.1 200 OK', '{ "error": "no such parcel" }'] }, right: 'A 404, with the same message in the body', wrong: [['Still 200, but with a longer and clearer message', 'A person would read it. The alarm sees 200 and sleeps on.'], ['A 500, because an error is an error', '500 says our machine broke. It works, the parcel was never there.'], ['A 301 to the list of all parcels', '301 says it lives elsewhere now. This parcel never lived.']],
          nudge: 'Whose slip is it, and can a machine see that?', aha: 'The status is for machines, the body has the details. Both should tell the same story.' },
      ],
    },
    {
      term: 'GET, POST, PUT, PATCH, DELETE', idea: 'GET reads and changes nothing. POST hands in something new, and the server usually picks its number. PUT puts a whole thing in place of the old one. PATCH changes a part. DELETE removes.',
      formula: 'PUT: the whole card. PATCH: one line', use: 'API docs put one of these words in front of each path. The same path with another method is another job: GET /cards/7 reads it, DELETE /cards/7 removes it.',
      breaks: 'After saving one field the others are empty. The app sent a PUT with that field only. Send all of it, or use PATCH.',
      steps: [
        (r) => { const all = [['Name', 'Ada', 'Ida'], ['Phone', '555', '777'], ['Room', '12', '14'], ['Likes', 'tea', 'cake']], keep = r.sample([0, 1, 2, 3], r.int(1, 2)).sort(), up = r.pick(keep); return { kind: 'mark', goal: 'You pin the new card over the old one. Which lines are missing now?', pic: { type: 'group', way: 'across', share: [1, 1], pics: [{ type: 'table', cols: ['Old card', ' '], rows: all.map((x) => [x[0], x[1]]), touch: true }, { type: 'table', cols: ['New card', ' '], rows: keep.map((i) => [all[i][0], all[i][i === up ? 2 : 1]]) }] }, touch: [1, 3, 5, 7], want: [0, 1, 2, 3].filter((i) => !keep.includes(i)).map((i) => i * 2 + 1), fills: ['rose'], miss: Object.fromEntries(all.map((x, i) => [i * 2 + 1, i === up ? `The line is still there. It says ${x[2]} now.` : keep.includes(i) ? 'The new card has that line too.' : 'That line is under the new card now, where nobody reads it.'])), nudge: 'Only the card on top can be read.', aha: 'The new card wins completely, gaps and all. To change one line, correct that line.' }; },
        { kind: 'pair', goal: 'Five things you can do at a notice board.', pairs: [['GET', 'read card 7, change nothing', 'Looking is free, and leaves no trace.'], ['POST', 'hand in a new card and get its number', 'That one is new, so it has no number yet.'], ['PUT', 'pin a whole new card over card 7', 'All of it, whatever was there before.'], ['PATCH', 'correct one line on card 7', 'Only a part changes, the rest stays.'], ['DELETE', 'take card 7 down', 'Gone. That one says what it does.']], mono: 'left',
          nudge: 'A patch covers one hole, not the whole coat.', aha: 'PUT puts a whole card in place. PATCH mends one line, like a patch on a sleeve.' },
        { kind: 'trace', from: 'API docs', goal: 'The docs describe three calls. Tap each one.', cmd: 'To [add a card], leave out the number: you get one back. To [fix a typo], send that line only. To [replace the card], send every line.',
          pic: { type: 'tokens', lines: ['⟦get:GET /cards/7⟧', '⟦post:POST /cards⟧', '⟦put:PUT /cards/7⟧', '⟦patch:PATCH /cards/7⟧', '⟦del:DELETE /cards/7⟧'] }, path: ['post', 'patch', 'put'], miss: { get: 'That one only reads.', post: 'No number at the end: something new comes in.', put: 'That one replaces the whole card.', patch: 'That one mends a part and leaves the rest.', del: 'That takes the card away.' },
          nudge: 'Which call has no number at the end?', aha: 'Adding goes to the list, /cards, because the new card has no number yet. The others name card 7.' },
        { kind: 'mark', from: 'Anouk', goal: 'Which calls may the app send again by itself?', say: '"The train went into a tunnel, so we never saw an answer. Only retry what is idempotent."', pic: { type: 'tokens', lines: ['⟦a:GET /cards/7⟧', '⟦b:POST /payments⟧', '⟦c:PUT /cards/7 { whole card }⟧', '⟦d:DELETE /cards/7⟧', '⟦e:PATCH /stock/7 { add: 1 }⟧', '⟦f:POST /cards { new card }⟧'] }, want: ['a', 'c', 'd'], fills: ['sage'],
          miss: { a: 'Reading twice changes nothing.', b: 'If the first one did arrive, the customer pays twice.', c: 'The same whole card on top of itself. Nothing is different.', d: 'Gone is gone. A second try finds nothing to remove.', e: 'Add 1, then add 1 again: the stock is off by one.', f: 'Now two new cards may hang there, with two numbers.' },
          nudge: 'Idempotent: sent twice, it ends as if it was sent once.', aha: 'Read, replace, remove: twice is as good as once. A second POST may make a second thing.' },
      ],
    },
    {
      term: 'Endpoint, route, resource, URL parts', idea: 'A resource is the thing itself, such as parcel 77. A URL is its address. An endpoint is one call the server offers: a method on a path. A route is the rule in the server code that sends such a call to the right function.',
      formula: 'scheme://host/path?query#fragment', use: '"Add an endpoint" means offer a new call. "Fix the route" means correct the pattern in the server code, so the app may not need a change.',
      breaks: 'GET /parcels/new opens the page of a parcel called new. The route /parcels/:id stands first and catches it. Put the exact route above.',
      steps: [
        { kind: 'trace', goal: 'A letter from abroad. Tap the lines in the order the post needs.', pic: { type: 'grid', cells: [['Mina Lee'], ['Room 12'], ['Harbour House'], ['Oslo'], ['Norway']], wide: 200, max: 48 }, path: [4, 3, 2, 1, 0], count: true, trail: 'sky', whys: ['The letter is abroad. A plane needs a country first.', 'Which town in Norway?', 'Which building in Oslo?', 'Which door in that house?', 'Only now does the person matter.'],
          nudge: 'What must be known first, when the letter is still abroad?', aha: 'The post reads from large to small. Web names too: in shop.example.com, com comes first.' },
        { kind: 'pair', goal: 'Addresses, offers and rules. Which word is which?', pairs: [['resource', 'the parcel itself, number 77', 'That is the thing, not the way to it.'], ['host', 'which post office: api.post.example', 'That names the server to go to.'], ['endpoint', 'one offer: GET /parcels/:id', 'A method on a path, seen from outside.'], ['route', 'the rule in the code: /parcels/:id → show', 'That lives in the server code and finds the function.'], ['fragment', 'a spot on the page: #map', 'That one says where to scroll.']],
          nudge: 'One is a thing, one an offer, one a rule in the code.', aha: 'Resource: the thing. Endpoint: a call on offer. Route: the rule that finds the code for it.' },
        { kind: 'trace', from: 'Sunniva', goal: 'One URL on five lines. Tap what Sunniva means.', cmd: 'Wrong [host], that is the test system. The [path] is right, drop the [query string], and the [fragment] never reaches the server anyway.',
          pic: { type: 'tokens', lines: ['⟦sch:https://⟧', '⟦host:staging.post.example⟧', '⟦path:/parcels/77⟧', '⟦q:?debug=1⟧', '⟦frag:#map⟧'] }, path: ['host', 'path', 'q', 'frag'], miss: { sch: 'That is the scheme: how to travel, encrypted here.', host: 'That says which server to go to.', path: 'That says which thing on the server.', q: 'That starts at the question mark: the wishes.', frag: 'That starts at the hash: a spot on the page.' },
          nudge: 'Stroke, question mark, hash: each sign opens a new part.', aha: 'Host: which server. Path: which thing. Query: which wishes. Fragment: for the browser only.' },
        (r) => { const res = r.pick(['parcels', 'vans', 'letters']), [a, b] = r.sample([12, 31, 45, 77, 86], 2), more = r.sample([[`GET /${res}`, 1], [`POST /${res}`, 1], [`DELETE /${res}/${a}`, 0], [`PATCH /${res}/${b}`, 0]], r.int(2, 3)), lines = r.shuffle([`GET /${res}/${a}`, `GET /${res}/${b}`, ...more.map((x) => x[0])]), n = more.length + 1, routes = more.some((x) => x[1]) ? 2 : 1; return { kind: 'pad', from: 'Emeka', goal: 'The log shows these calls. How many endpoints did they use?', say: '"We count an endpoint as one method on one route, like GET /shops/:id."', pic: { type: 'code', lines }, answer: n, unit: 'endpoints', traps: [[lines.length, `${lines.length} calls, but ${a} and ${b} are two things behind the same GET.`], [routes, 'That counts the routes. Each method on a route is an offer of its own.']], nudge: 'Write :id for each number, then look for twins.', aha: `${lines.length} calls, ${n} endpoints. ${a} and ${b} are two resources, and one GET serves both.` }; },
      ],
    },
    {
      term: 'Payload, form data, URL parameters', idea: 'A path parameter is part of the path and picks one thing. A query parameter comes after the question mark and narrows or sorts a list. The payload is the content you send along in the body. Form data is one way to pack it.',
      formula: 'path picks, query filters, payload is the load', use: 'The route /shops/:id has a path parameter called id. Files travel as multipart form data, other content mostly as JSON.',
      breaks: 'A search for salt & pepper finds only salt. The & ended the value early. Encode each value before it goes into the URL.',
      steps: [
        { kind: 'fill', goal: 'Five people at the counter. What does each one want to do?', pic: { type: 'table', cols: ['They say', 'They want to'], rows: [['Parcel 77, please', ''], ['Only the late ones, please', ''], ['This jumper, to Oslo', ''], ['Newest first, please', ''], ['Van 3, please', '']], wide: [0.6, 0.4] }, slots: [1, 3, 5, 7, 9], want: { 1: 'pick one', 3: 'shape a list', 5: 'hand in', 7: 'shape a list', 9: 'pick one' }, tray: ['shape a list', 'hand in', 'pick one'], reuse: true,
          miss: { 1: 'One number, one parcel.', 3: 'Several may come back, only fewer.', 5: 'Something new goes over the counter.', 7: 'The same parcels, in another order.', 9: 'There is one van with that number.' }, no: 'Does one thing come back, or several?', nudge: 'Does one thing come back, or several, or do they give something?', aha: 'Picking one, shaping a list, handing something in. Three wishes, and the web has a place for each.' },
        { kind: 'pair', goal: 'Where does each wish go on the web?', pairs: [['path parameter', '/parcels/77 picks one', 'It is a piece of the path itself.'], ['query parameter', '/parcels?late=true shapes the list', 'It comes after the question mark.'], ['payload', 'the jumper: { "item": "jumper" }', 'That is the load itself, in the body.'], ['form data', 'a form packed as fields, files too', 'That is one way to pack the load.']], extra: [['the stamp 200', 'That is on the way back.']],
          nudge: 'One sits in the path, one comes after the question mark.', aha: 'Path picks. Query filters. Payload is the load in the van.' },
        { kind: 'trace', from: 'Thandi', goal: 'Tap each place Thandi talks about.', cmd: 'The shop is a [path parameter], good. But the weight describes the new parcel: take it out of the [query] and put it in the [payload].',
          pic: { type: 'tokens', lines: ['fetch(`/shops/⟦pp:${id}⟧/parcels` +', '  `⟦qp:?weight=${kg}⟧`, {', '  ⟦m:method: "POST"⟧,', '  ⟦h:headers⟧: { … },', '  body: ⟦pl:JSON.stringify(parcel)⟧', '})'] }, path: ['pp', 'qp', 'pl'], miss: { pp: 'That picks the shop, inside the path.', qp: 'That is a wish after the question mark.', m: 'That is the verb: hand in something new.', h: 'Those are the stickers on the box.', pl: 'That is the load, packed as JSON.' },
          nudge: 'Which part says where, which part says what?', aha: 'What the new thing is belongs in the payload. The URL only says where it goes.' },
        { kind: 'choose', from: 'Ticket 318', goal: 'Which call fits the ticket and the docs?', say: 'Ticket: "Show page 2 of the late parcels of shop 9." Docs: "The path picks one thing, the query shapes a list."', right: 'GET /shops/9/parcels?late=1&page=2', wrong: [['GET /shops/9/parcels/2?late=1', 'That asks for parcel number 2, not for page 2.'], ['POST /shops/9/parcels\n{ "late": 1, "page": 2 }', 'POST hands in a new parcel. Here nothing should be made.'], ['GET /shops/9?late=1&page=2', 'That picks the shop itself. Where are its parcels?']], mono: true,
          nudge: 'Which words pick one thing, and which shape a list?', aha: 'Shop 9 is one thing, so it goes in the path. Late and page shape the list: query.' },
      ],
    },
  ],
});
})();
(() => {
// Window Dresser: what the browser shows, what it keeps, and who dressed the page.
ODD.set({
  id: 'windowdress',
  ideas: [
    {
      term: 'Element, node, attribute, DOM property', idea: 'A page is a tree of nodes. Tags become elements, loose text becomes text nodes. An attribute is what the HTML says at the start. A property is what the object in the browser holds now. For many names the two move together, for value they do not.',
      formula: 'attribute: on the card. Property: in the window now', use: 'Reading a form: input.value gives what was typed. The page source still shows the value it started with.',
      breaks: 'The page source says one thing and the screen another. The source is only the start. Ask the live object in the console.',
      steps: [
        (r) => { const [a, b, c, d] = r.sample(['red', 'blue', 'green', 'yellow', 'white'], 4); return { kind: 'fill', goal: 'It is evening. What does the card say, and what is in the window?', say: `The morning card says: ${a} hat. At noon you swap in a ${b} one, at three a ${c} one. Nobody touches the card.`, pic: { type: 'table', cols: ['This evening', 'Hat'], rows: [['The card says', ''], ['The window shows', '']], wide: [0.6, 0.4] }, slots: [1, 3], want: { 1: a, 3: c }, tray: r.shuffle([a, b, c, d]), miss: { 1: 'Nobody rewrote the card. It still tells how the day began.', 3: 'Follow the hats. Which one went in last?' }, no: 'Go through the day once more.', nudge: 'The card was written once, in the morning.', aha: `The card still says ${a}, the window shows ${c}. One is how it began, one is how it is.` }; },
        { kind: 'pair', goal: 'The shop window in the words of the browser.', pairs: [['element', 'a tag that became a thing: <p>…</p>', 'It comes from a tag, and it can hold others.'], ['node', 'anything in the tree, loose text too', 'That is the widest of the four words.'], ['attribute', 'on the card: value="red"', 'That is written in the HTML.'], ['DOM property', 'in the window now: hat.value', 'You ask the live object for that.']], extra: [['the glass', 'You look through it. The browser has no word for that.']],
          nudge: 'Which one was written this morning?', aha: 'Attribute: what the HTML said. Property: what is true now. Elements are nodes, and so is text.' },
        { kind: 'trace', from: 'Beatriz', goal: 'The visitor typed blue. Tap along with Beatriz.', cmd: 'You read the [attribute], so you always get red. Read the [property]. And put the focus on the [element], a [text node] cannot take it.',
          pic: { type: 'tokens', lines: ['<p>⟦tx:Pick a hat⟧</p>', '<⟦el:input⟧ id="hat" ⟦at:value="red"⟧>', '', '// in the script', '⟦prop:hat.value⟧'] }, path: ['at', 'prop', 'el', 'tx'], miss: { tx: 'That is loose text between two tags: a text node.', el: 'That tag became a thing on the page: an element.', at: 'That is written in the HTML: an attribute.', prop: 'The script asks the live object: a property.' },
          nudge: 'One is written in the HTML, one is asked for by the script.', aha: 'The attribute still says red, the property says blue. Ask the property what the visitor typed.' },
        { kind: 'choose', from: 'Piotr', goal: 'What is firstChild in this box?', say: '"box.firstChild has no src. But the image is the only thing in the box."', pic: { type: 'code', lines: ['<div id="box">', '  <img src="hat.png">', '</div>'] }, right: 'The line break in front of the image', wrong: [['The image, but it has not loaded yet', 'An image has its src from the start, loaded or not.'], ['The id of the div', 'That is an attribute. It sits on the card, not in the tree below.'], ['Nothing, the box counts as empty', 'There is plenty in it: a line break, an image, another line break.']],
          nudge: 'Loose text is a node too, even if you cannot see it.', aha: 'Spaces and line breaks become text nodes. firstElementChild skips them and finds the image.' },
      ],
    },
    {
      term: 'Margin, padding, border, gap', idea: 'From the inside out: content, padding, border, margin. Padding is the lining and belongs to the box. The border is its wall. Margin is the distance the box keeps from others. Gap is set on the parent and puts equal space between its children.',
      formula: 'content, padding, border, margin', use: 'The background colour of a box fills its padding. Margin is always see-through. That is how you tell the two apart on a screen.',
      breaks: 'Two margins of 20, one above the other, give 20 and not 40. Margins of blocks collapse into one. Gap never does that.',
      steps: [
        { kind: 'trace', goal: 'A framed photo on the wall, cut through. Where do you add some?', asks: ['The photo is squeezed against its frame.', 'The frame itself looks too thin.', 'It hangs too close to its neighbour.'], pic: { type: 'split', parts: [{ n: 4, t: 'bare wall', fill: 'paper' }, { n: 3, t: 'frame', fill: 'peach' }, { n: 3, t: 'card', fill: 'butter' }, { n: 5, t: 'photo', fill: 'sky' }] }, path: [2, 1, 0], whys: ['Between photo and frame. What lies there?', 'This is about the frame, and nothing else.', 'The neighbour hangs outside the frame.'],
          nudge: 'From the photo outwards: card, frame, bare wall.', aha: 'From the inside out: photo, card, frame, wall. Room inside and room outside are two things.' },
        { kind: 'pair', goal: 'The framed photo, in CSS.', pairs: [['padding', 'the card between photo and frame', 'That is the lining, inside the frame.'], ['border', 'the frame itself', 'That is the edge you can see.'], ['margin', 'the bare wall around the frame', 'That keeps the neighbours away.'], ['gap', 'one distance for the row, set by the rail', 'No picture decides that, the rail does.']], extra: [['the photo', 'That is the content.']],
          nudge: 'A padded coat has its padding on the inside.', aha: 'Padding is inside, like in a padded coat. Margin is outside and keeps others away.' },
        { kind: 'trace', from: 'Yuki, designer', goal: 'Yuki does not speak CSS. Tap the right lines.', cmd: 'More air [between the cards], more air [inside each card], and a thinner [line around it], please.',
          pic: { type: 'tokens', lines: ['.shelf {', '  display: flex;', '  ⟦gap:gap: 8px⟧;', '}', '.card {', '  ⟦m:margin: 0⟧;', '  ⟦b:border: 3px solid⟧;', '  ⟦p:padding: 4px⟧;', '}'] }, path: ['gap', 'p', 'b'], miss: { gap: 'Set on the shelf: the same space between all cards.', m: 'That would also push at the two ends of the shelf.', b: 'That is the line around the card.', p: 'That is the lining inside the card.' },
          nudge: 'Between several things, or inside one?', aha: 'Designers say air. It is gap when it lies between, padding when it lies inside.' },
        (r) => { const W = r.pick([200, 240, 300, 320]), P = r.pick([12, 16, 20, 24]), B = r.pick([1, 2, 4]), M = r.pick([8, 10, 30]), n = W + 2 * P + 2 * B; return { kind: 'pad', from: 'Hassan', goal: 'How wide is the card on the screen, from border to border?', say: `"I said ${W} and it sticks out of its column. box-sizing is still content-box, the default."`, pic: { type: 'code', lines: ['.card {', `  width: ${W}px;`, `  padding: ${P}px;`, `  border: ${B}px solid;`, `  margin: ${M}px;`, '}'] }, answer: n, unit: 'px', traps: [[W, 'That is the content alone. Padding and border come on top.'], [W + P + B, 'That is one side only. The other side has them too.'], [W + 2 * P, 'The border has a width as well, on both sides.'], [n + 2 * M, 'Margin keeps others away. It does not make the card wider.']], nudge: 'Left and right: both have padding, both have a border.', aha: `${W} + 2 × ${P} + 2 × ${B} = ${n}. With box-sizing: border-box it would be ${W}.` }; },
      ],
    },
    {
      term: 'Cookie, local storage, session storage, cache', idea: 'A cookie is a small note that the browser sends back to its site with each request. Local storage stays in the browser until somebody clears it. Session storage lives as long as the tab. A cache keeps copies, so that things need not be fetched again.',
      formula: 'cookie travels, storage stays, cache copies', use: 'Browsers list all of them in the developer tools, under Application or Storage. Look there when a page remembers too much or too little.',
      breaks: 'You changed a picture and visitors still see the old one. The cached copy has the same address. A new file name helps at once.',
      steps: [
        { kind: 'mark', goal: 'You leave yourself a note. Which notes are still there next month?', pic: { type: 'grid', cells: [[{ art: 'drop', t: 'On a steamed window' }, { art: 'box', t: 'In the drawer' }], [{ art: 'wall', t: 'Carved in the wall' }, { art: 'cloud', t: 'Chalk in the street' }], [{ art: 'cup', t: 'On a paper cup' }, { art: 'book', t: 'In the diary' }]], wide: 160, max: 84 }, want: [1, 2, 5], fills: ['sage'],
          miss: { 0: 'Gone as soon as the window dries.', 1: 'Drawers forget nothing. Ask anybody who has moved house.', 2: 'That one will outlive you.', 3: 'The first rain takes it.', 4: 'The cup is in the bin by ten.', 5: 'Still on its page, between two Tuesdays.' },
          nudge: 'What happens to the thing it is written on?', aha: 'Where you write decides how long it stays. A browser has several such places too.' },
        { kind: 'pair', goal: 'Four places where a browser keeps things.', pairs: [['cookie', 'a badge you show at every visit', 'It goes along to the server each time.'], ['local storage', 'a drawer that stays until you empty it', 'It is still there next month.'], ['session storage', 'a note that goes when the tab closes', 'It lives as long as the tab.'], ['cache', 'a copy nearby, so nobody walks twice', 'The original is elsewhere. This only saves a walk.']], extra: [['the printed receipt', 'Paper. The browser has no say in that.']],
          nudge: 'Which of them travels to the shop with you?', aha: 'Cookies travel to the server. Local storage and session storage stay here. A cache only saves a walk.' },
        { kind: 'trace', from: 'Security review', goal: 'Tap what the review is about.', cmd: 'Take the [login token] out of local storage, any script can read it there. Use an [HttpOnly cookie]. The [theme] may stay.',
          pic: { type: 'tokens', lines: ['localStorage.⟦tok:token⟧ = "7f3a"', 'localStorage.⟦th:theme⟧ = "dark"', 'sessionStorage.⟦dr:draft⟧ = "Dear"', '', '⟦ck:Set-Cookie: id=9c; HttpOnly⟧', '⟦cc:Cache-Control: max-age=3600⟧'] }, path: ['tok', 'ck', 'th'], miss: { tok: 'Whoever reads that is logged in as you.', th: 'Dark or light. Nobody is hurt if that gets out.', dr: 'An unfinished letter, for this tab only. Nobody mentioned it.', ck: 'The server sets that one, and scripts cannot read it.', cc: 'That says how long a copy may be used.' },
          nudge: 'What would hurt if a stranger could read it?', aha: 'An HttpOnly cookie goes along with each request, and no script on the page can read it.' },
        { kind: 'fill', from: 'Backlog', goal: 'Four tickets, four places. Where does each thing belong?', say: 'Each place is used once.', pic: { type: 'table', cols: ['Ticket', 'Keep it in'], rows: [['Server must know who is asking', ''], ['Dark mode, still on in May', ''], ['Half a form, for this tab only', ''], ['Never load the logo twice', '']], wide: [0.64, 0.36] }, slots: [1, 3, 5, 7], want: { 1: 'cookie', 3: 'local', 5: 'session', 7: 'cache' }, tray: ['cache', 'session', 'cookie', 'local'],
          miss: { 1: 'Only one of the four goes along with each request.', 3: 'It should outlive the tab, and the server need not know.', 5: 'Two tabs, two forms. And gone afterwards is fine.', 7: 'A copy will do. The original stays on the server.' }, no: 'Must it travel? How long must it stay?', nudge: 'Ask two things: must it travel, and how long must it stay?', aha: 'Must it travel? Cookie. How long must it stay? Then pick a storage. Copies go in the cache.' },
      ],
    },
    {
      term: 'Bubbling, capturing, delegation, default action', idea: 'A click goes down the tree to the thing that was hit, that is capturing, and then back up, that is bubbling. Delegation uses the way up: one listener on the parent serves all children. The default action is what the browser does by itself.',
      formula: 'down: capture. Up: bubble', use: 'A list with a thousand rows needs one listener, not a thousand. New rows work at once, because their clicks come up to the same place.',
      breaks: 'A menu closes the moment it opens. The click that opened it went on up to the page, where a listener closes all menus.',
      steps: [
        (r) => { const leaf = r.int(3, 6), L = r.shuffle(['A', 'B', 'C', 'D']), up = leaf < 5 ? 1 : 2; return { kind: 'trace', goal: 'Who hears the bell, one after the other?', say: `Somebody rings in cabin ${L[leaf - 3]}. In this shop, sound goes up.`, pic: { type: 'tree', nodes: ['shop', 'floor 1', 'floor 2', ...L], kids: [[1, 2], [3, 4], [5, 6], [null, null], [null, null], [null, null], [null, null]] }, touch: 'nodes', path: [leaf, up, 0], trail: 'butter', no: 'Sound goes up here, step by step, never sideways.', nudge: 'Start where the bell rings, then climb.', aha: `One ring in cabin ${L[leaf - 3]}, and floor ${up} and the whole shop know. Nobody had to call them.` }; },
        { kind: 'pair', goal: 'What browsers call it when a click travels.', pairs: [['bubbling', 'the ring goes up: cabin, floor, shop', 'Up, like bubbles in a glass.'], ['capturing', 'first the way down: shop, floor, cabin', 'That comes first, on the way to the cabin.'], ['delegation', 'one clerk upstairs answers for all cabins', 'One listener in place of many.'], ['default action', 'what happens anyway: a link opens', 'The browser does that without being asked.']], extra: [['a cabin with a broken bell', 'Then nothing travels at all.']],
          nudge: 'Bubbles in a glass go one way only.', aha: 'Down first: capturing. Then up, like bubbles in a glass. Delegation waits upstairs for all of them.' },
        { kind: 'trace', from: 'Leila', goal: 'A long review, four pieces. Tap each one.', cmd: '[One listener on the list] is plenty. Find [what was hit], cancel the [default action], and stop blocking the [bubbling]: the menu needs that click.',
          pic: { type: 'tokens', lines: ['⟦list:list⟧.on("click", (e) => {', '  ⟦prev:e.preventDefault()⟧', '  ⟦stop:e.stopPropagation()⟧', '  const li = ⟦tar:e.target⟧', '    .closest("li")', '  ⟦rm:remove(li.id)⟧', '})'] }, path: ['list', 'tar', 'prev', 'stop'], miss: { list: 'That is where the one listener sits.', prev: 'That tells the browser not to do its usual thing.', stop: 'That ends the way up. Others further up hear nothing.', tar: 'That is the thing under the finger.', rm: 'That is the work itself, at the very end.' },
          nudge: 'One line stops the browser, one stops the way up.', aha: 'preventDefault talks to the browser. stopPropagation ends the way up to other listeners.' },
        { kind: 'choose', from: 'Bug 52', goal: 'Which line belongs in the click handler of the bin?', say: 'Tap the bin in a card, and the card opens as well. A tap elsewhere on the card must still open it.', right: 'e.stopPropagation()', wrong: [['e.preventDefault()', 'That stops the browser. The card is opened by your own listener.'], ['bin.disabled = true', 'Now the bin is dead too.'], ['card.onclick = null', 'Then the card never opens again, wherever you tap.']], mono: true,
          nudge: 'The tap travels up from the bin. To whom?', aha: 'The click bubbled from the bin up to the card. stopPropagation ends the trip at the bin.' },
      ],
    },
    {
      term: 'Server rendering, client rendering, static, hydration', idea: 'Static: the HTML is made once, before anybody asks. Server rendering: it is made for each request. Client rendering: the browser makes it with JavaScript. Hydration: JavaScript takes over HTML that is already there, so that buttons start to work.',
      formula: 'who makes the HTML, and when?', use: 'Help pages are often static. A page with your name and basket on it is made for each request, or filled in by the browser.',
      breaks: 'The page stays blank and the HTML holds one empty div. The browser was meant to fill it, and the script failed. Check the console.',
      steps: [
        (r) => { const see = r.int(1, 2), buy = r.int(see + 1, 4), t = [r.int(0, 2)]; while (t.length < 5) t.push(t[t.length - 1] + r.int(1, 3)); const at = t.map((m) => `8:${String(m).padStart(2, '0')}`); return { kind: 'trace', goal: 'A shop in the morning. Tap the time each guest asks for.', asks: ['When can I see the goods for the first time?', 'And when can I buy something for the first time?'], pic: { type: 'table', cols: ['Time', 'Window', 'Door'], rows: at.map((x, i) => [x, i < see ? 'dark' : 'dressed', i < buy ? 'locked' : 'open']) }, touch: [0, 3, 6, 9, 12], path: [see * 3, buy * 3], whys: ['Look for the first line where the window is dressed.', 'A dressed window does not open a door. Look at the first open one.'], nudge: 'Seeing and buying are two different columns.', aha: `Dressed at ${at[see]}, open at ${at[buy]}. In between, people push against a locked door.` }; },
        { kind: 'pair', goal: 'Who dresses the window, and when?', pairs: [['static', 'one poster, printed before anybody came', 'Made once, the same for everybody.'], ['server rendering', 'dressed in the back for each visitor', 'Made fresh, each time somebody asks.'], ['client rendering', 'a flat pack the visitor puts together', 'The browser does the work.'], ['hydration', 'the dressed window gets a working door', 'It looked ready. Now it really is.']], extra: [['the blinds are down', 'That is an outage.']],
          nudge: 'Before anybody comes, for each visitor, or by the visitor?', aha: 'Static: beforehand. Server: per visitor. Client: by the visitor. Hydration: it starts to work.' },
        { kind: 'trace', from: 'Mateus', goal: 'Three pages, four terms. Tap each one in the table.', cmd: 'The [static page] is fine. The [server-rendered one] ignores taps until [hydration] is over. The [client-rendered one] starts blank.',
          pic: { type: 'table', cols: ['Page', 'HTML is made', 'Then'], rows: [['/cart', 'for each request', 'script takes over'], ['/editor', 'by the browser', 'empty div fills'], ['/about', 'once, at build', 'nothing more']], wide: [0.26, 0.38, 0.36] }, touch: [0, 3, 6, 2, 5, 8], path: [6, 0, 2, 3], miss: { 0: 'Its HTML is made afresh for every request.', 3: 'Its HTML is made by the browser. Until then: an empty div.', 6: 'Its HTML was made once, when the site was built.', 2: 'The HTML is there already, and now the script takes it over.', 5: 'There was nothing to take over. The script builds it all.', 8: 'No script, nothing to wait for.' },
          nudge: 'Read the middle column: who makes the HTML?', aha: 'Ask who makes the HTML, and when. The long words are only names for the answers.' },
        { kind: 'mark', from: 'Error log', goal: 'Which lines can come out differently on the server and in the browser?', say: '"Hydration failed because the server HTML did not match the client." Both sides got the same hat.', pic: { type: 'tokens', lines: ['⟦a:<h1>{hat.name}</h1>⟧', '⟦b:<p>Now: {clock.time()}</p>⟧', '⟦c:<p>{hat.price} EUR</p>⟧', '⟦d:<p>Code: {randomCode()}</p>⟧', '⟦e:<p>{inBrowser() ? "hi" : ""}</p>⟧'] }, want: ['b', 'd', 'e'], fills: ['rose'],
          miss: { a: 'Same hat, same name, on both sides.', b: 'Time passes between the two. The clock moved on.', c: 'Same hat, same price.', d: 'Two throws of the dice, one on each side.', e: 'It asks where it is running, and the answers differ.' },
          nudge: 'Which lines would answer differently later, or elsewhere?', aha: 'The first drawing in the browser must match the server. Clock and dice come later, in an effect.' },
      ],
    },
  ],
});
})();
(() => {
// Puppet Stage: React words, played with puppets, hats and strings.
ODD.set({
  id: 'puppets',
  ideas: [
    {
      term: 'Props, state, context, ref', idea: 'Props are handed in by the parent, and the component must not change them. State is its own memory: change it and the component is drawn again. Context reaches everybody below without being passed along. A ref is a pocket for things the audience need not see.',
      formula: 'props come in, state lives inside', use: 'The colour of one button comes as a prop, the text in a field is state, the language of the whole app is context, the number of a timer sits in a ref.',
      breaks: 'You change a prop inside the component and it does not stick. The parent owns it. Call a function that the parent handed down.',
      steps: [
        { kind: 'mark', goal: 'Which of these can the puppet change all by itself?', say: 'The puppeteer hands out hats and names. The stage crew does the light.', pic: { type: 'grid', cells: [[{ art: 'hat', t: 'The hat it wears' }, { art: 'mask', t: 'Its smile' }], [{ art: 'sign', t: 'Its name' }, { art: 'runner', t: 'Steps it has counted' }], [{ art: 'spotlight', t: 'The stage light' }, { art: 'compass', t: 'Where it looks' }]], wide: 160, max: 84 }, want: [1, 3, 5], fills: ['sage'],
          miss: { 0: 'Handed over by the puppeteer. It can only ask for another one.', 1: 'A smile comes from inside.', 2: 'The puppeteer gives the names.', 3: 'It counts for itself.', 4: 'One light for the whole stage, and the crew sets it.', 5: 'It can turn its own head.' },
          nudge: 'Who gave it to the puppet?', aha: 'Some things are handed in, some are its own, some belong to the whole stage.' },
        { kind: 'pair', goal: 'The same stage, in React words.', pairs: [['props', 'handed in from above: a red hat', 'They come from the parent.'], ['state', 'its own mood, for all to see', 'It lives inside, and it shows.'], ['context', 'the loudspeaker: the whole stage hears it', 'Nobody has to pass it on.'], ['ref', 'a note in its pocket, seen by nobody', 'It is kept, but it does not show.']], extra: [['the audience', 'They only watch. That is the user.']],
          nudge: 'Stage props are handed to you before you go on.', aha: 'Props: handed to you, as in the theatre. State: your own. Context: for everyone. Ref: in the pocket.' },
        { kind: 'trace', from: 'Oksana', goal: 'Tap what Oksana goes through, one by one.', cmd: 'Leave the [prop] alone. The count is rightly [state], people see it. The light can stay in [context], and the node in its [ref].',
          pic: { type: 'tokens', lines: ['function Puppet({ ⟦pr:name⟧ }) {', '  const [⟦st:steps⟧, set] = useState(0)', '  const light = ⟦cx:useContext(Light)⟧', '  const box = ⟦rf:useRef(null)⟧', '  return <p ref={box}>⟦tx:{steps}⟧</p>', '}'] }, path: ['pr', 'st', 'cx', 'rf'], miss: { pr: 'That comes in from the parent.', st: 'That is the puppet counting for itself.', cx: 'That listens to the loudspeaker.', rf: 'That is the pocket.', tx: 'That only shows the count. Where does it live?' },
          nudge: 'Three of them have their name in the code.', aha: 'In the round brackets: props. useState, useContext and useRef carry their names with them.' },
        { kind: 'choose', from: 'Jamal, tester', goal: 'Why does the number jump?', say: '"I tap five times and it says 0. I type one letter in the search box next to it, and it says 5."', pic: { type: 'code', lines: ['const taps = useRef(0)', '<b onClick={() => taps.current++}>', '  {taps.current}</b>'] }, right: 'Changing a ref draws nothing, typing does', wrong: [['The taps are slow and React catches up later', 'Without the letter it would say 0 all evening.'], ['The count should come in as a prop', 'Then the parent counts. Something still has to cause a drawing.'], ['Search and count share one state by mistake', 'The count is in no state at all. Look at the first line.']],
          nudge: 'The count was right all along. Who showed it?', aha: 'A ref changes in silence. What people should see belongs in state, because state draws again.' },
      ],
    },
    {
      term: 'Render, mount, commit, reconcile', idea: 'Rendering calls your component to get a new sketch of the screen. Reconciling compares it with the last sketch. Committing changes the real page where the two differ. Mounting is the first time a component appears, unmounting is when it leaves.',
      formula: 'render, compare, commit', use: '"It renders too often" is about sketches, and often harmless. "It remounts" is about starting over: whatever it remembered is lost.',
      breaks: 'Typed text vanishes, or an animation starts again. Something is being mounted anew. One cause is a component that is defined inside another one.',
      steps: [
        (r) => { const arts = r.sample(['tree', 'cat', 'house', 'flower', 'boat', 'bird', 'fish', 'rabbit', 'bell'], 8), k = r.int(1, 3), at = r.sample([0, 1, 2, 3, 4], k), now = arts.slice(0, 5), plan = now.map((a, i) => (at.includes(i) ? arts[5 + at.indexOf(i)] : a)); return { kind: 'mark', goal: 'Top: the new sketch. Below: the stage. What must you touch?', pic: { type: 'group', way: 'down', share: [1, 1], pics: [{ type: 'row', items: plan.map((art) => ({ art, fill: 'paper' })), max: 62 }, { type: 'row', items: now.map((art) => ({ art })), max: 62, touch: true }] }, want: at.slice().sort(), fills: ['butter'], miss: Object.fromEntries(now.map((a, i) => [i, at.includes(i) ? `The sketch wants a ${plan[i]} there.` : `The sketch has a ${a} there too. Leave it in peace.`])), nudge: 'Compare place by place, from the left.', aha: `You touched ${k} of 5 places. The rest never noticed that there was a new sketch.` }; },
        { kind: 'pair', goal: 'What does React call each of these?', pairs: [['render', 'draw a new sketch of the stage', 'Only a sketch. Nobody in the audience sees it.'], ['reconcile', 'hold it next to the last sketch', 'That is the comparing.'], ['commit', 'change the real stage where they differ', 'From here on the audience sees it.'], ['mount', 'a puppet comes on for the first time', 'That is an entrance.'], ['unmount', 'a puppet is taken off', 'That is an exit.']],
          nudge: 'Sketching, comparing, changing. And two are about coming and going.', aha: 'Render is only a sketch. Commit is when the stage changes. Mount is an entrance, unmount an exit.' },
        { kind: 'trace', from: 'Ana Paula', goal: 'Tap along in the log.', cmd: 'The [render] is only the sketch. The page changes in the [commit]. And why does Mia [mount] anew after each tap?',
          pic: { type: 'tokens', lines: ['tap 3', '⟦r:render Cast⟧', '⟦rc:compare: Mia has another key⟧', '⟦c:commit⟧', '  ⟦u:unmount Mia, the old one⟧', '  ⟦m:mount Mia, a new one⟧'] }, path: ['r', 'c', 'm'], miss: { r: 'The function ran and gave a sketch. No more than that.', rc: 'That is the comparing, reconcile in long words.', c: 'Here the real page changes.', u: 'That is the exit. Ana Paula asks about the entrance.', m: 'That is the entrance of a new Mia.' },
          nudge: 'Sketch first, stage later, and an entrance at the end.', aha: 'Another key means another puppet. So Mia goes off, and a new Mia comes on with an empty memory.' },
        { kind: 'order', from: 'Yusuf', goal: 'What happens around setSteps(5)? Put it in order.', say: '"I always thought the number on the page changes at once."', steps: [{ t: 'setSteps(5) asks for a new drawing', after: [], why: '' }, { t: 'React calls the component function', after: [0], why: 'Nobody has asked for a new drawing yet.' }, { t: 'React compares new sketch and old sketch', after: [1], why: 'There is no new sketch before the function has run.' }, { t: 'React changes the nodes that differ', after: [2], why: 'First somebody has to find out what differs.' }, { t: 'The effects of the component run', after: [3], why: 'Effects wait until the page has been changed.' }, { t: 'React rebuilds the whole page', never: true, why: 'Only what differs is touched. That is what the sketch is for.' }], obvious: [0, 3, 1, 2, 4],
          nudge: 'The page itself comes late in this list.', aha: 'Ask, sketch, compare, change, effects. Right after setSteps(5) the page still shows the old number.' },
      ],
    },
    {
      term: 'Hook, effect, memo, dependency array', idea: 'A hook is a function with a name like useState that gives a component something from React. An effect is work after drawing, such as connecting. A memo keeps a result. The dependency array is the list of values that make an effect or memo run again.',
      formula: 'same list as last time: skip', use: 'An empty list means: once, after the first drawing. No list at all means: after every drawing. Both are sometimes right.',
      breaks: 'An effect runs without end. It sets a state that is in its own list, so each run starts the next one.',
      steps: [
        (r) => { const names = ['Ana', 'Ben', 'Cleo', 'Dag'], g = [r.pick(names)]; while (g.length < 6) g.push(r.chance(0.55) ? g[g.length - 1] : r.pick(names.filter((x) => x !== g[g.length - 1]))); const want = g.map((x, i) => (!i || g[i - 1] !== x ? i : -1)).filter((i) => i >= 0); if (want.length < 2 || want.length > 4) return null; return { kind: 'mark', goal: 'You write a new name card when the guest changes. On which evenings?', say: 'Monday is the first evening. No card has been written yet.', pic: { type: 'row', items: g, under: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], max: 60 }, want, fills: ['butter'], miss: Object.fromEntries(g.map((x, i) => [i, !i ? 'The first evening. There is no card at all yet.' : g[i - 1] === x ? `${x} again. The card from the evening before will do.` : `The evening before it was ${g[i - 1]}. That card is no use now.`])), nudge: 'Look at the evening before. And what about Monday?', aha: `${want.length} cards for 6 evenings. You only compared each guest with the one before.` }; },
        { kind: 'pair', goal: 'Stagehands have words for this too.', pairs: [['hook', 'a socket into the theatre, named use…', 'You plug in there and get something from React.'], ['effect', 'work after the curtain opens: start the rain', 'It comes after the drawing.'], ['memo', 'a sum on a slip, kept until prices change', 'It saves working it out again.'], ['dependency array', 'the list: once more if one of these changed', 'It decides whether anything is done again.']], extra: [['the applause', 'That comes from outside.']],
          nudge: 'Which one is a list?', aha: 'Effect: do something after drawing. Memo: keep a result. Both look at their list first.' },
        { kind: 'trace', from: 'Linter', goal: 'The linter complains. Tap what it is talking about.', cmd: 'The [effect] uses room, but room is missing from its [dependency array]. The list of the [memo] is complete.',
          pic: { type: 'tokens', lines: ['const cast = ⟦memo:useMemo⟧(', '  () => sort(all), ⟦d1:[all]⟧)', '', '⟦eff:useEffect⟧(() => {', '  ⟦work:connect(room)⟧', '  return ⟦clean:() => leave(room)⟧', '}, ⟦dep:[ ]⟧)'] }, path: ['eff', 'dep', 'memo'], miss: { memo: 'That one keeps a result. It connects nothing.', d1: 'That list belongs to the memo, and all is in it.', eff: 'That is the work after drawing.', work: 'That is what the effect does. The complaint is about its list.', clean: 'That tidies up when the effect ends.', dep: 'That is the list of the effect. It is empty.' },
          nudge: 'Each list stands at the very end of its hook.', aha: 'With an empty list it connects once and stays in the first room, however often room changes.' },
        { kind: 'mark', from: 'Chidi, review', goal: 'Which of these is a new thing after every drawing?', say: '"The effect runs every time although nothing changed. Something in its list is rebuilt on each render."', pic: { type: 'tokens', lines: ['function Chat({ room }) {', '  ⟦a:const opts = { room }⟧', '  ⟦b:const name = "Ada"⟧', '  ⟦c:const go = () => join(room)⟧', '  ⟦d:const big = room.length > 3⟧', '  ⟦e:const tags = [room, "x"]⟧', '  …'] }, want: ['a', 'c', 'e'], fills: ['rose'],
          miss: { a: 'Same contents, another object. React asks: is it the very same one?', b: 'A text is compared by its letters. The same each time.', c: 'A new function each time, even with the same words in it.', d: 'It is true or false. Nothing new about that.', e: 'A new array each time, whatever is in it.' },
          nudge: 'Texts and numbers are compared by value. What about the rest?', aha: 'Objects, arrays and functions written in the body are new each time. Texts and numbers are not.' },
      ],
    },
    {
      term: 'Component, element, instance, key', idea: 'A component is the pattern, a function you write once. An element is a small description: which component, which props. An instance is the one living on the screen, with its own state. The key tells React which one in a list is which.',
      formula: 'pattern, order slip, puppet, name tag', use: 'Ten rows on the screen: one component, ten elements, ten instances with ten memories. "Give it a stable key" is a frequent review remark.',
      breaks: 'After deleting a row, what you typed in one row shows up in another. The names went along, the memories stayed where they were.',
      steps: [
        (r) => { const c = r.sample(['red', 'blue', 'green', 'yellow'], 3), names = ['Mia', 'Ole', 'Kim'], out = r.int(0, 1), left = names.filter((_, i) => i !== out); return { kind: 'fill', goal: 'The hats stay on their chairs. Which hat does each puppet get?', say: `Chairs 1 to 3: Mia with a ${c[0]} hat, Ole ${c[1]}, Kim ${c[2]}. ${names[out]} leaves, and everybody behind moves up one chair.`, pic: { type: 'table', cols: ['Chair', 'Sits there now', 'Hat there'], rows: [['1', left[0], ''], ['2', left[1], '']], wide: [0.24, 0.42, 0.34] }, slots: [2, 5], want: { 2: c[0], 5: c[1] }, tray: r.shuffle(c), miss: { 2: 'Do not look at the puppet. Which hat lay on chair 1?', 5: 'Chair 2 had its hat before anybody moved.' }, no: 'The hats did not move.', nudge: 'A hat does not get up when its owner does.', aha: `Kim had the ${c[2]} hat and now gets the ${c[1]} one. Hats that belong to chairs follow nobody.` }; },
        { kind: 'pair', goal: 'Pattern, slip, puppet, tag. Which is which?', pairs: [['component', 'the pattern for sewing a puppet', 'Written once, used many times.'], ['element', 'the order slip: one Mia, red hat', 'Only a description. Nothing is on stage yet.'], ['instance', 'the Mia on stage, with her own mood', 'That one lives and remembers.'], ['key', 'the name tag, so that hats find their owner', 'It tells one from the next.']], extra: [['the glue', 'React has no word for that. Sadly.']],
          nudge: 'One pattern can give you ten puppets.', aha: 'One component, many elements, as many instances. The key is the name tag that keeps them apart.' },
        { kind: 'trace', from: 'Bogdan', goal: 'Tap each piece Bogdan mentions.', cmd: 'The [component] is fine. Look at the [element]: its [key] is the [index], and that changes when somebody leaves. Take p.id.',
          pic: { type: 'tokens', lines: ['const ⟦co:Row⟧ = ({ name }) => …', '', 'cast.map((p, ⟦ix:index⟧) =>', '  ⟦el:<Row⟧ ⟦k:key={index}⟧ ⟦pr:name={p.n}⟧ />', ')'] }, path: ['co', 'el', 'k', 'ix'], miss: { co: 'That is the pattern, where it is written.', el: 'That is the order slip: one Row, please.', k: 'That is the name tag.', ix: 'That is the number of the chair.', pr: 'That is a prop, and a good one.' },
          nudge: 'Pattern, slip, tag, and the number on the tag.', aha: 'The index is the chair, the id is the puppet. Hats should follow the puppet.' },
        { kind: 'choose', from: 'Marisol', goal: 'What happens to the form when you open another user?', say: '"Give the form a key with the user id, and you can delete all that reset code."', pic: { type: 'code', lines: ['<EditForm key={user.id}', '  user={user} />'] }, right: 'A fresh form starts, and the old typing is gone', wrong: [['The old form stays and gets the new user as a prop', 'That is what happens without the key, old typing included.'], ['The form can now read the id from its key', 'A key never arrives as a prop. It is for React alone.'], ['The users get sorted by their id', 'A key names things. It sorts nothing.']],
          nudge: 'Another name tag means another puppet.', aha: 'New key, new instance, empty memory. A handy way to start over on purpose.' },
      ],
    },
    {
      term: 'Controlled, uncontrolled, lifting state, prop drilling', idea: 'A controlled input shows what your state says and nothing else. An uncontrolled one keeps its own text, and you read it when needed. Lifting state moves it up to a parent of all who need it. Prop drilling is handing it through many who do not.',
      formula: 'controlled: the value comes from state', use: 'Two parts must agree on one value: lift it. A value passes five layers that ignore it: use context, or move the parts closer.',
      breaks: 'You type and nothing appears. The input gets its value from state, and no onChange updates that state.',
      steps: [
        (r) => { const n = ['Boss', ...r.sample(['Ida', 'Tom', 'Lea', 'Max', 'Eva', 'Jon', 'Uma', 'Kai', 'Pia', 'Rob', 'Sue', 'Ali'], 10)], up = { 7: 3, 8: 4, 9: 5, 10: 6, 3: 1, 4: 1, 5: 2, 6: 2 }, to = r.int(7, 10), b = up[to], a = up[b]; return { kind: 'trace', goal: 'A letter from the boss. Tap everybody who holds it, in order.', say: `It is for ${n[to]}. Letters only go down the strings, from hand to hand.`, pic: { type: 'tree', nodes: n, kids: [[1, 2], [3, 4], [5, 6], [7, null], [8, null], [9, null], [10, null], [null, null], [null, null], [null, null], [null, null]] }, touch: 'nodes', path: [0, a, b, to], count: true, trail: 'peach', no: 'Only along the strings, one hand at a time.', nudge: 'Find the way up from the name, then go down it.', aha: `${n[a]} and ${n[b]} carried a letter that was not for them. Every day, that gets annoying.` }; },
        { kind: 'pair', goal: 'Stage habits and their React names.', pairs: [['controlled', 'strings on: it moves only when you pull', 'You decide every move.'], ['uncontrolled', 'it moves by itself, you look at the end', 'It keeps its own mind until you ask.'], ['lifting state', 'one lamp for two puppets, hung above both', 'What two of them share goes further up.'], ['prop drilling', 'a letter through hands that do not need it', 'Everybody on the way has to pass it on.']],
          nudge: 'Two are about who moves it, two about how far things travel.', aha: 'Controlled: you pull the strings. Lifting: hang it above both. Drilling: through all in between.' },
        { kind: 'trace', from: 'Soo-jin', goal: 'Tap along, and end where the state should go.', cmd: 'The text lives in [Search], but [List] needs it too. Lift the state to their [closest common parent].',
          pic: { type: 'tree', nodes: ['App', 'Side', 'Main', 'Menu', 'Cart', 'Search', 'List'], kids: [[1, 2], [3, 4], [5, 6], [null, null], [null, null], [null, null], [null, null]] }, touch: 'nodes', path: [5, 6, 2], miss: { 0: 'That works too, but then Side is drawn again with every letter.', 1: 'Side has nothing to do with the search.', 2: 'That is the parent of both. First: who is involved?', 3: 'The menu does not care what people search for.', 4: 'The cart does not care what people search for.', 5: 'That is where the text is typed.', 6: 'That is the one that shows the matches.' },
          nudge: 'Go up from both until the ways meet.', aha: 'Lift it to Main: high enough for both, low enough to leave Side in peace.' },
        { kind: 'choose', from: 'React warning', goal: 'Which change cures the warning and keeps Clear working?', say: '"A component is changing an uncontrolled input to be controlled."', pic: { type: 'code', lines: ['const [name, setName] = useState()', '', '<input value={name}', '  onChange={e => setName(…)} />', '<Clear tap={() => setName("")} />'] }, right: 'useState("")', wrong: [['useState(null)', 'null counts as no value too. The first letter still changes sides.'], ['defaultValue={name}', 'Quiet, but now Clear empties the state and not the box.'], ['readOnly', 'Then nobody can type a name at all.']], mono: true,
          nudge: 'What is name before anybody has typed?', aha: 'undefined means nobody is in control. Start with an empty text, and your state is.' },
      ],
    },
  ],
});
})();
(() => {
// Cloakroom: who may come in, what they carry in their hand, and what keeps a secret.
(() => {
  // Shuffles things to choose from and keeps track of which ones are wanted, and why.
  const lay = (r, list) => {
    const s = r.shuffle([...list]), want = [], miss = {};
    s.forEach((x, i) => { if (x.yes) want.push(i); miss[i] = x.why; });
    return { s, want, miss };
  };
  const inRows = (list, n) => { const out = []; for (let i = 0; i < list.length; i += n) out.push(list.slice(i, i + n)); return out; };

  ODD.set({
    id: 'cloakroom',
    ideas: [
      {
        term: 'Authentication and authorization', idea: 'Authentication finds out who somebody is: the identity. Authorization decides what this identity may do, often by its role. They are two checks, one after the other. Engineers shorten them to authN and authZ. To remember: N for name, Z for zone.',
        formula: 'authN: the name, authZ: the zone', use: '"We need auth" can mean either one. Ask back: do we not know who it is, or do we not know what they may do?',
        breaks: 'Somebody who is logged in changes a number in the address and reads the invoice of a stranger. The name was checked, the zone was not.',
        steps: [
          (r) => {
            const { s, want, miss } = lay(r, [
              { t: 'cast', yes: 1, why: 'Cast: that word is on the sign.' }, { t: 'cast', yes: 1, why: 'Cast: that word is on the sign.' }, { t: 'crew', yes: 1, why: 'Crew: that word is on the sign.' },
              { t: 'guest', why: 'The pass is real. The sign still says cast and crew.' }, { t: 'press', why: 'A real pass, with the wrong word on it for this door.' }]);
            const faces = r.sample([3, 11, 19, 27, 35, 43, 51, 59, 67, 75, 83, 91], 5);
            return { kind: 'mark', goal: 'Who may go through this door?', say: 'The porter has checked all five passes. Each one is real and belongs to its owner. The sign says: BACKSTAGE, CAST AND CREW ONLY.',
              pic: { type: 'row', items: s.map((x, i) => ({ person: faces[i], t: x.t })), max: 66 }, want, fills: ['sage'], miss,
              nudge: 'Nobody is lying here. Read the pass, then read the sign.', aha: 'Five real passes, three of them good for this door. Who you are, where you may go: two checks.' };
          },
          { kind: 'pair', goal: 'Put the four words to work at the stage door.', pairs: [['identity', 'the person behind the pass', 'That is somebody, not something that is done.'], ['authentication', 'the porter compares face and photo', 'That finds out who it is.'], ['authorization', 'the porter reads the sign on the door', 'That decides about this door, not about the person.'], ['role', '"crew", printed on the pass', 'That is what somebody is here, one word for many people.']],
            nudge: 'Engineers write authN and authZ. N for name, Z for zone.', aha: 'AuthN asks for your name. AuthZ asks for your zone. Your role helps with the second.' },
          { kind: 'trace', from: 'Tomasz, review', goal: 'Tap each thing Tomasz means.', cmd: 'The [authentication] is fine and the [authorization] is in the right place. It only asks for the wrong [role].',
            pic: { type: 'tokens', lines: ['function deleteShow(token, show) {', '  const ⟦id:user⟧ = ⟦n:verify(token)⟧', '  const needed = ⟦r:"guest"⟧', '  if (⟦z:user.role !== needed⟧)', '    throw new Error("no")', '  ⟦do:shows.delete(show)⟧', '}'] }, path: ['n', 'z', 'r'],
            miss: { id: 'That is the identity: what the first check found out.', n: 'That one finds out who it is.', r: 'That is the role itself. It comes last in the sentence.', z: 'That one decides whether they may.', do: 'That is what the two checks protect.' },
            nudge: 'One line asks who it is. Another asks whether they may.', aha: 'Who is it? May they? As what? Three questions, and a guest nearly deleted the season.' },
          (r) => {
            const rows = r.shuffle([
              ['no token at all', '401', 'Nobody has said who they are yet.'], ['valid token, a guest deletes a show', '403', 'We know exactly who it is. So what is missing?'],
              ['a token that ran out yesterday', '401', 'An expired pass proves nothing, not even the name.'], ['valid token, an admin deletes a show', '200', 'Known, and allowed. Nothing to complain about.']]);
            const want = {}, miss = {};
            rows.forEach((x, i) => { want[2 * i + 1] = x[1]; miss[2 * i + 1] = x[2]; });
            return { kind: 'fill', from: 'Ines, backend', goal: 'Only admins may delete shows. Which code goes back?', say: '"401 is for failed authentication, 403 is for failed authorization. Please stop mixing them up."',
              pic: { type: 'table', cols: ['Request', 'Code'], rows: rows.map((x) => [x[0], '']), wide: [0.76, 0.24] }, slots: [1, 3, 5, 7], want, tray: ['200', '401', '403'], reuse: true, miss, no: 'First: do we know who it is? Then: may they?',
              nudge: 'First ask who it is. Only then ask whether they may.', aha: '401 is called Unauthorized and means: who are you? 403 means: I know you, and no.' };
          },
        ],
      },
      {
        term: 'Session, token, claim', idea: 'With a session the server remembers you, and you carry only a number. An access token goes along with every request. A JWT carries its facts, the claims, in itself, signed. It lives briefly, and a refresh token fetches the next one.',
        formula: 'session: the desk remembers, token: you carry it', use: 'Look at what is sent. A cookie with an ID is mostly a session. A header with "Bearer" and a long text is a token.',
        breaks: 'People are thrown out every quarter of an hour. The access token ran out and nobody used the refresh token. Look for a 401 that no refresh follows.',
        steps: [
          (r) => {
            const nums = r.sample([4, 9, 17, 23, 38, 41, 52, 66, 71, 85], 4), n = r.int(3, 4);
            const bands = r.sample(['crew, all doors', 'adult, till 23:00', 'balcony, tonight', 'choir, stage left'], 6 - n);
            const { s, want, miss } = lay(r, [...nums.slice(0, n).map((x) => ({ t: `No. ${x}`, why: `Number ${x} of what? That was in the notebook.` })), ...bands.map((t) => ({ t, yes: 1, why: 'Read it again. It says all that a guard has to know.' }))]);
            return { kind: 'mark', goal: 'The notebook fell into the punch. Which tickets still make sense?', say: 'What the numbers stood for was written in the notebook. The guards can only read what is on the ticket.',
              pic: { type: 'grid', cells: inRows(s.map((x) => ({ art: 'ticket', t: x.t })), 2), wide: 150, max: 80 }, want, fills: ['sage'], miss,
              nudge: 'You are a guard and the notebook is wet. What do you know?', aha: 'A bare number needs the notebook. A ticket with the facts on it speaks for itself.' };
          },
          { kind: 'pair', goal: 'Four login words, at home in the cloakroom.', pairs: [['session', 'the entry for number 17 in the notebook', 'That is kept at the desk, not in your hand.'], ['access token', 'a wristband any guard can read alone', 'You carry that, and show it at every door.'], ['refresh token', 'a voucher for the next wristband', 'That opens no door. It only gets you a new band.'], ['claim', '"crew", one line printed on the band', 'That is a single fact about you.']],
            nudge: 'Who keeps the facts: the desk, or the thing in your hand?', aha: 'Session: the desk remembers. Token: you carry it. Claim: one line on it. Refresh: the next one.' },
          { kind: 'trace', from: 'Priyanka', goal: 'Find every piece Priyanka names.', cmd: 'Send the [access token] each time. When its [seconds] are up, trade in the [refresh token]. The [role claim] decides which doors we show.',
            pic: { type: 'tokens', lines: ['// answer to the login', 'access: ⟦at:"eyJhbGciOi…"⟧', 'refresh: ⟦rt:"9f2c77…"⟧', 'expires_in: ⟦exp:900⟧', '', '// inside the access token', 'sub: ⟦sub:41⟧', 'role: ⟦role:"crew"⟧'] }, path: ['at', 'exp', 'rt', 'role'],
            miss: { at: 'That is the band: shown every time, short life.', rt: 'That stays at home until the band has run out.', exp: 'That is how long the band lasts.', sub: 'Also a claim: who it is. The sentence is about the role.', role: 'That is one line inside the token.' },
            nudge: 'Two are long texts. One of them is shown at every door.', aha: '900 seconds are 15 minutes. The access token works, the refresh token waits for its turn.' },
          (r) => {
            const life = r.pick([15, 20, 30]), a = r.int(2, 20), c = a + r.int(3, life - 3), ans = a + life - c;
            if (ans === c - a) return null;
            const t = (m) => `14:${String(m).padStart(2, '0')}`;
            return { kind: 'pad', from: 'Ravi, support', goal: 'For how many minutes after closing does the token still work?', say: '"We closed the account. The API reads only the token: signature, end time, done. It never asks the desk."',
              pic: { type: 'table', cols: ['What', 'When'], rows: [['token handed out', t(a)], ['token lives for', `${life} min`], ['account closed', t(c)]], wide: [0.6, 0.4] }, answer: ans, unit: 'min',
              traps: [[life, 'That is its whole life. Part of it was over by then.'], [c - a, 'That is how old the token was when the account closed.']],
              nudge: 'When does the token run out? Count from the closing.', aha: `Nobody asks the desk about a token. It works for ${ans} more minutes, so keep the lives short.` };
          },
        ],
      },
      {
        term: 'Encode, encrypt, hash, sign', idea: 'Encoding writes something in another alphabet, and anyone can turn it back. Encrypting locks it, and a key opens it. A hash burns it to ash: the same note always gives the same ash, and there is no way back. A signature hides nothing, it proves who wrote it.',
        formula: 'there is ash in hash: no way back', use: 'Pictures inside a text are encoded, the line to the bank is encrypted, passwords are hashed, app updates are signed.',
        breaks: '"We can mail you your old password." Then it was not hashed. A good service can only check a password, or set a new one.',
        steps: [
          (r) => {
            const rows = r.shuffle([['written in Morse code', 'anyone', 'Morse is only another alphabet. Any sailor can read it.'], ['locked in a box', 'key holder', 'A box has a key, and somebody has that key.'], ['burnt to ash', 'nobody', 'Ash is ash, even for the person who wrote it.'], ['signed at the bottom', 'anyone', 'A name at the bottom hides nothing.']]);
            const want = {}, miss = {};
            rows.forEach((x, i) => { want[2 * i + 1] = x[1]; miss[2 * i + 1] = x[2]; });
            return { kind: 'fill', goal: 'Four notes lie on the counter. Who can still read each one?', pic: { type: 'table', cols: ['The note is', 'Read by'], rows: rows.map((x) => [x[0], '']), wide: [0.6, 0.4] }, slots: [1, 3, 5, 7], want, tray: ['anyone', 'key holder', 'nobody'], reuse: true, miss, no: 'Would you need something to read it?',
              nudge: 'Only one of them needs a key.', aha: 'Other letters hide nothing, a box waits for its key, ash never comes back, a name only proves.' };
          },
          { kind: 'pair', goal: 'The same four notes, in the words of engineers.', pairs: [['encode', 'Morse: other letters, no secret', 'Nothing is hidden there, it is only written differently.'], ['encrypt', 'a locked box, opened with a key', 'There is a key, so there is a way back for some.'], ['hash', 'ash: same note, same ash, no way back', 'Nobody turns that into a note again.'], ['sign', 'a name below: read by all, faked by none', 'That proves who wrote it and hides nothing.']], extra: [['a thinner envelope, same note inside', 'That is compressing: smaller, not safer.']],
            nudge: 'There is ash in one of these words.', aha: 'Encode: other letters. Encrypt: a key. Hash: ash. Sign: a name. Only one of them is a lock.' },
          { kind: 'trace', from: 'Hyun, review', goal: 'Four words, four places. Follow Hyun through the code.', cmd: 'The [encoded] field is far too big. We can read the [encrypted] one again, the [hashed] one never. And nobody may alter the [signed] link.',
            pic: { type: 'tokens', lines: ['save({', '  photo: ⟦b64:base64(photo)⟧,', '  mail: ⟦enc:encrypt(mail, key)⟧,', '  pass: ⟦h:hash(pass, salt)⟧,', '})', 'link = ⟦sig:sign(url, key)⟧', 'print(⟦raw:url⟧)'] }, path: ['b64', 'enc', 'h', 'sig'],
            miss: { b64: 'Base64 is another alphabet, a rather long one.', enc: 'A box with a key: we can open it again.', h: 'That is the ash. Good for a password.', sig: 'That one is not hidden. It is vouched for.', raw: 'That is the bare address. Nobody has vouched for it.' },
            nudge: 'Base64 needs no key. What does that make it?', aha: 'Two of them use a key: one to hide, one to vouch. Base64 needs none, and neither does a snoop.' },
          { kind: 'choose', from: 'Zofia', goal: 'What do you answer?', say: '"Relax, the password in the repo is encrypted." You try one command.', pic: { type: 'code', lines: ['$ cat config', 'password: aHVudGVyMg==', '$ echo aHVudGVyMg== | base64 -d', 'hunter2'] },
            right: 'It is only encoded. Change it today.', wrong: [['It is encrypted, but with a weak key.', 'There was no key at all. One command, and there it stood.'], ['It is hashed, so nobody gets it back.', 'You did get it back. It is on the last line.'], ['It is signed, so nobody can change it.', 'Nobody vouched for anything here.']],
            nudge: 'Which key did you have to type?', aha: 'No key, no lock. Text that ends in == is often base64, and base64 hides nothing.' },
        ],
      },
      {
        term: 'OAuth client, scope, consent, redirect', idea: 'OAuth lets one app use a part of your account at another one without your password. The app is the client. The scope says which part. You give consent where the account lives, and a redirect takes you back to the app.',
        formula: 'courier, umbrella only, your nod, the way back', use: 'It is behind buttons like "Connect your calendar". The client ID is no secret, it only says which app is asking.',
        breaks: 'Signing in works, and then one call answers 403. Often the scope for it was never asked for. Compare the scopes in the token with what the call needs.',
        steps: [
          (r) => {
            const { s, want, miss } = lay(r, [
              { art: 'umbrella', t: 'the umbrella', yes: 1, why: 'What is it all about?' }, { art: 'clock', t: 'only tonight', yes: 1, why: 'Without an end the permit is good for ever.' }, { art: 'badge', t: 'only this courier', yes: 1, why: 'Whoever finds the permit could use it. Who is it for?' },
              { art: 'coat', t: 'my coat', why: 'Then the coat goes for a walk as well.' }, { art: 'key', t: 'my house key', why: 'You wanted an umbrella. Now somebody can move in.' }, { art: 'bag', t: 'my bag', why: 'Nobody needs the bag tonight.' }]);
            return { kind: 'mark', goal: 'A courier fetches your umbrella tonight. What goes on the permit?', pic: { type: 'grid', cells: inRows(s.map((x) => ({ art: x.art, t: x.t })), 2), wide: 150, max: 84 }, want, fills: ['sage'], miss,
              nudge: 'As little as possible, and still enough for one umbrella.', aha: 'One thing, one evening, one courier. Your own key stays in your pocket.' };
          },
          { kind: 'pair', goal: 'Who and what is who and what, at the coat desk?', pairs: [['client', 'the courier, who wants your umbrella', 'That is the one who asks for something of yours.'], ['scope', '"the umbrella, nothing else"', 'That says how much, not who.'], ['consent', 'you nod when the desk asks you', 'That is your yes.'], ['redirect', 'the door the desk sends you back to', 'That is the way back, after the yes.']], extra: [['the desk that writes the permit', 'That is the authorization server, a fifth word.']],
            nudge: 'In OAuth the client is an app, not a customer.', aha: 'The client asks, you consent to a scope, a redirect brings you back. The courier never sees your key.' },
          { kind: 'trace', from: 'Marisol', goal: 'One long address. Take it apart with Marisol.', cmd: 'The [consent] screen can stay, the [redirect] has a typo, the [scope] asks for far more than photos, and the [client] is our test app.',
            pic: { type: 'tokens', lines: ['GET /authorize', '  ?⟦cl:client_id=printshop⟧', '  &⟦sc:scope=photos.read+mail.send⟧', '  &⟦re:redirect_uri=https://…/dnoe⟧', '  &⟦pc:prompt=consent⟧', '  &⟦st:state=x91⟧'] }, path: ['pc', 're', 'sc', 'cl'],
            miss: { cl: 'That says which app is asking.', sc: 'That says how much the app wants.', re: 'That is the way back.', pc: 'That makes the desk ask for your nod.', st: 'A random value that comes back, so the app knows its own question.' },
            nudge: 'Long addresses are lists. Read one line at a time.', aha: 'Four words, four lines. And a print shop that wants to send mail is up to something.' },
          { kind: 'choose', from: 'Emeka, support', goal: 'What makes the login work on staging?', say: '"It works on my laptop. On staging the login page says: redirect_uri_mismatch."', pic: { type: 'code', lines: ['sent:  https://stage.example/done', 'known: http://localhost/done'] },
            right: 'Register the staging address at the login service', wrong: [['Ask for a wider scope', 'It never got as far as what the app may do.'], ['Let users give their consent again', 'Nobody was asked yet. It stopped before that.'], ['Have the login service accept any address', 'Then a thief can have your sign-ins sent to their own door.']],
            nudge: 'Compare the two addresses.', aha: 'The desk sends people back only to doors it knows. Each new address has to be registered first.' },
        ],
      },
      {
        term: 'Secret, key pair, certificate, credential', idea: 'A secret is known to both sides. A key pair has a public half, which everyone may have, and a private half, which never leaves you. A certificate is a signed card that says whose public key this is. A credential is anything that proves who you are.',
        formula: 'public: the padlock, private: the key', use: 'HTTPS shows a certificate, SSH uses a key pair, webhooks are often signed with a shared secret. "Rotate the credentials" means: replace them.',
        breaks: '"Certificate has expired": nobody renewed the card. The padlock itself may be fine, yet no browser trusts it. Check the date first.',
        steps: [
          { kind: 'fill', goal: 'What does every friend get, and what stays in your pocket?', say: 'Ten friends want to send you boxes that only you can open.', pic: { type: 'row', items: ['', ''], under: ['TEN FRIENDS', 'YOUR POCKET'], max: 120 }, tray: [{ art: 'lock', t: 'open padlock' }, { art: 'key', t: 'key' }, { art: 'letter', t: 'code word' }], want: { 0: 'open padlock', 1: 'key' },
            miss: { 0: 'With that, each friend can open the boxes of all the others.', 1: 'What will open the boxes in the end?' }, no: 'Who has to shut a box, and who has to open it?',
            nudge: 'Anybody can snap a padlock shut. Who can open it?', aha: 'Ten people can shut your padlock. Only the key in your pocket opens it again.' },
          { kind: 'pair', goal: 'Four words for things that prove or protect.', pairs: [['secret', 'a code word that both sides know', 'Two people know the same thing. That has its own word.'], ['key pair', 'your padlock for all, its key for you', 'Two halves that belong together.'], ['certificate', 'a stamped card: this padlock is yours', 'Somebody known vouches for the padlock.'], ['credential', 'anything you show to prove who you are', 'That is the wide word. The others can be one of these.']],
            nudge: 'One of the words is an umbrella over many things.', aha: 'A secret is shared by two. A key pair has one half for all. A certificate vouches for that half.' },
          { kind: 'trace', from: 'Dagny, ops', goal: 'Which files does Dagny mean?', cmd: 'Send me your [public key], renew the [certificate], and take the [shared secret] out of this folder.',
            pic: { type: 'tokens', lines: ['$ ls keys', '⟦priv:id_ed25519⟧', '⟦pub:id_ed25519.pub⟧', '⟦crt:shop.crt⟧', '⟦sec:webhook_secret.txt⟧'] }, path: ['pub', 'crt', 'sec'], tempting: 'priv',
            miss: { priv: 'Stop. That is the private half. It never leaves your machine.', pub: 'That is the padlock, for everyone to have.', crt: 'That is the stamped card.', sec: 'Both sides know that word, and nobody else should.' },
            nudge: 'Three letters at the end of a name can save your evening.', aha: 'The .pub file is the padlock, hand it out. The one without an ending is the key.' },
          (r) => {
            const { s, want, miss } = lay(r, [
              { art: 'key', t: 'private key', yes: 1, why: 'Whoever has that is you, as far as servers can tell.' }, { art: 'letter', t: 'API secret', yes: 1, why: 'With that a stranger can speak in your name.' }, { art: 'database', t: 'database password', yes: 1, why: 'That opens the whole cellar.' },
              { art: 'lock', t: 'public key', why: 'It was made to be seen by all.' }, { art: 'card', t: 'certificate', why: 'Every visitor of the site gets that one anyway.' }, { art: 'badge', t: 'OAuth client ID', why: 'It is in every login address already. It only names the app.' }]);
            return { kind: 'mark', from: 'Night alert', goal: 'Which of these were secrets until tonight?', say: '"This folder was in a public repo for nine minutes. Bots read faster than that."', pic: { type: 'grid', cells: inRows(s.map((x) => ({ art: x.art, t: x.t })), 2), wide: 150, max: 84 }, want, fills: ['rose'], miss,
              nudge: 'With which of these can a stranger pretend to be you?', aha: 'Copies exist, so replace all three. A new private key also needs a new certificate.' };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Switchboard: how programs ring each other, who waits on the line, and how often one may call.
(() => {
  // One stroke for each call, on a line of sixteen minutes.
  const calls = (at) => ({ type: 'plot', x: [0, 16], y: [0, 2], step: 4, free: true, grid: false, curves: at.map((n) => ({ pts: [[n, 0], [n, 1.6]], fill: 'sky' })) });
  const big = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

  ODD.set({
    id: 'switchboard',
    ideas: [
      {
        term: 'REST, GraphQL, RPC, webhook', idea: 'REST gives every thing an address, and you fetch or change the thing. RPC calls a function on another machine. With GraphQL you send a slip that lists exactly the fields you want. A webhook turns it round: their server calls yours when something happens.',
        formula: 'REST nouns, RPC verbs, GraphQL slip, webhook bell', use: 'Payment and delivery services ring you with webhooks. Services inside one company often talk RPC. Public APIs are mostly REST, and screens that mix many things like GraphQL.',
        breaks: 'Your webhook runs twice for one payment. Most senders ring again when you answer late. Answer at once, work afterwards, and remember the ID of the event.',
        steps: [
          (r) => {
            const n = r.int(4, 7), faces = r.sample([2, 9, 16, 24, 33, 41, 50, 58, 66, 74, 82, 90], n);
            return { kind: 'pad', goal: `${n} guests live on floor 3. How many calls until you have every number?`, say: 'First you ask who lives on floor 3. Then, one call for each guest, you ask for the phone number.',
              pic: { type: 'row', items: faces.map((p, i) => ({ person: p, t: String(31 + i) })), max: 52 }, answer: n + 1, unit: 'calls',
              traps: [[n, 'One for each guest. And how did you find out who lives there?'], [2 * n, 'Two for each guest? The first call names them all at once.']],
              nudge: 'Count the very first call too.', aha: `${n + 1} calls for one short list. A slip saying "floor 3, all numbers" would have done it in one.` };
          },
          { kind: 'pair', goal: 'Four ways to deal with a hotel. Which is which?', pairs: [['REST', 'every thing has an address: /rooms/12', 'You name a thing there, not something to do.'], ['GraphQL', 'one window, and a slip: only the name', 'You list what you want, and get no more.'], ['RPC', 'an order to do something: cleanRoom(12)', 'That is a verb. Somebody shall do something.'], ['webhook', 'they ring you when something happens', 'There it is the others who call.']],
            nudge: 'A thing, a slip, a verb, or a bell?', aha: 'REST has things, RPC has verbs, GraphQL has a slip to fill in, and a webhook rings you.' },
          { kind: 'trace', from: 'Amara, review', goal: 'Which lines of the log does Amara mean?', cmd: 'We may cache the [REST call], the [RPC call] takes too long, and the [webhook] must be answered within five seconds.',
            pic: { type: 'tokens', lines: ['out ⟦rpc:POST /rpc/cleanRoom⟧', 'out ⟦gql:POST /graphql {room{name}}⟧', 'out ⟦rest:GET /rooms/12⟧', 'in  ⟦hook:POST /events/paid⟧'] }, path: ['rest', 'rpc', 'hook'],
            miss: { rest: 'A thing with an address, fetched. No verb in it but GET.', rpc: 'A verb in the address: do something.', gql: 'A slip with fields, sent to one window.', hook: 'This one comes in. Somebody rings you.' },
            nudge: 'Three go out, one comes in.', aha: 'Direction first: out is your question, in is their bell. Then look for a thing or a verb.' },
          { kind: 'choose', from: 'Jussi, partner shop', goal: 'What does Jussi want you to build?', say: '"Give us a webhook for paid invoices, so that we can stop asking you every minute."', right: 'For each paid invoice we send a request to their address',
            wrong: [['An address where they can fetch the paid invoices', 'That is still asking, only in a new place.'], ['A page on which they see all the paid invoices', 'Then somebody sits there and looks, every minute.'], ['A much quicker answer whenever they ask', 'They want to stop asking altogether.']],
            nudge: 'Who will be ringing whom?', aha: 'With a webhook the one who knows does the ringing. They give an address, you make the call.' },
        ],
      },
      {
        term: 'Synchronous, asynchronous, polling, streaming', idea: 'Synchronous means that the caller waits for the answer. Asynchronous means that the caller goes on and the answer comes later. Polling asks again and again whether it is ready. Streaming keeps one line open, and the answer comes in small pieces.',
        formula: 'sync waits, async goes on, polling nags, streaming flows', use: 'Long work such as a video: answer at once with "accepted" and a job number, let the work run, and send word when it is done.',
        breaks: 'A gateway cuts every request after 30 seconds, and the report needs 40. A longer limit only moves the wall. Hand the work over and answer at once.',
        steps: [
          { kind: 'mark', goal: 'You wait for an answer from the cobbler. When are your hands free?', pic: { type: 'grid', cells: [[{ art: 'phone', t: 'hold the line' }, { art: 'bell', t: 'let them ring back' }], [{ art: 'door', t: 'stand at the door' }, { art: 'letter', t: 'leave a note, go home' }]], wide: 160, max: 92 }, want: [1, 3], fills: ['sage'],
            miss: { 0: 'You hold the phone, and the phone holds you.', 1: 'They call when it is done. Until then you are free.', 2: 'You stand there, and that is all you do.', 3: 'The answer comes to you. Nobody has to stand there.' },
            nudge: 'Could you cook dinner meanwhile?', aha: 'Same question, same answer. The difference is what you do until it comes.' },
          { kind: 'pair', goal: 'Which word for which way of waiting?', pairs: [['synchronous', 'you hold the line until you have it', 'Nothing else gets done until the answer is there.'], ['asynchronous', 'you hang up, the answer comes later', 'You ask, go on, and hear of it later.'], ['polling', '"Is it ready?", every five minutes', 'You ask again and again, mostly for nothing.'], ['streaming', 'the line stays open, news drop by drop', 'One line, many small answers.']],
            nudge: 'One of these is a child on the back seat of a car.', aha: 'Synchronous holds the line. Asynchronous hangs up. Polling nags. Streaming is a running tap.' },
          { kind: 'trace', from: 'Yusuf, review', goal: 'Three changes in one breath. Where are they?', cmd: 'Turn the [synchronous export] into a job, end the [polling], and [stream] the log instead of loading all of it at once.',
            pic: { type: 'tokens', lines: ['// nothing else runs for 40 s', 'const file = ⟦sync:exportNow(id)⟧', '', '⟦poll:every(2000, askForNews)⟧', '', 'const log = ⟦log:loadWholeLog(id)⟧', '⟦show:show(file, log)⟧'] }, path: ['sync', 'poll', 'log'],
            miss: { sync: 'That one holds the line for 40 seconds.', poll: 'That one asks every two seconds, news or not.', log: 'That one waits for the last line before it shows the first.', show: 'That only puts things on the screen.' },
            nudge: 'Which line blocks, which one nags, which one wants everything at once?', aha: 'Do not hold the line, do not nag, let it flow. Three habits, three words.' },
          (r) => {
            const p = r.pick([3000, 6000, 12000, 18000, 24000]), s = r.pick([5, 10, 20, 30]), ans = p / s;
            return { kind: 'pad', from: 'Hana, on call', goal: 'How many requests is that every second?', say: `"${big(p)} phones have the chat open. Each one asks every ${s} seconds whether there is news. Mostly there is none."`,
              pic: { type: 'row', items: [{ art: 'phone', t: big(p) }, { art: 'server', t: '? a second' }], chain: true, max: 110 }, answer: ans, unit: 'a second',
              traps: [[p, `That is one round of questions, and a round takes ${s} seconds.`], [p * s, 'Asking less often makes it fewer, not more.'], [p * 60 / s, 'That is for a whole minute.']],
              nudge: 'All phones ask once in that time. Spread them out.', aha: `${big(ans)} questions a second, nearly all answered with "no news". That is the price of polling.` };
          },
        ],
      },
      {
        term: 'Timeout, retry, backoff, idempotency key', idea: 'A timeout is how long you wait for one answer. A retry sends the request again. With backoff the pauses between the tries grow, so that a tired server can recover. An idempotency key marks all tries of one order, so that the server does it once.',
        formula: 'hang up, ring again, wait longer, name the order', use: 'Every call over a network needs a timeout. Retry what may pass by itself, such as a 503. Do not retry a 400: the same mistake stays a mistake.',
        breaks: 'A server comes back and falls over again at once, because all clients retried in the same second. Let the pauses grow, and add a little chance to them.',
        steps: [
          { kind: 'choose', goal: 'The bakery is always engaged. Which caller does it best?', say: 'Each stroke is one call, over sixteen minutes. The baker answers the phone alone.', right: { pic: calls([0, 1, 3, 7, 15]), t: 'longer pauses' },
            wrong: [[{ pic: calls([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), t: 'every minute' }, 'Sixteen calls. The line is engaged because of people like that.'], [{ pic: calls([0]), t: 'only once' }, 'Polite, and no bread for the weekend.']],
            nudge: 'Who gets bread, and still lets the baker bake?', aha: 'Try again soon, then later, then much later. Five calls instead of sixteen, and time to breathe.' },
          { kind: 'pair', goal: 'You order a cake by phone, and the line is bad.', pairs: [['timeout', 'after ten rings you hang up', 'That is how long you let it ring.'], ['retry', 'you ring the same number again', 'That is the next try.'], ['backoff', 'each pause is longer than the last', 'That is about the time between two calls.'], ['idempotency key', '"This is still about cake order 17"', 'That tells the baker it is the same cake as before.']],
            nudge: 'Which one saves you from getting two cakes?', aha: 'Hang up, ring again, wait longer, and always say which cake. Otherwise you get two.' },
          { kind: 'trace', from: 'Leila, review', goal: 'Tap what Leila complains about, piece by piece.', cmd: 'Three [tries] are fine. But the [backoff] never grows, and the [idempotency key] is a new one each time, so people pay twice.',
            pic: { type: 'tokens', lines: ['const tries = ⟦re:3⟧', 'for (let i = 0; i < tries; i++) {', '  const key = ⟦key:randomId()⟧', '  const ok = await pay(cart, key,', '    { timeout: ⟦to:5000⟧ })', '  if (ok) return ok', '  await sleep(⟦bo:1000⟧)', '}'] }, path: ['re', 'bo', 'key'],
            miss: { re: 'That is how often it may try.', to: 'That is how long one try may take, not the pause after it.', bo: 'That is the pause between two tries.', key: 'That should say: it is still the same order.' },
            nudge: 'Two numbers are times. One is spent waiting, one is spent resting.', aha: 'Make the key before the loop. Then all three tries are one and the same order.' },
          (r) => {
            const T = r.pick([5, 8, 10, 20]), n = r.int(3, 4), rest = 2 ** (n - 1) - 1, ans = n * T + rest;
            return { kind: 'pad', goal: 'The server is dead. After how many seconds does the app give up?', say: 'No answer ever comes, so each try runs its full time.', pic: { type: 'code', lines: [`timeout: ${T} s for each try`, `tries: ${n}`, 'pause: 1 s, then always double'] }, answer: ans, unit: 's',
              traps: [[n * T, 'That is the waiting for answers. The app also rests between the tries.'], [T, 'That is the first try only.'], [n * T + 2 ** n - 1, 'After the last try there is no pause. Then it is over.']],
              nudge: 'Try, pause, try, pause, try. What comes after the last one?', aha: `${n} tries of ${T} s, and pauses of ${n === 3 ? '1 and 2' : '1, 2 and 4'} s: ${ans} seconds of spinner. Would you wait?` };
          },
        ],
      },
      {
        term: 'Contract, schema, version, deprecated', idea: 'The contract is everything both sides rely on: addresses, fields, errors, meaning. The schema is the part a machine can check: which fields, which types. A version lets an old and a new contract live side by side. Deprecated means: it still works, stop using it, it will go.',
        formula: 'deprecated: works today, gone one day', use: 'Old versions of an app stay on phones for years. They still speak the old contract, so the server has to go on answering them.',
        breaks: 'The app crashes although nobody released a new one. Then the server changed. Compare a reply from last week with one from today, field by field.',
        steps: [
          { kind: 'choose', from: 'Telephone exchange', goal: 'What is kindest to people with an old phone book?', say: '"From Monday on, the doctor has number 40 instead of 12."', right: 'Until June both ring, and 12 adds: please use 40',
            wrong: [['Switch number 12 off on Monday', 'Everybody with an old book hears nothing at all.'], ['Give number 12 to the fishmonger', 'They ring for a doctor and are offered a cod.'], ['Keep both for ever and tell nobody', 'Nobody ever changes, and you pay for two lines until you retire.']],
            nudge: 'What does somebody with last year\'s book hear?', aha: 'The old one still works, says where the new one is, and has an end date.' },
          { kind: 'pair', goal: 'Now the same phone book, in the words of an API.', pairs: [['contract', 'what both sides can rely on', 'That is the promise as a whole.'], ['schema', 'the form: name is text, age is a number', 'That is about the shape of the data.'], ['version', '"2nd edition", printed on the cover', 'That tells the old book from the new one.'], ['deprecated', 'still rings, but please use the new one', 'It works. It only asks you to move.']], extra: [['the line is dead', 'That is removed. A deprecated line still rings.']],
            nudge: 'One of these words is often taken for "gone".', aha: 'Deprecated is not dead. It still works, and it tells you to move before it goes.' },
          { kind: 'trace', from: 'Kofi, partner app', goal: 'Four wishes from Kofi. Tap each one.', cmd: 'Leave the [type of id] alone, drop the [deprecated] field only in a new [version], and remember that [one field] can be missing.',
            pic: { type: 'tokens', lines: ['get("⟦ver:/v2⟧/guests")', '', 'type Guest = {', '  id: ⟦id:number⟧', '  name: ⟦name:string⟧', '  ⟦opt:phone?: string⟧', '  // ⟦dep:@deprecated: use phone⟧', '  fax: string', '}'] }, path: ['id', 'dep', 'ver', 'opt'],
            miss: { ver: 'That is the edition of the phone book.', id: 'That is what an id looks like: a number.', name: 'A plain field that is always there. Nobody mentioned it.', opt: 'The question mark says: maybe, maybe not.', dep: 'A note for the field below it: works, but going.' },
            nudge: 'One small sign means "maybe". One note means "not for long".', aha: 'The question mark means it may be missing. The note means that one day it will be.' },
          (r) => {
            const s = r.shuffle([
              { t: 'call the field full_name, not name', yes: 1, why: 'Every client that reads name finds nothing there.' }, { t: 'send the id as text, not as a number', yes: 1, why: 'Whoever counts on a number gets something else.' }, { t: 'refuse bookings without a phone', yes: 1, why: 'Old apps do not send a phone. Now they all get errors.' },
              { t: 'add a field country to the reply', why: 'Old apps do not know it, so they ignore it.' }, { t: 'answer in half the time', why: 'Nobody has ever complained about that.' }, { t: 'mark the field fax as deprecated', why: 'A note changes nothing yet. The field still comes.' }]);
            const want = [], miss = {};
            s.forEach((x, i) => { if (x.yes) want.push(i); miss[i] = x.why; });
            return { kind: 'mark', from: 'Noor, API team', goal: 'Which changes have to wait for a new version?', say: '"Break the contract only in a new version. Our clients ignore fields they do not know."', pic: { type: 'table', cols: ['Planned change'], rows: s.map((x) => [x.t]) }, want, fills: ['rose'], miss,
              nudge: 'Think of an app from last year that nobody updates.', aha: 'Adding and announcing is safe. Renaming, retyping and demanding more breaks old apps.' };
          },
        ],
      },
      {
        term: 'Rate limit, quota, throttle, debounce', idea: 'A rate limit allows so many calls in a short time. A quota allows so many in total, say in a month. To throttle is to let one through every so often. To debounce is to wait until it has been quiet for a moment, then act once.',
        formula: 'debounce: a lift door, throttle: a dripping tap', use: 'A search box asks once the typing stops: debounce. A burst of taps should not become a burst of calls. The code 429 means that you hit a limit.',
        breaks: 'All is well until the 27th of the month, then every call fails. That is no bug in the code: the quota is used up. Look at the counter.',
        steps: [
          (r) => {
            const w = r.pick([5, 6]), at = [r.int(1, 3)];
            for (let i = 0; i < 3; i++) at.push(at[i] + r.int(3, w - 1));
            const last = at[3], ans = last + w;
            return { kind: 'pad', goal: 'Each dot is somebody stepping in. At which second does the lift leave?', say: `The lift leaves ${w} seconds after somebody has stepped in. Each newcomer starts the wait again.`,
              pic: { type: 'numline', min: 0, max: 25, step: 1, every: 5, dots: at.map((n) => ({ n, t: String(n) })) }, answer: ans, unit: 's',
              traps: [[at[0] + w, 'Somebody stepped in before that, and the wait began again.'], [last, 'That is when the last one steps in. The doors still wait.']],
              nudge: 'Who is the last one to start the wait?', aha: `Each newcomer resets the wait. The last one came at ${last}, so it leaves at ${ans}. Once, with all four.` };
          },
          { kind: 'pair', goal: 'Too many calls. Which word for which brake?', pairs: [['rate limit', 'at most ten calls in any minute', 'That counts within a short time, again and again.'], ['quota', '1,000 calls this month, then none', 'That is a stock that runs out.'], ['throttle', 'you press all the time, one a second counts', 'Some still get through, at a steady pace.'], ['debounce', 'wait for silence, then act once', 'That waits like the doors of the lift.']],
            nudge: 'Which one waits until nobody presses any more?', aha: 'Rate limit: per minute. Quota: per month. Throttle: a steady drip. Debounce: the lift door.' },
          { kind: 'trace', from: 'Mirek, standup', goal: 'Mirek is quick. Catch all four.', cmd: 'Make the [debounce] longer, leave the [throttle] alone. The [rate limit] never hurt us, but the [quota] is gone by the 20th.',
            pic: { type: 'tokens', lines: ['onType = ⟦de:debounce(find, 300)⟧', 'onScroll = ⟦th:throttle(track, 500)⟧', '⟦call:api.get("/rooms")⟧', '', '// from the docs of the API', '⟦qu:20,000 requests per month⟧', '⟦rl:60 requests per minute⟧'] }, path: ['de', 'th', 'rl', 'qu'],
            miss: { de: 'That waits 300 ms for silence.', th: 'That lets one through every 500 ms.', call: 'One plain call, without any brake.', rl: 'That is about each single minute.', qu: 'That is a stock for the whole month.' },
            nudge: 'Two brakes are ours. Two limits are theirs.', aha: 'Two brakes in our code, two limits in their docs. All four are about too many calls.' },
          { kind: 'choose', from: 'Ottilie', goal: 'What do customers see on the map while the van drives?', say: '"The van reports its place twice a second as it drives. To save calls I put a debounce of 2 seconds in front."', right: 'Nothing new until the van stands still',
            wrong: [['A point that jumps every two seconds', 'That would be a throttle: one gets through every so often.'], ['Every place, but two seconds late', 'A debounce does not delay them all. It drops all but the last.'], ['The same as before, with fewer calls', 'Fewer calls is true. While it drives there are none.']],
            nudge: 'How long is it ever quiet while the van drives?', aha: 'A debounce waits for silence, and a driving van is never silent. Here a throttle fits.' },
        ],
      },
    ],
  });
})();
})();
