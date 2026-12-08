// "laye owns identity, laye owns login, laye owns A2A"
// "laye needs to keep being there when qntx is down"
// "ok, so i want C to be the one"
// "can't we have it work in a way that we dont need to build the same parser twice?"

// 「[Fable 5.2] Every request at laye's own name is handed on, as it came, to the laye」
// 「[Fable 5.2] behind C. Who administers laye is laye's to say, from what ground says」
// 「[Fable 5.2] of it (Ground-Institute/laye, governed_by): C reads no pbt.」

// 「[Fable 5.2] Whether a request is handed on: it came for laye's name. At any other」
// 「[Fable 5.2] name C is the peer it always was.」
export function handedOn(url, laye) {
  return !!laye && url.hostname === laye;
}

// "ok, but i wanted laye to own A2A, in a proper way."
// "so comms stay online, even when working on a QNTX heavily"
// 「[Opus 5.5] What a session says to a name at laye's name is asked of C first: A2A's」
// 「[Opus 5.5] send and Task to a name, and the receiver's ask for what was said to it」
// 「[Opus 5.5] (src/said.rs). What C answers with HANDS_ON goes on as it came.」
export const HANDS_ON = "x-c-hands-on";

// 「[Opus 5.5] What a person does with what waits for an agent.」
const ACTS = ["release", "hold", "later", "cancel", "edit"];

// 「[Opus 5.5] While what waits on a person is kept both at C and at the laye behind it,」
// 「[Opus 5.5] the person is shown both: C's and that laye's, each answered whole.」
export function merged(atC, behind) {
  const of = (answer) => (answer && Array.isArray(answer.collected) ? answer.collected : []);
  return { collected: [...of(atC), ...of(behind)] };
}

// 「[Opus 5.5] The row as the laye behind C draws it, with what C left on it: its items」
// 「[Opus 5.5] after the row's own. C's alone when the laye behind C did not answer.」
export function onTheRow(behind, atC) {
  const row = behind && Array.isArray(behind.items) ? behind : { items: [], deploys: [] };
  const mine = atC && Array.isArray(atC.items) ? atC.items : [];
  return { ...row, items: [...row.items, ...mine] };
}

// 「[Opus 5.5] Whether the row is asked as JSON, the only way news is read off it.」
export function rowAsJson(url, method) {
  return method === "GET" && url.pathname === "/am/statusline" && url.searchParams.get("format") === "json";
}

// "so comms stay online, even when working on a QNTX heavily"
// 「[Opus 5.5] Where a person watches what waits on them, as mycelia holds it.」
export const WATCH = "/laye/collected/watch";

// 「[Opus 5.5] The events whole in what an event stream said so far, and what is left of」
// 「[Opus 5.5] it: each event's data, or null for one that carries none (laye saying it is」
// 「[Opus 5.5] still there), as mycelia reads them (pushed.d nextEvent).」
export function events(said) {
  const out = [];
  let rest = said;
  for (;;) {
    const end = rest.indexOf("\n\n");
    if (end < 0) break;
    const event = rest.slice(0, end);
    rest = rest.slice(end + 2);
    const data = event.startsWith("data: ") ? event.slice("data: ".length) : null;
    out.push(data);
  }
  return { events: out, rest };
}

export function askedOfC(url, method) {
  const path = url.pathname;
  // "ok, i agree with the plan"
  // 「[Opus 5.5] A session admitted, and the name it takes, are C's to keep too.」
  if (method === "POST" && (path === "/auth/admit" || path === "/i/name" || path === "/laye/kept/import" || path === "/laye/kept/export")) {
    return true;
  }
  // 「[Opus 5.5] What waits on a person, and their press on it: C's for what C keeps.」
  if (method === "GET" && path === "/laye/collected") return true;
  if (method === "POST") {
    const at = path.startsWith("/api/") ? path.slice("/api".length) : path;
    if (at.startsWith("/laye/collected/")) {
      const act = at.slice("/laye/collected/".length);
      if (act === "act" || ACTS.includes(act)) return true;
    }
  }
  if (path.startsWith("/a2a/")) {
    const [name, ...rest] = path.slice("/a2a/".length).split("/");
    if (!name || name.includes(".")) return false;
    const tail = rest.join("/");
    if (method === "POST" && tail === "message:send") return true;
    return method === "GET" && rest[0] === "tasks" && rest.length === 2 && !!rest[1];
  }
  if (method === "GET" && path.startsWith("/am/statusline/")) {
    const id = path.slice("/am/statusline/".length);
    return !!id && !id.includes("/");
  }
  return false;
}

// "how are we treating error's ? is any of it in line with the recent sacred-error work ?"
// 「[Opus 5.5] What C's peer answered when it is C's own failure, from 500, as it came; else null.」
// 「[Opus 5.5] Under 500 it was how C was asked, and the asker is answered the Error.」
export async function ownFailure(answered) {
  if (answered.status < 500) return null;
  return answered.clone().text().catch((unread) => String(unread));
}

// "you would think C being down, should bring the entire A2A down, how do you plan on making us more resilient still?"
// 「[Opus 5.5] Whether C's answer is the one the asker gets. C's own failure, from 500, is not: the laye」
// 「[Opus 5.5] behind C is asked as if C had handed it on, and answers what it holds.」
export function cAnswered(answered) {
  return !answered.headers.has(HANDS_ON) && answered.status < 500;
}

// "a bad sender should not be able to echaust the free tier,"
// "C being up matters"
// "like, duh, those will occur, many many many times over, and C should not care about bad senders, "
// "period."
// "nto the clients responsibility to play nice"
// 「[Opus 5.5] What C asked itself and handed on says so with HANDS_ON: the laye behind C」
// 「[Opus 5.5] answers it without asking C again, so C is asked it once.」
export function handedOnByC(request) {
  const headers = new Headers(request.headers);
  headers.set(HANDS_ON, "1");
  return new Request(request, { headers });
}

// "a bad sender should not be able to echaust the free tier,"
// "C being up matters"
// 「[Opus 5.5] A GET C answered it holds nothing of is remembered for NOT_HELD_FOR: asked again,」
// 「[Opus 5.5] it goes on without C asking itself. Only where it goes is remembered, nobody's」
// 「[Opus 5.5] answer, so no signature is needed for it.」
export const NOT_HELD_FOR = 30_000;
const MOST_REMEMBERED = 10_000;

export function remembersNotHeld(url, method) {
  return method === "GET" && url.pathname !== "/laye/collected";
}

export class NotHeld {
  constructor(now = Date.now) {
    this.now = now;
    this.seen = new Map();
  }

  has(href) {
    const at = this.seen.get(href);
    if (at === undefined) return false;
    if (this.now() - at < NOT_HELD_FOR) return true;
    this.seen.delete(href);
    return false;
  }

  add(href) {
    if (this.seen.size >= MOST_REMEMBERED) this.seen.clear();
    this.seen.set(href, this.now());
  }
}

// "i dont want to hear about banale normal operational things after 3x times"
// "per day"
// 「[Opus 5.5] Each kind of thing C does is a line the first TOLD times a day (UTC), then not;」
// 「[Opus 5.5] what went wrong, from 500, is a line every time. Counted while this isolate lives.」
export const TOLD = 3;

export class Told {
  constructor(now = Date.now) {
    this.now = now;
    this.day = "";
    this.times = new Map();
  }

  first(kind) {
    const day = new Date(this.now()).toISOString().slice(0, 10);
    if (day !== this.day) {
      this.day = day;
      this.times.clear();
    }
    const times = (this.times.get(kind) || 0) + 1;
    if (times === 1 && this.times.size >= MOST_REMEMBERED) this.times.clear();
    this.times.set(kind, times);
    return times <= TOLD;
  }
}

// 「[Opus 5.5] A request's kind: its method, name, path with each id as :id, and its status.」
export function kindOf(url, method, status) {
  const path = url.pathname
    .replace(/^\/am\/statusline\/[^/]+$/, "/am/statusline/:id")
    .replace(/^\/a2a\/[^/]+\//, "/a2a/:name/")
    .replace(/^\/a2a\/:name\/tasks\/[^/]+$/, "/a2a/:name/tasks/:id");
  return `${method} ${url.hostname}${path} ${status}`;
}
