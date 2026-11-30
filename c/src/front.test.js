// 「[Fable 5.2] node --test src/front.test.js」

import assert from "node:assert/strict";
import { test } from "node:test";
import { askedOfC, handedOn } from "./front.js";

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

test("a C that is told no name for laye hands nothing on", () => {
  assert.equal(handedOn(at("https://laye.ground.institute/laye/me"), undefined), false);
  assert.equal(handedOn(at("https://laye.ground.institute/laye/me"), ""), false);
});
