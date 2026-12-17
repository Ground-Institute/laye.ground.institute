// "use standard normal software and packages so we have to most default boring sentry setup"

// "i prefer the shape of OTEL."

// 「[Opus 5.5] C's Worker and Durable Object, wrapped by @sentry/cloudflare as its
// docs show: withSentry on a plain handler, instrumentDurableObjectWithSentry on a
// plain DurableObject class. worker-build exports its classes and their instances
// as Proxies, which Sentry's wrappers cannot set their context on, so the Rust
// Peer is held inside a plain class rather than wrapped itself.」

import { from } from "sacred-error";
import { durableObject, shown, worker } from "sacred-error/cloudflare";
import { DurableObject } from "cloudflare:workers";
// "but these are' layes' what  if laye adds another one"
// 「[Opus 5.5] What at laye's name is C's, as laye names it once (laye-said at_c, src/lib.rs AtC).」
import { AtC, Peer as RustPeer } from "../build/index.js";
import { getActiveSpan } from "@sentry/cloudflare";
import { HANDS_ON, KEPT_WHY, WATCH, own, Kept, NotHeld, keeps, whoAsks, cAnswered, events, handedOn, handedOnByC, merged, onTheRow, ownFailure, remembersNotHeld, rowAsJson } from "./front.js";

// "no, im saying, it sits next to it, as a 2nd dsn, and we still send to sentry if we cant send to the node"
const reporting = (env) => ({ node: sentAs(env.NODE, "c"), dsn: env.SENTRY_DSN, environment: "c-stack", traces: 1.0, logs: true });

// 「[Opus 5.5] A DSN names who sends as its key: ix/sentry keeps C's errors under c.」
function sentAs(dsn, key) {
  if (!dsn) return dsn;
  const at = new URL(dsn);
  at.username = key;
  return at.href;
}

// 「[Opus 5.5] C, as the layer that receives what its peer answered (src/said.rs C).」
const C = from("c");

class HeldPeer extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.peer = new RustPeer(ctx, env);
  }

  // "Errors are sacred. Never collapsed, dropped, swallowed or suppressed."
  // 「[Opus 5.5] What is C's own failure is reported, whole, as the asker is answered it.」
  async fetch(request) {
    const answered = await this.peer.fetch(request);
    const own = await ownFailure(answered);
    if (own !== null) shown(C.receive("C's peer", own));
    return answered;
  }

  // 「[Opus 5.5] A watch of what waits on a person is a WebSocket C keeps while it sleeps」
  // 「[Opus 5.5] (src/lib.rs watching): it only hands to the person, and hears nothing.」
  webSocketMessage() {}

  webSocketClose(ws, code, reason) {
    try {
      ws.close(code, reason);
    } catch {
      // 「[Opus 5.5] Closed already.」
    }
  }

  webSocketError() {}
}

// 「[Opus 5.5] How often a watch says it is still there with nothing new: mycelia takes a」
// 「[Opus 5.5] watch silent for 90 s as gone (pushed.d SILENT_SECONDS), laye says so every 25.」
const STILL_THERE = 25_000;

// "so comms stay online, even when working on a QNTX heavily"
// 「[Opus 5.5] A person's watch at laye's name, as an event stream, as mycelia holds it:」
// 「[Opus 5.5] each event what waits on them whole, C's and the laye behind C's, merged.」
async function watched(request, peer) {
  const authorization = request.headers.get("Authorization") || "";
  const toC = await peer.fetch("https://c" + WATCH, {
    headers: { Upgrade: "websocket", Authorization: authorization },
  });
  const behind = await fetch(request);
  const ws = toC.webSocket;
  if (!ws) return behind;
  ws.accept();

  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();
  let atC = { collected: [] };
  let fromBehind = { collected: [] };
  let open = true;
  const write = (text) => {
    if (!open) return;
    writer.write(encoder.encode(text)).catch(() => {
      open = false;
    });
  };
  const say = () => write(`data: ${JSON.stringify(merged(atC, fromBehind))}\n\n`);
  const still = setInterval(() => write(": still here\n\n"), STILL_THERE);
  const end = () => {
    if (!open) return;
    open = false;
    clearInterval(still);
    writer.close().catch(() => {});
    try {
      ws.close(1000, "the watch ended");
    } catch {
      // 「[Opus 5.5] Closed already.」
    }
  };

  ws.addEventListener("message", (e) => {
    try {
      atC = JSON.parse(e.data);
      say();
    } catch {
      // 「[Opus 5.5] What C handed is not what waits: kept as it was.」
    }
  });
  ws.addEventListener("close", end);

  if (behind.ok && behind.body) {
    (async () => {
      const reader = behind.body.getReader();
      const decoder = new TextDecoder();
      let said = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        said += decoder.decode(value, { stream: true });
        const read = events(said);
        said = read.rest;
        for (const data of read.events) {
          if (data === null) continue;
          try {
            fromBehind = JSON.parse(data);
            say();
          } catch {
            // 「[Opus 5.5] What the laye behind C said is not what waits: kept as it was.」
          }
        }
      }
      // 「[Opus 5.5] The laye behind C ended its watch, as it does after its hour: this one」
      // 「[Opus 5.5] ends too, and mycelia opens both again.」
      end();
    })().catch(end);
  }

  return new Response(readable, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}

export const Peer = durableObject(reporting, HeldPeer);

// 「[Opus 5.5] What C answered it holds nothing of, for this isolate (src/front.js NotHeld).」
const notHeld = new NotHeld();

// 「[Opus 5.5] What C answered the same ask, for this isolate (src/front.js Kept).」
const kept = new Kept(Date.now, typeof caches === "undefined" ? null : caches.default, (why) => shown(C.receive("C's kept answers", String(why))));

// 「[Opus 5.5] Who signed an ask, by the origins C's Durable Object takes signatures for.」
const signerOf = (env) => (authorization) => AtC.signer(authorization, env.LAYE, env.SIGNED_AT_TOO || "") ?? null;

export default worker(reporting, {
  async fetch(request, env) {
    // "stop writing loglines for banale things"
    // 「[Opus 5.5] No line from here: what C fails at reaches the node, and Sentry, whole.」
    return answer(request, env);
  },
});

// "nothing you create is a black box"
// 「[Fable 5.2] Where what was said is kept, and why C kept it, on the trace of the send.」
function keptAt(where, why) {
  const span = getActiveSpan();
  if (!span) return;
  span.setAttribute("said.kept_at", where);
  if (why) span.setAttribute("said.kept_why", why);
}

async function answer(request, env) {
  const url = new URL(request.url);
  // "ok, so i want C to be the one"
  // 「[Fable 5.2] At laye's own name C stands in front: what it does not answer itself」
  // 「[Fable 5.2] goes on, as it came, to the laye that name's record points at.」
  const peer = env.PEER.get(env.PEER.idFromName("c"));
  if (handedOn(url, env.LAYE)) {
    if (request.method === "GET" && url.pathname === WATCH) return watched(request, peer);
    // 「[Opus 5.5] The row a session reads its news off: the laye behind C's, with C's.」
    if (rowAsJson(url, request.method)) {
      const key = Kept.key(request, whoAsks(request.headers.get("Authorization"), signerOf(env)));
      const given = await kept.get(key);
      if (given) return given;
      const asIt = request.clone();
      const atC = await peer.fetch(request);
      const behind = await fetch(asIt);
      if (!atC.ok || atC.headers.has(HANDS_ON)) return behind;
      const fromBehind = behind.ok ? await behind.json().catch(() => null) : null;
      return kept.keep(key, Response.json(onTheRow(fromBehind, await atC.json())));
    }
    // "so comms stay online, even when working on a QNTX heavily"
    // 「[Opus 5.5] What is said to a name is C's to answer first; what C does not」
    // 「[Opus 5.5] hold goes on as it came, its body read once by C and once there.」
    if (AtC.at_c(request.method, url.pathname)) {
      const asIt = request.clone();
      const once = remembersNotHeld(url, request.method);
      if (once && notHeld.has(url.href)) return fetch(handedOnByC(asIt));
      const key = Kept.key(request, whoAsks(request.headers.get("Authorization"), signerOf(env)));
      const given = keeps(url, request.method) ? await kept.get(key) : null;
      if (given) return given;
      const answered = await peer.fetch(request);
      // 「[Opus 5.5] What waits on a person is shown whole: C's and the laye behind C's.」
      if (request.method === "GET" && url.pathname === "/laye/collected") {
        const behind = await fetch(asIt);
        // 「[Opus 5.5] C not answering is no reason to show the person less than they saw before.」
        if (!answered.ok) return behind;
        if (!behind.ok) return answered;
        return Response.json(merged(await answered.json(), await behind.json()));
      }
      if (cAnswered(answered)) return keeps(url, request.method) ? kept.keep(key, answered) : answered;
      if (answered.headers.get(HANDS_ON) === "own") return own(asIt, (on) => fetch(on), (again) => peer.fetch(again), keptAt);
      if (answered.headers.has(KEPT_WHY)) keptAt("C", answered.headers.get(KEPT_WHY));
      if (once && answered.headers.has(HANDS_ON)) notHeld.add(url.href);
      return fetch(handedOnByC(asIt));
    }
    return fetch(request);
  }
  if (url.pathname === "/health") {
    const said = await (await peer.fetch("https://c/peer")).json();
    return Response.json({ c: "up", peer: said });
  }
  // "c should not care about a bad sender"
  // 「[Opus 5.5] At C's own name too, the same ask is one ask of C's Durable Object.」
  if (!keeps(url, request.method) || !AtC.at_c(request.method, url.pathname)) return peer.fetch(request);
  const key = Kept.key(request, whoAsks(request.headers.get("Authorization"), signerOf(env)));
  const given = await kept.get(key);
  if (given) return given;
  const answered = await peer.fetch(request);
  return answered.status < 500 ? kept.keep(key, answered) : answered;
}
