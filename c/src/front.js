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

export function askedOfC(url, method) {
  const path = url.pathname;
  // "ok, i agree with the plan"
  // 「[Opus 5.5] A session admitted, and the name it takes, are C's to keep too.」
  if (method === "POST" && (path === "/auth/admit" || path === "/i/name" || path === "/laye/kept/import")) {
    return true;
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
