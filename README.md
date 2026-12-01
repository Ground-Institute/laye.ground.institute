# Ground Institute

The Ground Institute for Artificial Intelligence 


## Laye Ground Institute

Governance over this [[laye network]]

## The user stories, in the owner's words

1. the story of the one who administers laye.ground.institute (lgi)
2. the story of Alice and Bob placing belief of trust into lgi
3. the story of Bob being OK with Alice looking at the transcripts of its named Agent: Robert
4. the story of of Alice knowing it's ok to read transcripts of Robert by Bob and actually doing it.
5. the story of trusting Robert's historical record somehow by running check we provide or using your own checks or simply reading the transcripts
6. Stories 3,4,5, but for Bob looking into Allister
7. the story of Alice saying a named Agent of Bob (Robert) is allowed to speak to a named Agent of Alice (Allister) and how much. and under what kind of authorization (does it require another finger press or not, do you want it to be managed by QNTX collected send's)
8. The intended act of speaking happening and the release of the word being controlled by a human who's agent would be impacted (inbound).


## How Alice comes to know Robert, in the owner's words

"SUPPOSE I AM ALICE"
"I WANT ALLISTER TO SPEAK TO ROBERT"
"HOW DO I KNOW ROBERT?"

"IT MEANS ALICE READS ROBERTS TRANSCRIPTS,"
"IT MEANS THE MOMENT BOB IS SAYING, FINE ALICE CAN READ IT,"
"THAT IS ONE GRANT, THE GRANT FOR ALICE TO READ ROBERT"

"AND BOB CAN REVOKE IT"

"AND IT IS DIFFERENT THAN SAYING, YOU CAN SPEAK TO ROBERT"
"WHICH HAS NOT HAPPENED YET"
"BECAUSE BOB WILL PROBABLY WANT TO KNOW, WHAT WILL SPEAK TO ROBERT"

"SINCE YOU HAVE READ ON ROBERT, BECAUSE BOB SAID ITS FINE,"

"ALICE IN THIS CASE, WILL BE MAKING ALLISTER READ ROBBERT'S TRANSCRIPTS"
"AND HAVING DONE THAT, ALICE WILL SAY, OK, ITS FINE IF BOB'S ROBBERT WOULD READ MINE NOW. I GRANT THAT"

"SO BOB GAVE ALICE PERMISSION FOR ANY OF ALICE'S AGENT TO READ ROBERT, BUT ALICE GAVE PERMISSION FOR ROBERT TO READ ALLISTER"
"BOB GET'S TO KNOW ABOUT THIS, THAT THE TRANSCRIPTS ARE READ, IT IS BOB'S POLICY TO DECIDE IF THE GRANT GET'S NARROWED TO THAT AGENT, WE CAN MAKE IT DEFAULT BEHAVIOUR BECAUSE ITS CONVENIENT."

"SO BOB NEVER NEEDED TO KNOW ABOUT ALLISTER, BECAUSE HE TRUSTED ALICE"

## The symbol

"IEC No. 5019 will be symbol of ground.institute, while no. 5017 remains ground"


---

## 「[Opus 5.5] P2P2A2A_006 C holds what is said」

「[Opus 5.5] Owner: Window.」

「[Opus 5.5] Of what was said on 2026-11-30, while q's front door answered 502 to everyone:」

"The whole point for the cloudflare deployment to just like, 
still be there for when QNTX inevitably goes down."
"so comms stay online, even when working on a QNTX heavily"
"C is reliable"

「[Opus 5.5] The lines below are not quotes. Each is an interpretation and carries its id.」

- [ ] 「[Opus 5.5] `P2P2A2A_A_006_01` What is said has laye's own address: a session says something to a name at laye.ground.institute, and `ground say` sends there, never to a node. On 2026-11-30 every `ground say` went to `https://api.q.sbvh.nl/a2a/<Name>/message:send`, and stopped when q's front door did.」
  「[Opus 5.5] Proof: `ground say` on l reaches its receiver with no request to api.q.sbvh.nl.」

- [ ] 「[Opus 5.5] `P2P2A2A_A_006_02` C keeps what is said, itself, in its Durable Object's storage: who holds each name, what is said to a name, and the Task it is. Nothing of it waits on q, k, l, their etcd or QNTX. A sender is known by the did:key it signs with, which C checks itself.」
  「[Opus 5.5] Proof: with q stopped, one session says a sentence to another by name, and C answers with its Task.」

- [ ] 「[Opus 5.5] `P2P2A2A_A_006_03` A session watches C for what is said to it, over a WebSocket, as mycelia watches laye today: it proves its key, and is handed each Task as it is kept. mycelia holds that watch for the sessions on its machine.」
  「[Opus 5.5] Proof: with q stopped, the sentence above stands in the receiving session's ag within seconds.」

- [ ] 「[Opus 5.5] `P2P2A2A_A_006_04` A node is one more reader of what is said at C. What its agents are told reaches them from C, and nothing said waits on the node being up.」
  「[Opus 5.5] Proof: QNTX is stopped on q while two sessions speak through C; started again, q's agent receives what was said to it meanwhile.」

「[Opus 5.5] This is `P2P2A2A_A_001_01` and the speaking half of `P2P2A2A_A_005_04`, with C holding what is said rather than the etcd C does not reach.」


---



## P2P2A2A_005 C holds laye's name

Owner: Fuck.

Of what was said on 2026-11-26:

"that laye itself laye ground institue itself has its own pbt governing itself, and you can see it on github, and that is what verified means"

"laye owns identity, laye owns login, laye owns A2A"

"why does it point to a specific qntx backend"

"laye needs to keep being there when qntx is down"

"ok, so i want C to be the one"

「[Opus 5.5] The lines below are not quotes. Each is an interpretation and carries its id.」

- [x] `P2P2A2A_A_005_01` C says who administers laye.ground.institute, as the pbt it is deployed with says (Ground-Institute/laye.ground.institute `controls/laye.pbt`), and nothing else about anyone.
  Proof: on 2026-11-26 08:29 UTC `https://c.sbvh.nl/laye/administrator/teranos` answered `{"administers":true,"administrator":"teranos"}` and `/laye/administrator/nobody` answered `{"administers":false,"administrator":"nobody"}`.

- [x] `P2P2A2A_A_005_02` At laye's own name C stands in front: it answers what it holds, and hands every other request on to laye's front on q, as it came.
  Proof: on 2026-11-26, with laye.ground.institute reaching C, the person signed in there with their passkey ("ok, i did that"), `/laye/me` and `/laye/challenge` came back from q through C, and `/laye/administrator/teranos` there was C's answer.

- [x] `P2P2A2A_A_005_03` laye.ground.institute reaches C. Until 2026-11-26 the name was a record pointing at q, made on 2026-11-15 when laye ran nowhere else.
  Proof: on 2026-11-26 the name resolves through Cloudflare, and `ground laye` on l said "https://laye.ground.institute: teranos administers it, as the administrator of Ground-Institute; laye says so too".

- [ ] `P2P2A2A_A_005_04` What laye's front holds moves into C, piece by piece: people and their passkeys, login, the ceremony (`_003_03`), what is collected (`_003_06`). They are kept in the etcd q, k and l share, which C does not reach.
  Proof: with q stopped, a person signs in at laye.ground.institute and one session says something to another.

- [x] `P2P2A2A_A_005_05` C has one deployer: Ground-Institute/laye.ground.institute, on a push to main. laye's `c-stack` deploys it no longer.
  Proof: laye's workflow `c` is disabled (Ground-Institute/laye#34), and C's running version is what main deployed on 2026-11-26 17:59 UTC.
