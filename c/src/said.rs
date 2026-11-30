// "ok, but i wanted laye to own A2A, in a proper way."
// "so comms stay online, even when working on a QNTX heavily"
// "ok, i accept this"
// "fully"

//! What a session says to a name at laye, kept by C (laye PLAN P2P2A2A_006):
//! A2A's send, a Task asked after, and the receiver saying it received it, as
//! laye-front answers them, with laye-said's collections in C's Durable Object.
//! What C does not hold, a name it does not keep, or a request no session
//! signed, goes on as it came to the laye behind C.

use laye_said::collected::{Collections, Whose};
use laye_said::{Op, Store, jwt};
use serde_json::{Value, json};

/// What C makes of a request at laye's name.
pub enum Answer {
    /// C's own answer: its status and its body.
    Said(u16, String),
    /// Not C's to answer: it goes on as it came.
    HandOn,
}

/// What a request asks of C, by its method and path.
pub enum Asked<'a> {
    /// `POST /a2a/<Name>/message:send`
    Send { name: &'a str },
    /// `GET /a2a/<Name>/tasks/<id>`
    Task { id: &'a str },
    /// `GET /am/statusline/<id>`: the receiver taking what was said to it.
    Received { id: &'a str },
}

/// Whether C answers this request itself; None goes on.
pub fn asked<'a>(method: &str, path: &'a str) -> Option<Asked<'a>> {
    if let Some(rest) = path.strip_prefix("/a2a/") {
        let (name, rest) = rest.split_once('/')?;
        if name.is_empty() || name.contains('.') {
            return None;
        }
        if method == "POST" && rest == "message:send" {
            return Some(Asked::Send { name });
        }
        if method == "GET"
            && let Some(id) = rest.strip_prefix("tasks/")
            && !id.is_empty()
        {
            return Some(Asked::Task { id });
        }
        return None;
    }
    if method == "GET"
        && let Some(id) = path.strip_prefix("/am/statusline/")
        && !id.is_empty()
        && !id.contains('/')
    {
        return Some(Asked::Received { id });
    }
    None
}

/// Where C keeps the jti of each signature it took, until it ends.
const SEEN: &str = "/seen/";

/// The session a request's signature is: its own key, for laye's origin,
/// short-lived, and presented once. Else why not.
pub async fn signer<S: Store>(
    kept: &S,
    authorization: Option<&str>,
    origins: &[String],
    now: u64,
) -> Result<Option<String>, String> {
    let Some(token) = authorization.and_then(|a| a.strip_prefix("Signed ")) else {
        return Ok(None);
    };
    let claims = jwt::signer(token.trim(), origins, now)?;
    let key = format!("{SEEN}{}", claims.jti);
    let before = kept.get(&key).await?;
    let ended = |until: &[u8]| {
        std::str::from_utf8(until)
            .ok()
            .and_then(|u| u.parse::<u64>().ok())
            .is_some_and(|u| u <= now)
    };
    if before.as_ref().is_some_and(|kv| !ended(&kv.value)) {
        return Err(format!("the signature {} was already presented", claims.jti));
    }
    let at = before.map_or(0, |kv| kv.mod_revision);
    let put = Op::Put(key.clone(), claims.exp.to_string().into_bytes());
    if !kept.txn(&[(&key, at)], vec![put]).await? {
        return Err(format!("the signature {} was already presented", claims.jti));
    }
    Ok(Some(claims.iss))
}

/// The agent holding a name: its DID and the name as it holds it.
async fn named<S: Store>(kept: &S, name: &str) -> Result<Option<(String, String)>, String> {
    let name = name.replace("%20", " ");
    let Some(kv) = kept
        .get(&format!("/names/{}", name.to_ascii_lowercase()))
        .await?
    else {
        return Ok(None);
    };
    let held: Value = serde_json::from_slice(&kv.value)
        .map_err(|e| format!("the name {name} does not read: {e}"))?;
    Ok(held.get("did").and_then(Value::as_str).map(|did| {
        let called = held
            .get("name")
            .and_then(Value::as_str)
            .unwrap_or(&name)
            .to_string();
        (did.to_string(), called)
    }))
}

/// A context for what is said without one: a UUID, as A2A writes one.
fn new_context() -> String {
    let hex = jwt::fresh_jti();
    let part = |from: usize, to: usize| hex.get(from..to).unwrap_or_default().to_string();
    format!(
        "{}-{}-{}-{}-{}",
        part(0, 8),
        part(8, 12),
        part(12, 16),
        part(16, 20),
        part(20, 32)
    )
}

/// C's answer to what a session asked, or that it goes on.
pub async fn answer<S: Store>(
    held: &Collections<'_, S>,
    asked: Asked<'_>,
    subject: &str,
    body: &[u8],
    now: u64,
) -> Answer {
    let failed = |why: String| Answer::Said(503, why);
    match asked {
        Asked::Send { name } => {
            let (did, called) = match named(held.kept, name).await {
                Ok(Some(named)) => named,
                Ok(None) => return Answer::HandOn,
                Err(why) => return failed(why),
            };
            let Ok(send) = serde_json::from_slice::<Value>(body) else {
                return Answer::HandOn;
            };
            let message = send.get("message");
            let parts = message
                .and_then(|m| m.get("parts"))
                .and_then(Value::as_array)
                .cloned()
                .unwrap_or_default();
            // 「[Opus 5.5] Words alone are C's to keep; a part that is no text, an A2UI」
            // 「[Opus 5.5] surface among them, goes on to the laye that reads it.」
            let Some(says) = parts
                .iter()
                .map(|p| p.get("text").and_then(Value::as_str))
                .collect::<Option<Vec<&str>>>()
            else {
                return Answer::HandOn;
            };
            if says.is_empty() {
                return Answer::Said(
                    400,
                    "what is said to a name crosses the row as text, and this said none".into(),
                );
            }
            let from = match held.called(subject).await {
                Ok(called) => called,
                Err(why) => return failed(why),
            };
            let context = message
                .and_then(|m| m.get("contextId"))
                .and_then(Value::as_str)
                .map_or_else(new_context, str::to_string);
            match held
                .collect(
                    &did,
                    &called,
                    subject,
                    &from,
                    &says.join("\n"),
                    &[],
                    &context,
                    &Whose::default(),
                    now,
                )
                .await
            {
                Ok(task) => Answer::Said(200, json!({ "task": task.a2a() }).to_string()),
                Err(why) => failed(why),
            }
        }
        Asked::Task { id } => match held.task(id).await {
            Ok(Some(task)) => Answer::Said(200, task.a2a().to_string()),
            Ok(None) => Answer::HandOn,
            Err(why) => failed(why),
        },
        Asked::Received { id } => {
            let person = held.person_of_key(subject).await.ok().flatten();
            match held.detail(id, subject, person.as_deref()).await {
                Ok(Some(detail)) => Answer::Said(200, detail.to_string()),
                Ok(None) => Answer::HandOn,
                Err(why) => failed(why),
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{Answer, Asked, answer, asked, signer};
    use crate::kept::Kept;
    use crate::kept::tests::Held;
    use laye_said::collected::Collections;
    use laye_said::{Op, Store, jwt};
    use wasm_bindgen_test::wasm_bindgen_test;

    const LAYE: &str = "https://laye.ground.institute";
    const NOW: u64 = 1_796_000_000;

    fn did_of(key: &laye_me::Keypair) -> String {
        let public = key.public().try_into_ed25519().unwrap().to_bytes();
        laye_me::didkey::encode(&public)
    }

    fn signed(key: &laye_me::Keypair) -> String {
        let did = did_of(key);
        let token = jwt::sign(
            key,
            &jwt::Claims {
                iss: did.clone(),
                sub: did,
                aud: vec![LAYE.into()],
                exp: NOW + 60,
                jti: jwt::fresh_jti(),
                ..Default::default()
            },
        )
        .unwrap();
        format!("Signed {token}")
    }

    // "so comms stay online, even when working on a QNTX heavily"
    // One session says something to a name C holds: C takes the session's own
    // signature once, keeps what it said as a Task waiting on a person, and is
    // asked after it; a name C does not hold goes on to the laye behind it.
    #[wasm_bindgen_test]
    async fn what_is_said_to_a_name_c_holds_is_kept_by_c() {
        let kept = Kept(Held::default());
        let (alder, slate) = (laye_me::fresh(), laye_me::fresh());
        let named = serde_json::json!({ "did": did_of(&slate), "name": "Slate" }).to_string();
        kept.txn(&[], vec![Op::Put("/names/slate".into(), named.into_bytes())])
            .await
            .unwrap();

        let authorization = signed(&alder);
        let origins = vec![LAYE.to_string()];
        let subject = signer(&kept, Some(&authorization), &origins, NOW)
            .await
            .unwrap()
            .unwrap();
        assert_eq!(subject, did_of(&alder));
        assert!(
            signer(&kept, Some(&authorization), &origins, NOW).await.is_err(),
            "a signature is taken once"
        );
        assert!(signer(&kept, None, &origins, NOW).await.unwrap().is_none());

        let held = Collections {
            kept: &kept,
            laye: "did:key:c",
        };
        let body = br#"{"message":{"messageId":"m-1","role":"ROLE_USER","parts":[{"text":"the build on k is red"}]}}"#;
        let Answer::Said(200, words) = answer(&held, Asked::Send { name: "Slate" }, &subject, body, NOW).await
        else {
            panic!("C did not keep what was said to a name it holds");
        };
        let said: serde_json::Value = serde_json::from_str(&words).unwrap();
        let task = &said["task"];
        assert_eq!(task["status"]["state"], "TASK_STATE_INPUT_REQUIRED");
        let id = task["id"].as_str().unwrap();

        let Answer::Said(200, asked_after) = answer(&held, Asked::Task { id }, &subject, b"", NOW).await
        else {
            panic!("C did not answer for the Task it kept");
        };
        let asked_after: serde_json::Value = serde_json::from_str(&asked_after).unwrap();
        assert_eq!(asked_after["id"], id);

        assert!(matches!(
            answer(&held, Asked::Send { name: "Birch" }, &subject, body, NOW).await,
            Answer::HandOn
        ));
    }

    // What C takes itself is A2A's send and Task to a name, and the receiver's
    // ask for what was said; anything else at laye's name goes on.
    #[wasm_bindgen_test]
    fn c_takes_what_is_said_and_nothing_else() {
        assert!(matches!(
            asked("POST", "/a2a/Slate/message:send"),
            Some(Asked::Send { name: "Slate" })
        ));
        assert!(matches!(
            asked("GET", "/a2a/Ada%20Lovelace/tasks/01a1"),
            Some(Asked::Task { id: "01a1" })
        ));
        assert!(matches!(
            asked("GET", "/am/statusline/n-1"),
            Some(Asked::Received { id: "n-1" })
        ));
        assert!(asked("GET", "/a2a/Slate/message:send").is_none());
        assert!(asked("POST", "/a2a/message:send").is_none());
        assert!(asked("GET", "/a2a/.well-known/agent-card.json").is_none());
        assert!(asked("GET", "/am/statusline").is_none());
        assert!(asked("GET", "/laye/me").is_none());
    }
}
