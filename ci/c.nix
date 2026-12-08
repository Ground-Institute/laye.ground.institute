# The workflow that checks and deploys C, emitted to .github/workflows/c.yml and never edited by hand:
#   nix eval --json --file ci/c.nix | jq . > .github/workflows/c.yml
#
# "oh, c needs to move to private actually"
# "make ci also run wasm tests and clippy and checks"
#
# 「[Fable 5.2] A pull request and a push to main check c/: it compiles, clippy says nothing,」
# 「[Fable 5.2] and its tests pass, all as wasm32, as C runs. A push to main then deploys c/」
# 「[Fable 5.2] to C, the Worker c on Cloudflare. The laye it runs is the commit c/Cargo.toml names.」
let
  checkout = { uses = "actions/checkout@v5"; };
  # C is Rust built for wasm32: wrangler's build runs worker-build (c/wrangler.jsonc).
  rust = components: {
    uses = "dtolnay/rust-toolchain@stable";
    "with" = { targets = "wasm32-unknown-unknown"; } // components;
  };
  inC = name: run: {
    inherit name run;
    working-directory = "c";
  };
in
{
  name = "c";
  on = {
    push.branches = [ "main" ];
    pull_request = { };
  };
  jobs.check = {
    runs-on = "ubuntu-latest";
    steps = [
      checkout
      (rust { components = "clippy"; })
      (inC "c/ compiles as wasm32" "cargo check --target wasm32-unknown-unknown --all-targets")
      (inC "clippy says nothing" "cargo clippy --target wasm32-unknown-unknown --all-targets -- -D warnings")
      {
        uses = "taiki-e/install-action@v2";
        "with".tool = "wasm-pack";
      }
      # 「[Fable 5.2] wasm-pack fetches the wasm-bindgen c/Cargo.lock names, and runs the tests under node.」
      (inC "its tests pass as wasm32" "wasm-pack test --node")
      # 「[Fable 5.2] What C hands on at laye's own name, and what it answers itself (c/src/front.js).」
      (inC "what C hands on is what it should" "node --test src/front.test.js")
    ];
  };
  jobs.deploy = {
    needs = [ "check" ];
    "if" = "github.event_name == 'push'";
    runs-on = "ubuntu-latest";
    concurrency = {
      group = "c";
      cancel-in-progress = false;
    };
    steps = [
      checkout
      (rust { })
      {
        name = "Deploy c/ to C";
        uses = "cloudflare/wrangler-action@v3";
        "with" = {
          apiToken = "\${{ secrets.CLOUDFLARE_API_TOKEN }}";
          accountId = "1a473b8ef17b2da06c81cfddb5da691a";
          wranglerVersion = "4.156.0";
          workingDirectory = "c";
        };
      }
      # 「[Opus 5.5] Where C is, as laye names it at the laye commit C builds (laye-said c-routes), with」
      # 「[Opus 5.5] c.sbvh.nl/*: C's routes and what its rate limit counts both come from this, as WANT.」
      {
        name = "Where C is, as laye names it";
        run = ''
          set -euo pipefail
          rev=$(cargo metadata --manifest-path c/Cargo.toml --format-version 1 | jq -r '.packages[] | select(.name == "laye-said") | .source | split("#") | .[1]')
          cargo install -q --git https://github.com/Ground-Institute/laye --rev "$rev" laye-said --bin c-routes --root "$RUNNER_TEMP/c-routes"
          want=$({ "$RUNNER_TEMP/c-routes/bin/c-routes" laye.ground.institute; echo 'c.sbvh.nl/*'; } | jq -R . | jq -sc .)
          echo "C's routes: $want"
          echo "WANT=$want" >> "$GITHUB_ENV"
        '';
      }
      # "c should not care about a bad sender"
      # "c should be able to withstand a ddos"
      # 「[Opus 5.5] No one sender spends C's day: on C's routes alone (WANT), so laye's own pages are」
      # 「[Opus 5.5] never counted, a sender asking more than 5 times in 10」
      # 「[Opus 5.5] seconds is refused for 10 seconds, at Cloudflare's edge, before C's Worker runs.」
      # 「[Opus 5.5] At most about 5 in 20 seconds then, some 21,600 a day, a fifth of C's 100,000.」
      {
        name = "No one sender spends C's day";
        env.TOKEN = "\${{ secrets.CLOUDFLARE_API_TOKEN }}";
        run = ''
          set -euo pipefail
          api=https://api.cloudflare.com/client/v4
          auth="Authorization: Bearer $TOKEN"
          zone=$(curl -fsS "$api/zones?name=ground.institute" -H "$auth" | jq -r '.result[0].id')
          expression=$(jq -r '
            map(capture("^(?<host>[^/]+)(?<path>/.*)$"))
            | group_by(.host)
            | map("(http.host eq \"\(.[0].host)\" and (" + (map(if (.path | endswith("*")) then "starts_with(http.request.uri.path, \"\(.path | rtrimstr("*"))\")" else "http.request.uri.path eq \"\(.path)\"" end) | join(" or ")) + "))")
            | join(" or ")' <<<"$WANT")
          echo "counted: $expression"
          rule=$(jq -nc --arg e "$expression" '{rules: [{description: "No one sender spends the day of C", expression: $e, action: "block", ratelimit: {characteristics: ["ip.src", "cf.colo.id"], period: 10, requests_per_period: 5, mitigation_timeout: 10}}]}')
          said=$(curl -sS -X PUT "$api/zones/$zone/rulesets/phases/http_ratelimit/entrypoint" -H "$auth" -H 'content-type: application/json' --data "$rule")
          jq -c '{success, errors}' <<<"$said"
          if ! jq -e '.success' <<<"$said"; then
            # 「[Opus 5.5] Refused: C's own name alone is counted, never laye's pages, and the deploy says so.」
            rule=$(jq -c '.rules[0].expression = "(http.host eq \"c.sbvh.nl\")"' <<<"$rule")
            curl -sS -X PUT "$api/zones/$zone/rulesets/phases/http_ratelimit/entrypoint" -H "$auth" -H 'content-type: application/json' --data "$rule" | jq -c '{success, errors}'
            exit 1
          fi
        '';
      }
      # "but these are' layes' what  if laye adds another one"
      # 「[Opus 5.5] C's routes are c.sbvh.nl/* and, at laye's name, what laye names C's (laye-said」
      # 「[Opus 5.5] c-routes, at the laye commit C builds), and nothing else. Each fails open: when C has」
      # 「[Opus 5.5] used its requests for the day, the request goes where its record points rather than」
      # 「[Opus 5.5] to an error. wrangler.jsonc cannot say so, so it is set here; the deploy fails if not.」
      {
        name = "C's routes are what laye names C's, and each fails open";
        # 「[Opus 5.5] Whatever the step before said: C's routes are never left as a deploy left them.」
        "if" = "!cancelled()";
        env.TOKEN = "\${{ secrets.CLOUDFLARE_API_TOKEN }}";
        run = ''
          set -euo pipefail
          api=https://api.cloudflare.com/client/v4
          auth="Authorization: Bearer $TOKEN"
          # 「[Opus 5.5] Not knowing where C is, nothing of C's routes is touched.」
          [ -n "''${WANT:-}" ] || { echo "WANT is not known: C's routes are left as they are"; exit 1; }
          want=$WANT
          zone=$(curl -fsS "$api/zones?name=ground.institute" -H "$auth" | jq -r '.result[0].id')
          have=$(curl -fsS "$api/zones/$zone/workers/routes" -H "$auth" | jq -c '[.result[] | select(.script == "c")]')
          for id in $(jq -r --argjson want "$want" '.[] | select(.pattern as $p | $want | index($p) | not) | .id' <<<"$have"); do
            curl -fsS -X DELETE "$api/zones/$zone/workers/routes/$id" -H "$auth" >/dev/null
          done
          for pattern in $(jq -r '.[]' <<<"$want"); do
            body=$(jq -nc --arg p "$pattern" '{pattern: $p, script: "c", request_limit_fail_open: true}')
            id=$(jq -r --arg p "$pattern" '.[] | select(.pattern == $p) | .id' <<<"$have")
            if [ -n "$id" ]; then
              curl -fsS -X PUT "$api/zones/$zone/workers/routes/$id" -H "$auth" -H 'content-type: application/json' --data "$body" >/dev/null
            else
              curl -fsS -X POST "$api/zones/$zone/workers/routes" -H "$auth" -H 'content-type: application/json' --data "$body" >/dev/null
            fi
          done
          curl -fsS "$api/zones/$zone/workers/routes" -H "$auth" \
            | jq -e --argjson want "$want" '[.result[] | select(.script == "c")] | (map(.pattern) | sort) == ($want | sort) and all(.request_limit_fail_open)'
        '';
      }
    ];
  };
}
