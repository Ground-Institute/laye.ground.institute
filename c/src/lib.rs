// "I want a new node, on cloudflare, called C"

// "relaye is dead. Make laye-net able to accept connections"

// 「[Opus 5.5] C is one laye peer in one Durable Object, Peer. Every WebSocket C
// takes is handed to that peer's laye-net, which takes it as a connection.」

use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;
use std::time::Duration;

use base64::Engine;
use laye_net::{Accepting, Net, NetEvent, Topic};
use worker::{
    DurableObject, Env, Request, Response, Result, State, WebSocketPair, console_error,
    console_log, durable_object,
};

mod kept;
mod said;

/// 「[Opus 5.5] The header C answers with when a request at laye's name is not C's to」
/// 「[Opus 5.5] answer: src/sentry.js hands it on, as it came, to the laye behind C.」
const HANDS_ON: &str = "x-c-hands-on";

const IDENTIFY: &str = "/laye/1.0.0";

// 「[Opus 5.5] The Worker in front of Peer is src/sentry.js, so Sentry wraps a
// plain handler.」

#[durable_object]
pub struct Peer {
    state: State,
    env: Env,
    held: RefCell<Option<Held>>,
}

struct Held {
    peer: String,
    /// 「[Opus 5.5] C's did:key: what C collects is kept under it.」
    did: String,
    dial: String,
    accepting: Accepting,
    recent: Recent,
}

/// The last laye events C said, newest last: what /health shows of the peer.
type Recent = Rc<RefCell<VecDeque<String>>>;
const RECENT: usize = 50;

fn keep(recent: &Recent, line: String) {
    let mut held = recent.borrow_mut();
    if held.len() == RECENT {
        held.pop_front();
    }
    held.push_back(line);
}

impl Peer {
    /// The peer, started the first time C is asked for it.
    fn started(&self) -> Result<()> {
        if self.held.borrow().is_some() {
            return Ok(());
        }
        let key = base64::engine::general_purpose::STANDARD
            .decode(self.env.secret("C_KEY")?.to_string().trim())
            .map_err(|e| worker::Error::RustError(format!("C_KEY is not base64: {e}")))?;
        let keypair = laye_me::load(&key)
            .map_err(|e| worker::Error::RustError(format!("C_KEY is not a laye key: {e}")))?;
        let did = keypair
            .public()
            .try_into_ed25519()
            .map(|public| laye_me::didkey::encode(&public.to_bytes()))
            .map_err(|e| worker::Error::RustError(format!("C_KEY is not an ed25519 key: {e}")))?;
        let listen = self.env.var("LISTEN")?.to_string();
        let topics = self
            .env
            .var("TOPICS")?
            .to_string()
            .split(',')
            .map(str::trim)
            .filter(|t| !t.is_empty())
            .map(|t| Topic(t.to_string()))
            .collect();
        let (net, drive, accepting) =
            laye_net::new_accepting(keypair, IDENTIFY.into(), listen.clone(), topics)
                .map_err(|e| worker::Error::RustError(format!("the peer did not start: {e}")))?;
        let peer = net.identity().0.clone();
        wasm_bindgen_futures::spawn_local(drive);
        let recent: Recent = Rc::new(RefCell::new(VecDeque::new()));
        wasm_bindgen_futures::spawn_local(said(net, recent.clone()));
        console_log!(
            "{}",
            serde_json::json!({ "peer": peer, "dial": format!("{listen}/p2p/{peer}") })
        );
        *self.held.borrow_mut() = Some(Held {
            dial: format!("{listen}/p2p/{peer}"),
            peer,
            did,
            accepting,
            recent,
        });
        Ok(())
    }
}

impl Peer {
    // "so comms stay online, even when working on a QNTX heavily"
    /// 「[Opus 5.5] What a session says at laye's name, answered by C from what it keeps,」
    /// 「[Opus 5.5] or handed on to the laye behind C.」
    async fn said(&self, req: &mut Request, asked: said::Asked<'_>) -> Result<Response> {
        let did = match self.held.borrow().as_ref() {
            Some(held) => held.did.clone(),
            None => return failure(500, said::made(500, "the peer is not held", "")),
        };
        let kept = kept::Kept(kept::InStorage(self.state.storage()));
        let mut origins = vec![format!("https://{}", self.env.var("LAYE")?.to_string())];
        // 「[Opus 5.5] A key's request a laye in front of a node asked C first of, signed for it.」
        if let Ok(too) = self.env.var("SIGNED_AT_TOO") {
            origins.extend(
                too.to_string()
                    .split(',')
                    .map(str::trim)
                    .filter(|o| !o.is_empty())
                    .map(|o| format!("https://{o}")),
            );
        }
        let now = (js_sys::Date::now() / 1000.0) as u64;
        let authorization = req.headers().get("Authorization")?;
        // "ok, i agree with the plan"
        // 「[Opus 5.5] A person's own: their session, as the laye that signed them in issued」
        // 「[Opus 5.5] it (SESSIONS_FROM), and what C keeps of what waits on them.」
        if said::of_a_person(&asked) {
            let Some(bearer) = authorization
                .as_deref()
                .and_then(|a| a.strip_prefix("Bearer "))
            else {
                return handed_on();
            };
            let from = self.env.var("SESSIONS_FROM")?.to_string();
            let who = match said::who_bears(bearer.trim(), &from, now) {
                Ok(who) => who,
                Err(why) => return failure(401, said::made(401, "the session was not taken", why)),
            };
            let held = laye_said::collected::Collections {
                kept: &kept,
                laye: &did,
            };
            if matches!(asked, said::Asked::Watch) {
                return self.watching(&held, &who.person, &who.level).await;
            }
            let body = req.bytes().await?;
            let changes = matches!(asked, said::Asked::Act { .. });
            let answer = said::person_answer(&held, asked, &who, &body, now).await;
            if changes && matches!(answer, said::Answer::Said(200, _)) {
                self.tell_watchers(&held).await;
            }
            return answered(answer);
        }
        let signed =
            match said::signer(&kept, authorization.as_deref(), &origins, now).await {
                Ok(Some(signed)) => signed,
                // 「[Opus 5.5] No session signed it: the laye behind C reads it.」
                Ok(None) => return handed_on(),
                Err(refused) => return answered(refused),
            };
        let body = req.bytes().await?;
        let held = laye_said::collected::Collections {
            kept: &kept,
            laye: &did,
        };
        // "ok, i agree with the plan"
        // 「[Opus 5.5] The keys whose signature admits a session's key: ~/.qntx/key on each machine.」
        let admitters = self
            .env
            .var("ADMITTERS")?
            .to_string()
            .split(',')
            .map(str::trim)
            .filter(|a| !a.is_empty())
            .map(str::to_string)
            .collect();
        let names = laye_said::names::Names {
            kept: &kept,
            admitters,
        };
        let changes = matches!(
            asked,
            said::Asked::Send { .. } | said::Asked::Received { .. } | said::Asked::Import
        );
        let answer = said::answer(&held, &names, asked, &signed.subject, &body, now).await;
        // "the receiver should be able to deal with not nice callers"
        // 「[Opus 5.5] Only what C answers is taken, before the answer leaves: no other request is」
        // 「[Opus 5.5] let in while C's storage is asked (kept.rs). What C hands on is presented」
        // 「[Opus 5.5] behind C, and C writes nothing of it.」
        // 「[Opus 5.5] What C did not do is not taken either: it is asked again as it was.」
        if matches!(answer, said::Answer::Said(..))
            && let Err(refused) = said::took(&kept, &signed).await
        {
            return answered(refused);
        }
        if changes && matches!(answer, said::Answer::Said(200, _)) {
            self.tell_watchers(&held).await;
        }
        answered(answer)
    }

    // "so comms stay online, even when working on a QNTX heavily"
    /// 「[Opus 5.5] A person watching what waits on them: a WebSocket C keeps while C」
    /// 「[Opus 5.5] sleeps, tagged with who they are, handed what waits on them now.」
    async fn watching(&self, held: &Held_<'_>, person: &str, level: &str) -> Result<Response> {
        let pair = WebSocketPair::new()?;
        self.state
            .accept_websocket_with_tags(&pair.server, &[WATCH, person]);
        pair.server.serialize_attachment(Watcher {
            person: person.to_string(),
            level: level.to_string(),
        })?;
        if let Ok(seen) = held.shown_to(person, level).await {
            pair.server
                .send_with_str(serde_json::json!({ "collected": seen }).to_string())?;
        }
        Response::from_websocket(pair.client)
    }

    /// 「[Opus 5.5] Each person watching is handed what waits on them, whole, as it is now.」
    async fn tell_watchers(&self, held: &Held_<'_>) {
        for ws in self.state.get_websockets_with_tag(WATCH) {
            let Ok(Some(who)) = ws.deserialize_attachment::<Watcher>() else {
                continue;
            };
            match held.shown_to(&who.person, &who.level).await {
                Ok(seen) => {
                    let said = serde_json::json!({ "collected": seen }).to_string();
                    if let Err(e) = ws.send_with_str(said) {
                        console_error!("what waits on {} was not handed to its watch: {e}", who.person);
                    }
                }
                Err(why) => console_error!("what waits on {} was not read: {why}", who.person),
            }
        }
    }
}

/// 「[Opus 5.5] What C keeps of what is said, as Peer::said holds it.」
type Held_<'a> = laye_said::collected::Collections<'a, kept::Kept<kept::InStorage>>;

/// 「[Opus 5.5] The tag every watch of what waits carries, beside the person it is for.」
const WATCH: &str = "watch";

/// 「[Opus 5.5] Who a watch is for, kept with it while C sleeps.」
#[derive(serde::Serialize, serde::Deserialize)]
struct Watcher {
    person: String,
    level: String,
}

/// 「[Opus 5.5] C's answer as a response; one that is not C's goes on.」
fn answered(answer: said::Answer) -> Result<Response> {
    match answer {
        said::Answer::Said(status, words) => {
            let mut resp = Response::ok(words)?.with_status(status);
            resp.headers_mut().set("Content-Type", "application/json")?;
            Ok(resp)
        }
        said::Answer::Failed(status, error) => failure(status, *error),
        said::Answer::HandOn => handed_on(),
    }
}

// "Errors are sacred. Never collapsed, dropped, swallowed or suppressed."
/// 「[Opus 5.5] What C did not do, answered with the Error whole: src/sentry.js reports what is C's own,」
/// 「[Opus 5.5] from 500, to the node first.」
fn failure(status: u16, error: sacred_error::Error) -> Result<Response> {
    Ok(Response::from_json(&error)?.with_status(status))
}

/// 「[Opus 5.5] C does not answer this: src/sentry.js hands it on as it came.」
fn handed_on() -> Result<Response> {
    let mut resp = Response::error("not C's to answer", 404)?;
    resp.headers_mut().set(HANDS_ON, "1")?;
    Ok(resp)
}

/// 「[Opus 5.5] How many times a kind of thing is a line before it is not.」
const TOLD: u32 = 3;

/// 「[Opus 5.5] An event's kind: the name it is serialized under, {"PeerUp":{...}}.」
fn kind_of(line: &str) -> String {
    line.trim_start_matches('{')
        .trim_start_matches('"')
        .split('"')
        .next()
        .unwrap_or_default()
        .to_string()
}

/// 「[Opus 5.5] Whether this is among the first TOLD of its kind that day.」
fn first_told(told: &mut std::collections::HashMap<String, u32>, day: &str, kind: String) -> bool {
    let times = told.entry(format!("{day} {kind}")).or_insert(0);
    *times = times.saturating_add(1);
    *times <= TOLD
}

/// 「[Opus 5.5] Today, UTC, as 2026-12-08.」
fn today() -> String {
    let at: String = js_sys::Date::new_0().to_iso_string().into();
    at.chars().take(10).collect()
}

/// Every laye event, one JSON line each in C's log, as laye-peer prints them.
async fn said(net: Net, recent: Recent) {
    // "i dont want to hear about banale normal operational things after 3x times"
    // "per day"
    // 「[Opus 5.5] Each kind of event is a line the first TOLD times a day (UTC), then only on /health;」
    // 「[Opus 5.5] what went wrong is a line every time.」
    let mut told: std::collections::HashMap<String, u32> = std::collections::HashMap::new();
    loop {
        let day = today();
        told.retain(|kind, _| kind.starts_with(&day));
        for event in net.poll_events() {
            match serde_json::to_string(&event) {
                Ok(line) => {
                    if matches!(event, NetEvent::Error(_) | NetEvent::Unreachable { .. }) {
                        console_error!("{line}")
                    } else if first_told(&mut told, &day, kind_of(&line)) {
                        console_log!("{line}")
                    }
                    keep(&recent, line);
                }
                Err(e) => console_error!("a laye event did not serialize: {e}"),
            }
        }
        futures_timer::Delay::new(Duration::from_millis(200)).await;
    }
}

impl DurableObject for Peer {
    fn new(state: State, env: Env) -> Self {
        Self {
            state,
            env,
            held: RefCell::new(None),
        }
    }

    async fn fetch(&self, mut req: Request) -> Result<Response> {
        if let Err(why) = self.started() {
            return failure(500, said::made(500, "the peer did not start", why.to_string()));
        }
        let method = req.method().to_string();
        let path = req.path();
        if let Some(asked) = said::asked(&method, &path) {
            return self.said(&mut req, asked).await;
        }
        if req.path() == "/peer" {
            let held = self.held.borrow();
            let Some(held) = held.as_ref() else {
                return failure(500, said::made(500, "the peer is not held", ""));
            };
            return Response::from_json(
                &serde_json::json!({ "peer": held.peer, "dial": held.dial, "recent": *held.recent.borrow() }),
            );
        }
        if req.headers().get("Upgrade")?.as_deref() != Some("websocket") {
            return failure(426, said::made(426, "C takes a WebSocket here", ""));
        }
        let pair = WebSocketPair::new()?;
        let socket: &web_sys::WebSocket = pair.server.as_ref();
        // Handed in first, so laye-net listens before the first byte can come.
        let taken = self
            .held
            .borrow()
            .as_ref()
            .is_some_and(|held| held.accepting.accept(socket.clone()));
        if !taken {
            return failure(503, said::made(503, "the peer is gone", ""));
        }
        pair.server.accept()?;
        if let Some(held) = self.held.borrow().as_ref() {
            keep(&held.recent, "a WebSocket was handed to the peer".into());
        }
        Response::from_websocket(pair.client)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use wasm_bindgen_test::wasm_bindgen_test;

    // "i dont want to hear about banale normal operational things after 3x times"
    // "per day"
    #[wasm_bindgen_test]
    fn each_kind_of_event_is_told_3_times_a_day_then_not() {
        assert_eq!(kind_of(r#"{"PeerUp":{"peer":"12D3","addrs":[]}}"#), "PeerUp");
        assert_eq!(kind_of(r#"{"Listening":{"addr":"/dns4/c"}}"#), "Listening");
        let mut told = std::collections::HashMap::new();
        let up: Vec<bool> = (0..4).map(|_| first_told(&mut told, "2026-12-08", "PeerUp".into())).collect();
        assert_eq!(up, [true, true, true, false]);
        assert!(first_told(&mut told, "2026-12-08", "PeerDown".into()), "another kind is told on its own");
        assert!(first_told(&mut told, "2026-12-09", "PeerUp".into()), "a new day is told again");
    }
}
