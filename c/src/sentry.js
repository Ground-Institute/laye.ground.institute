// "use standard normal software and packages so we have to most default boring sentry setup"

// "i prefer the shape of OTEL."

// 「[Opus 5.5] C's Worker and Durable Object, wrapped by @sentry/cloudflare as its
// docs show: withSentry on a plain handler, instrumentDurableObjectWithSentry on a
// plain DurableObject class. worker-build exports its classes and their instances
// as Proxies, which Sentry's wrappers cannot set their context on, so the Rust
// Peer is held inside a plain class rather than wrapped itself.」

import * as Sentry from "@sentry/cloudflare";
import { DurableObject } from "cloudflare:workers";
import { Peer as RustPeer } from "../build/index.js";
import { HANDS_ON, askedOfC, handedOn, merged } from "./front.js";

const options = (env) => ({
  dsn: env.SENTRY_DSN,
  environment: "c-stack",
  tracesSampleRate: 1.0,
  enableLogs: true,
  sendDefaultPii: false,
});

class HeldPeer extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.peer = new RustPeer(ctx, env);
  }

  fetch(request) {
    return this.peer.fetch(request);
  }
}

export const Peer = Sentry.instrumentDurableObjectWithSentry(options, HeldPeer);

export default Sentry.withSentry(options, {
  async fetch(request, env) {
    const url = new URL(request.url);
    // "ok, so i want C to be the one"
    // 「[Fable 5.2] At laye's own name C stands in front: what it does not answer itself」
    // 「[Fable 5.2] goes on, as it came, to the laye that name's record points at.」
    const peer = env.PEER.get(env.PEER.idFromName("c"));
    if (handedOn(url, env.LAYE)) {
      // "so comms stay online, even when working on a QNTX heavily"
      // 「[Opus 5.5] What is said to a name is C's to answer first; what C does not」
      // 「[Opus 5.5] hold goes on as it came, its body read once by C and once there.」
      if (askedOfC(url, request.method)) {
        const asIt = request.clone();
        const answered = await peer.fetch(request);
        // 「[Opus 5.5] What waits on a person is shown whole: C's and the laye behind C's.」
        if (request.method === "GET" && url.pathname === "/laye/collected") {
          const behind = await fetch(asIt);
          // 「[Opus 5.5] C not answering is no reason to show the person less than they saw before.」
          if (!answered.ok) return behind;
          if (!behind.ok) return answered;
          return Response.json(merged(await answered.json(), await behind.json()));
        }
        if (!answered.headers.has(HANDS_ON)) return answered;
        return fetch(asIt);
      }
      return fetch(request);
    }
    if (url.pathname === "/health") {
      const said = await (await peer.fetch("https://c/peer")).json();
      return Response.json({ c: "up", peer: said });
    }
    return peer.fetch(request);
  },
});
