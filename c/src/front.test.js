// 「[Fable 5.2] node --test src/front.test.js」

import assert from "node:assert/strict";
import { test } from "node:test";
import { HANDS_ON, NOT_HELD_FOR, NotHeld, Told, askedOfC, cAnswered, events, handedOn, handedOnByC, kindOf, merged, onTheRow, ownFailure, remembersNotHeld, rowAsJson } from "./front.js";

const LAYE = "laye.ground.institute";
const at = (href) => new URL(href);

test("at laye's name, everything is handed on as it came, who administers it too", () => {
  for (const path of ["/", "/laye/administrator/sbvh", "/laye/me", "/laye/passkey/signin/begin", "/auth/token", "/laye/invitations", "/health", "/peer"]) {
    assert.equal(handedOn(at(`https://laye.ground.institute${path}`), LAYE), true, path);
  }
});

test("at its own name, C is the peer it always was", () => {
  for (const path of ["/", "/health", "/peer", "/laye/administrator/sbvh", "/laye/me"]) {
    assert.equal(handedOn(at(`https://c.sbvh.nl${path}`), LAYE), false, path);
  }
});

// "so comms stay online, even when working on a QNTX heavily"
test("what is said to a name is asked of C first, and nothing else is", () => {
  const laye = (path) => at(`https://laye.ground.institute${path}`);
  assert.equal(askedOfC(laye("/a2a/Slate/message:send"), "POST"), true);
  assert.equal(askedOfC(laye("/a2a/Ada%20Lovelace/tasks/01a1"), "GET"), true);
  assert.equal(askedOfC(laye("/am/statusline/n-1"), "GET"), true);
  assert.equal(askedOfC(laye("/auth/admit"), "POST"), true);
  assert.equal(askedOfC(laye("/i/name"), "POST"), true);
  assert.equal(askedOfC(laye("/i/name"), "GET"), false);
  assert.equal(askedOfC(laye("/laye/kept/import"), "POST"), true);
  assert.equal(askedOfC(laye("/laye/kept/export"), "POST"), true);
  for (const [path, method] of [
    ["/a2a/Slate/message:send", "GET"],
    ["/a2a/message:send", "POST"],
    ["/a2a/.well-known/agent-card.json", "GET"],
    ["/a2a/Slate/tasks/", "GET"],
    ["/am/statusline", "GET"],
    ["/laye/me", "GET"],
    ["/auth/token", "POST"],
  ]) {
    assert.equal(askedOfC(laye(path), method), false, `${method} ${path}`);
  }
});

test("what waits on a person, and their press on it, is asked of C first", () => {
  const laye = (path) => at(`https://laye.ground.institute${path}`);
  assert.equal(askedOfC(laye("/laye/collected"), "GET"), true);
  for (const path of ["/laye/collected/act", "/laye/collected/release", "/api/laye/collected/hold", "/laye/collected/edit"]) {
    assert.equal(askedOfC(laye(path), "POST"), true, path);
  }
  for (const [path, method] of [["/laye/collected/watch", "GET"], ["/laye/collected/said", "POST"], ["/laye/collected/burn", "POST"]]) {
    assert.equal(askedOfC(laye(path), method), false, `${method} ${path}`);
  }
});

test("what waits is shown whole: C's and the laye behind C's", () => {
  assert.deepEqual(merged({ collected: [{ did: "a" }] }, { collected: [{ did: "b" }] }), { collected: [{ did: "a" }, { did: "b" }] });
  assert.deepEqual(merged({ collected: [] }, { error: "down" }), { collected: [] });
});

// 「[Opus 5.5] An event stream is read as mycelia reads it: each whole event's data, null」
// 「[Opus 5.5] for one that carries none, and what is not whole yet kept for the next piece.」
test("what the laye behind C says on its watch is read event by event", () => {
  const first = events('data: {"collected":[]}\n\n: still here\n\ndata: {"coll');
  assert.deepEqual(first.events, ['{"collected":[]}', null]);
  assert.equal(first.rest, 'data: {"coll');
  const second = events(first.rest + 'ected":[{"did":"a"}]}\n\n');
  assert.deepEqual(second.events, ['{"collected":[{"did":"a"}]}']);
  assert.equal(second.rest, "");
});

// 「[Opus 5.5] News reaches a session off the row: the laye behind C's row, C's items after.」
test("what C left on the row stands after the row's own", () => {
  const behind = { items: [{ name: "QNTX" }], deploys: [{ plugin: "p" }] };
  assert.deepEqual(onTheRow(behind, { items: [{ id: "n-1" }] }), {
    items: [{ name: "QNTX" }, { id: "n-1" }],
    deploys: [{ plugin: "p" }],
  });
  assert.deepEqual(onTheRow(null, { items: [{ id: "n-1" }] }), { items: [{ id: "n-1" }], deploys: [] });
  const at = (href) => new URL(href);
  assert.equal(rowAsJson(at("https://laye.ground.institute/am/statusline?format=json"), "GET"), true);
  assert.equal(rowAsJson(at("https://laye.ground.institute/am/statusline?format=tmux"), "GET"), false);
  assert.equal(rowAsJson(at("https://laye.ground.institute/am/statusline/n-1"), "GET"), false);
});

test("a C that is told no name for laye hands nothing on", () => {
  assert.equal(handedOn(at("https://laye.ground.institute/laye/me"), undefined), false);
  assert.equal(handedOn(at("https://laye.ground.institute/laye/me"), ""), false);
});

// "how are we treating error's ? is any of it in line with the recent sacred-error work ?"
test("what C answers from 500 is C's own, to report; under it, the asker's", async () => {
  const error = JSON.stringify({ id: "c-1", severity: "error", context: { surface: "c" }, title: "C could not read or write what it keeps", why: "Exceeded allowed rows written in Durable Objects free tier.", at: "" });
  const refused = new Response(error, { status: 503 });
  assert.equal(await ownFailure(refused), error);
  assert.equal(await refused.text(), error, "the asker is still answered the Error whole");
  assert.equal(await ownFailure(new Response("{}", { status: 401 })), null);
  assert.equal(await ownFailure(new Response("{}", { status: 200 })), null);
});

// "you would think C being down, should bring the entire A2A down, how do you plan on making us more resilient still?"
test("C down is no answer: what C failed at, the laye behind C is asked", () => {
  assert.equal(cAnswered(new Response("{}", { status: 200 })), true);
  assert.equal(cAnswered(new Response("{}", { status: 401 })), true, "how C was asked is C's to answer");
  assert.equal(cAnswered(new Response("{}", { status: 503 })), false);
  assert.equal(cAnswered(new Response("{}", { status: 500 })), false);
  assert.equal(cAnswered(new Response("", { status: 404, headers: { [HANDS_ON]: "1" } })), false);
});

// "a bad sender should not be able to echaust the free tier,"
// "C being up matters"
// "like, duh, those will occur, many many many times over, and C should not care about bad senders, "
// "period."
// "nto the clients responsibility to play nice"
test("what C handed on says so, whole, so the laye behind C does not ask C again", async () => {
  const asked = new Request("https://laye.ground.institute/am/statusline/n-1", {
    method: "POST",
    headers: { Authorization: "Signed x" },
    body: "said",
  });
  const on = handedOnByC(asked);
  assert.equal(on.headers.get(HANDS_ON), "1");
  assert.equal(on.headers.get("Authorization"), "Signed x");
  assert.equal(on.url, asked.url);
  assert.equal(await on.text(), "said");
});

// "a bad sender should not be able to echaust the free tier,"
// "C being up matters"
test("a GET C holds nothing of is not asked of C again for a while, and then is", () => {
  let now = 0;
  const notHeld = new NotHeld(() => now);
  const href = "https://laye.ground.institute/am/statusline/n-1";
  assert.equal(notHeld.has(href), false);
  notHeld.add(href);
  now = NOT_HELD_FOR - 1;
  assert.equal(notHeld.has(href), true);
  assert.equal(notHeld.has("https://laye.ground.institute/am/statusline/n-2"), false);
  now = NOT_HELD_FOR;
  assert.equal(notHeld.has(href), false, "C is asked again once the while is over");
  const laye = (path) => at(`https://laye.ground.institute${path}`);
  assert.equal(remembersNotHeld(laye("/am/statusline/n-1"), "GET"), true);
  assert.equal(remembersNotHeld(laye("/a2a/Slate/tasks/01a1"), "GET"), true);
  assert.equal(remembersNotHeld(laye("/a2a/Slate/message:send"), "POST"), false, "what is said is always C's to take");
  assert.equal(remembersNotHeld(laye("/laye/collected"), "GET"), false, "what waits is shown whole");
});

// "i dont want to hear about banale normal operational things after 3x times"
// "per day"
test("each kind of thing is told 3 times a day, then not", () => {
  let now = Date.parse("2026-12-08T23:59:00Z");
  const told = new Told(() => now);
  const a = kindOf(at("https://laye.ground.institute/am/statusline/l2c5ce3bc4bd492"), "GET", 200);
  const b = kindOf(at("https://laye.ground.institute/am/statusline/l6eb2f8015ced00"), "GET", 200);
  assert.equal(a, "GET laye.ground.institute/am/statusline/:id 200");
  assert.equal(a, b, "another id is the same kind");
  assert.deepEqual([told.first(a), told.first(b), told.first(a), told.first(b)], [true, true, true, false]);
  now = Date.parse("2026-12-09T00:00:00Z");
  assert.equal(told.first(a), true, "a new day is told again");
  assert.equal(told.first(kindOf(at("https://c.sbvh.nl/am/statusline/n-1"), "GET", 404)), true, "another name or status is another kind");
  assert.equal(kindOf(at("https://laye.ground.institute/a2a/Vision/tasks/bdbe"), "GET", 404), "GET laye.ground.institute/a2a/:name/tasks/:id 404");
  assert.equal(kindOf(at("https://laye.ground.institute/a2a/Vision/message:send"), "POST", 200), "POST laye.ground.institute/a2a/:name/message:send 200");
});
