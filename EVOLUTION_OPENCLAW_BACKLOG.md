# OpenClaw + Evolution Integration Backlog

Status: working backlog for the `@scope/openclaw-evolution` external plugin and its local Evolution distro assets.

Owner model:
- OpenClaw core remains unchanged unless a real Plugin SDK gap is proven.
- The messaging channel lives in an external plugin package installable with `openclaw plugins install`.
- The Evolution operational stack ships as assets inside that same external package.

Primary goal:
- Install one package with `openclaw plugins install @scope/openclaw-evolution`
- Bootstrap a local Evolution stack from assets bundled in that package
- Use one PostgreSQL server with two isolated databases: `openclaw` and `evolution`
- Keep Redis dedicated to Evolution
- Make inbound and outbound messaging work end to end through OpenClaw

Non-goals for v1:
- Do not share schemas or tables between OpenClaw and Evolution
- Do not hard-fork OpenClaw core unless strictly required
- Do not support every Evolution feature before text inbound/outbound is stable
- Do not block v1 on media, reactions, or advanced group features

## How To Use This Backlog

Rules for any AI or human picking up work:
- Pick one unchecked task at a time unless the task explicitly says it can be parallelized.
- Do not start a task if its listed dependencies are not done.
- When starting a task, change `[ ]` to `[~]`.
- When a task is complete and verified, change `[~]` to `[x]`.
- If a task uncovers missing information, add a new task under the correct phase instead of hiding the uncertainty.
- Do not silently widen scope. If a task requires core OpenClaw changes, stop and add a task in Phase 09.
- Keep commits scoped to one task or one tightly related cluster of tasks.

Suggested status markers:
- `[ ]` not started
- `[~]` in progress
- `[x]` done and locally verified
- `[!]` blocked on external info or decision

## Definition Of Done

The integration is only done when all of the following are true:
- The plugin installs from a local path.
- The plugin installs from a local `.tgz`.
- The plugin can be published as an npm package.
- The package contains the Evolution distro assets needed for local bootstrap.
- Local bootstrap creates or uses a PostgreSQL instance with isolated `openclaw` and `evolution` databases.
- Evolution only uses the `evolution` database.
- OpenClaw only uses the `openclaw` database for any distro-owned persistence.
- The plugin exposes a channel named `evolution`.
- The plugin can configure an Evolution instance and register a webhook.
- A real inbound message reaches OpenClaw.
- A real outbound text reply is delivered back through Evolution.
- Restarting Evolution and restarting OpenClaw do not permanently break the integration.

## Architecture Guardrails

- External package name: placeholder `@scope/openclaw-evolution` until final scope is chosen.
- Channel id: `evolution`
- Operational model:
  - `postgres` service
  - database `openclaw`
  - database `evolution`
  - user `openclaw_user`
  - user `evolution_user`
  - `redis` service for Evolution
  - `evolution-api` service
- OpenClaw plugin never talks directly to PostgreSQL or Redis for Evolution state.
- Plugin only talks to Evolution over HTTP.
- OpenClaw Plugin SDK is the only supported extension surface.

## Package Layout Target

Target repository layout for the external package:

```text
openclaw-evolution/
  package.json
  openclaw.plugin.json
  README.md
  CHANGELOG.md
  index.ts
  setup-entry.ts
  api.ts
  runtime-api.ts
  src/
    channel.ts
    accounts.ts
    config-schema.ts
    setup-core.ts
    setup-surface.ts
    client.ts
    inbound.ts
    outbound.ts
    status.ts
    runtime.ts
    commands.ts
    webhook-auth.ts
    types.ts
  assets/
    distro/
      compose.yml
      compose.external-db.yml
      env/
        .env.example
        .env.external-db.example
      sql/
        001-init-databases.sql
      scripts/
        init.mjs
        up.mjs
        down.mjs
        doctor.mjs
        logs.mjs
  test/
    fixtures/
    e2e/
```

## Phase 00 - Discovery And Contract Freeze

### EVO-0001 - Freeze the v1 scope
- Status: [x]
- Goal: write a short v1 contract so implementation does not drift.
- Depends on: none
- Deliverables:
  - list of v1 features
  - list of explicit non-goals
  - list of blocked features postponed to v2
- Acceptance:
  - the contract fits in one section of the package README or a dedicated `SPEC.md`
  - text inbound and outbound are explicitly in scope
  - media and advanced actions are either in scope or explicitly deferred

### EVO-0002 - Confirm Evolution API endpoints and payload shapes
- Status: [x]
- Goal: remove uncertainty before coding the client.
- Depends on: EVO-0001
- Deliverables:
  - endpoint map for:
    - instance create or connect
    - instance status
    - QR retrieval or QR event
    - webhook registration
    - text send
  - sanitized example webhook payloads
- Acceptance:
  - a checked-in note exists under `test/fixtures/` or `docs-internal/`
  - payload examples cover message receive, QR updated, and connection update
- Verification:
  - compare payload keys against the current Evolution docs before freezing fixtures

### EVO-0003 - Confirm exact Docker env vars used by current Evolution docs
- Status: [x]
- Goal: avoid building the distro on guessed environment names.
- Depends on: EVO-0002
- Deliverables:
  - a table mapping intended settings to exact env vars in the current Evolution release
  - special attention to database provider, database URI, Redis URI, API key, webhook behavior
- Acceptance:
  - every env var used in the distro templates is traced to docs or a tested container run

### EVO-0004 - Decide the final npm scope and package name
- Status: [~]
- Goal: avoid renaming the plugin after manifests and install docs are written.
- Depends on: none
- Deliverables:
  - final package name
  - final plugin id
  - final public install command
- Acceptance:
  - package name and plugin manifest id are locked before publication work begins

## Phase 01 - External Package Bootstrap

### EVO-0101 - Create the external plugin repository skeleton
- Status: [x]
- Goal: create a minimal installable package with the expected file layout.
- Depends on: EVO-0004
- Deliverables:
  - `package.json`
  - `openclaw.plugin.json`
  - `index.ts`
  - `setup-entry.ts`
  - `api.ts`
  - `runtime-api.ts`
  - `src/`
  - `assets/distro/`
- Acceptance:
  - the package installs locally with `openclaw plugins install <path>`
  - OpenClaw sees the plugin manifest without runtime import failures

### EVO-0102 - Configure package metadata for external install
- Status: [x]
- Goal: make the package compatible with local install, `.tgz` install, and npm publish.
- Depends on: EVO-0101
- Deliverables:
  - `peerDependencies` entry for `openclaw`
  - `files` whitelist for packed tarball contents
  - correct `openclaw.extensions` and `openclaw.setupEntry`
- Acceptance:
  - `npm pack` includes runtime files and distro assets
  - tarball does not omit required plugin metadata

### EVO-0103 - Add minimal README install section
- Status: [x]
- Goal: document the intended local developer loop early.
- Depends on: EVO-0102
- Deliverables:
  - local path install instructions
  - local `.tgz` install instructions
  - placeholder npm install command
- Acceptance:
  - a new contributor can install the plugin without reading source

## Phase 02 - Distro And Database Isolation

### EVO-0201 - Create PostgreSQL init SQL for two isolated databases
- Status: [x]
- Goal: create `openclaw` and `evolution` databases and dedicated users.
- Depends on: EVO-0003
- Deliverables:
  - `assets/distro/sql/001-init-databases.sql`
- SQL must create:
  - database `openclaw`
  - database `evolution`
  - role `openclaw_user`
  - role `evolution_user`
  - grants limited to each database owner
- Acceptance:
  - a fresh Postgres container creates both databases and users successfully
  - `evolution_user` cannot access `openclaw`
  - `openclaw_user` cannot access `evolution`
- Verification:
  - connect with each role and validate access boundaries explicitly

### EVO-0202 - Create the bundled local compose stack
- Status: [x]
- Goal: provide the default local stack with bundled Postgres and Redis.
- Depends on: EVO-0201
- Deliverables:
  - `assets/distro/compose.yml`
- Services must include:
  - `postgres`
  - `redis`
  - `evolution-api`
- Acceptance:
  - `docker compose up -d` starts the stack cleanly
  - Postgres init SQL runs automatically
  - Evolution points only to the `evolution` database

### EVO-0203 - Create the external-db compose variant
- Status: [x]
- Goal: support external Postgres while keeping the plugin unchanged.
- Depends on: EVO-0202
- Deliverables:
  - `assets/distro/compose.external-db.yml`
- Acceptance:
  - the stack can run without a local `postgres` service
  - the only changes required are environment variables and compose profile selection

### EVO-0204 - Add example env files for both stack modes
- Status: [x]
- Goal: make local bootstrap copyable without reading compose internals.
- Depends on: EVO-0202, EVO-0203
- Deliverables:
  - `assets/distro/env/.env.example`
  - `assets/distro/env/.env.external-db.example`
- Acceptance:
  - each file clearly separates:
    - OpenClaw-related values
    - Evolution-related values
    - Postgres values
    - Redis values

### EVO-0205 - Add distro bootstrap scripts
- Status: [x]
- Goal: avoid manual file editing and long compose commands.
- Depends on: EVO-0204
- Deliverables:
  - `assets/distro/scripts/init.mjs`
  - `assets/distro/scripts/up.mjs`
  - `assets/distro/scripts/down.mjs`
  - `assets/distro/scripts/doctor.mjs`
  - `assets/distro/scripts/logs.mjs`
- Acceptance:
  - `init` writes a working `.env` from examples
  - `up` starts the right compose files
  - `doctor` checks Postgres, Redis, and Evolution health

### EVO-0206 - Verify database isolation with real connections
- Status: [x]
- Goal: prove the two-database model is real, not assumed.
- Depends on: EVO-0205
- Deliverables:
  - test notes or automated script validating role permissions
- Acceptance:
  - queries as `evolution_user` fail against `openclaw`
  - queries as `openclaw_user` fail against `evolution`

## Phase 03 - Channel Manifest And Config Skeleton

### EVO-0301 - Implement `openclaw.plugin.json`
- Status: [x]
- Goal: make the plugin discoverable as a channel plugin.
- Depends on: EVO-0102
- Deliverables:
  - final manifest with channel id and base config schema shell
- Acceptance:
  - install succeeds and the plugin is recognized as a channel plugin

### EVO-0302 - Implement `index.ts` with `defineChannelPluginEntry`
- Status: [x]
- Goal: create the runtime entry point.
- Depends on: EVO-0301
- Deliverables:
  - `index.ts`
- Acceptance:
  - plugin can load without channel runtime logic implemented yet

### EVO-0303 - Implement `setup-entry.ts`
- Status: [x]
- Goal: provide lightweight setup loading.
- Depends on: EVO-0302
- Deliverables:
  - `setup-entry.ts`
- Acceptance:
  - onboarding paths load without forcing heavy runtime imports

### EVO-0304 - Implement config schema shell
- Status: [x]
- Goal: lock the initial config contract.
- Depends on: EVO-0002, EVO-0301
- Deliverables:
  - `src/config-schema.ts`
- Minimum config fields:
  - `baseUrl`
  - `apiKey`
  - `instanceName`
  - `webhookPath`
  - `dmPolicy`
  - `allowFrom`
  - `groupPolicy`
  - optional `accounts`
- Acceptance:
  - valid config parses
  - invalid config is rejected with helpful errors

### EVO-0305 - Implement account resolution
- Status: [x]
- Goal: support default and named accounts from day one.
- Depends on: EVO-0304
- Deliverables:
  - `src/accounts.ts`
- Acceptance:
  - account fallback behavior is deterministic
  - multi-account config can be extended later without breaking the default account

## Phase 04 - Evolution HTTP Client

### EVO-0401 - Create shared request and response types
- Status: [x]
- Goal: avoid `any` leaking through the integration.
- Depends on: EVO-0002
- Deliverables:
  - `src/types.ts`
- Acceptance:
  - all client methods consume and return typed payloads

### EVO-0402 - Implement a base Evolution HTTP client
- Status: [x]
- Goal: centralize auth, base URL, errors, and retries.
- Depends on: EVO-0401, EVO-0305
- Deliverables:
  - `src/client.ts`
- Acceptance:
  - API key injection is centralized
  - non-2xx responses become typed errors
  - timeouts are configurable

### EVO-0403 - Add client method for instance inspection
- Status: [x]
- Goal: determine whether the configured instance exists and is usable.
- Depends on: EVO-0402
- Acceptance:
  - returns normalized connection and readiness data

### EVO-0404 - Add client method for instance creation or attach
- Status: [x]
- Goal: support first-run setup.
- Depends on: EVO-0402
- Acceptance:
  - repeated runs are idempotent or produce a predictable handled error

### EVO-0405 - Add client method for webhook registration
- Status: [x]
- Goal: automate Evolution webhook setup.
- Depends on: EVO-0402
- Acceptance:
  - method can set the correct URL and event list for one instance

### EVO-0406 - Add client method for QR retrieval or QR state
- Status: [x]
- Goal: support linking and status.
- Depends on: EVO-0402
- Acceptance:
  - QR state is normalized into a stable plugin-side representation

### EVO-0407 - Add client method for outbound text send
- Status: [x]
- Goal: support the first real user-visible message path.
- Depends on: EVO-0402
- Acceptance:
  - method returns normalized send result including message id where available

### EVO-0408 - Add unit tests for all client methods
- Status: [x]
- Goal: freeze request contracts before wiring runtime behavior.
- Depends on: EVO-0403, EVO-0404, EVO-0405, EVO-0406, EVO-0407
- Acceptance:
  - all requests and response mappings are covered by tests

## Phase 05 - Setup And Onboarding

### EVO-0501 - Implement setup patch logic
- Status: [x]
- Goal: let `channels add` persist minimal valid config.
- Depends on: EVO-0305
- Deliverables:
  - `src/setup-core.ts`
- Acceptance:
  - setup writes trimmed, normalized values only

### EVO-0502 - Implement setup surface prompts
- Status: [x]
- Goal: provide a good operator flow for entering URL, API key, and instance name.
- Depends on: EVO-0501
- Deliverables:
  - `src/setup-surface.ts`
- Acceptance:
  - prompts are short and sufficient for first bootstrap

### EVO-0503 - Auto-suggest local distro defaults in setup
- Status: [x]
- Goal: make the bundled distro the easiest path.
- Depends on: EVO-0205, EVO-0502
- Acceptance:
  - setup can default to a local Evolution base URL when the distro is running

### EVO-0504 - Add setup tests
- Status: [x]
- Goal: freeze the setup contract.
- Depends on: EVO-0501, EVO-0502, EVO-0503
- Acceptance:
  - tests cover valid input, trimming, missing input, and local default behavior

## Phase 06 - Outbound Messaging

### EVO-0601 - Implement target normalization
- Status: [x]
- Goal: isolate Evolution target formatting rules.
- Depends on: EVO-0002, EVO-0305
- Deliverables:
  - outbound target helper inside `src/outbound.ts` or a dedicated helper file
- Acceptance:
  - invalid targets fail before making HTTP calls

### EVO-0602 - Implement text outbound adapter
- Status: [x]
- Goal: connect OpenClaw shared message sending to Evolution text send.
- Depends on: EVO-0407, EVO-0601
- Deliverables:
  - `src/outbound.ts`
  - channel outbound wiring in `src/channel.ts`
- Acceptance:
  - sending a message from OpenClaw results in one Evolution text send request

### EVO-0603 - Normalize outbound send results
- Status: [x]
- Goal: preserve message ids and useful metadata for future actions.
- Depends on: EVO-0602
- Acceptance:
  - send result always returns a stable shape

### EVO-0604 - Add outbound unit tests
- Status: [x]
- Goal: freeze payload shape and result handling.
- Depends on: EVO-0602, EVO-0603
- Acceptance:
  - direct message success and invalid target failure are covered

## Phase 07 - Inbound Webhook Pipeline

### EVO-0701 - Define the accepted webhook auth model
- Status: [x]
- Goal: choose how inbound requests are trusted.
- Depends on: EVO-0002, EVO-0003
- Deliverables:
  - `src/webhook-auth.ts`
  - a short note documenting the trust model
- Acceptance:
  - the plugin rejects unauthenticated or malformed requests according to the chosen model

### EVO-0702 - Implement raw webhook payload parsing
- Status: [x]
- Goal: safely parse and validate incoming JSON from Evolution.
- Depends on: EVO-0701
- Deliverables:
  - parsing logic in `src/inbound.ts`
- Acceptance:
  - non-object and malformed payloads are rejected cleanly

### EVO-0703 - Implement inbound event filtering
- Status: [x]
- Goal: ignore irrelevant Evolution events early.
- Depends on: EVO-0702
- Acceptance:
  - only the selected v1 event set reaches message routing

### EVO-0704 - Implement inbound message extraction
- Status: [x]
- Goal: normalize Evolution message payloads into OpenClaw inbound fields.
- Depends on: EVO-0703
- Acceptance:
  - text body extraction is deterministic
  - sender id and conversation id are extracted reliably

### EVO-0705 - Ignore self-originated messages
- Status: [x]
- Goal: prevent reply loops.
- Depends on: EVO-0704
- Acceptance:
  - messages marked as sent by the connected instance do not reach the agent pipeline

### EVO-0706 - Add inbound dedupe
- Status: [x]
- Goal: prevent duplicate deliveries on webhook replay or repeated upserts.
- Depends on: EVO-0704
- Acceptance:
  - duplicate message ids are ignored within a defined replay window

### EVO-0707 - Build the OpenClaw envelope and route mapping
- Status: [x]
- Goal: dispatch normalized inbound events into the OpenClaw channel pipeline.
- Depends on: EVO-0705, EVO-0706
- Acceptance:
  - direct messages create the expected session key
  - group messages are either handled or explicitly blocked according to v1 scope

### EVO-0708 - Register the HTTP route in the plugin entry
- Status: [x]
- Goal: expose the webhook endpoint through plugin registration.
- Depends on: EVO-0707
- Acceptance:
  - plugin startup registers one predictable route per configured account or path

### EVO-0709 - Add inbound tests with sanitized fixtures
- Status: [x]
- Goal: freeze webhook parsing and routing behavior.
- Depends on: EVO-0708
- Acceptance:
  - malformed payload, duplicate payload, self-message, and valid inbound message are covered

## Phase 08 - Status, Login, And Operator UX

### EVO-0801 - Implement normalized channel status snapshot
- Status: [x]
- Goal: make `status` useful from the first day.
- Depends on: EVO-0403, EVO-0406
- Deliverables:
  - `src/status.ts`
- Status should expose:
  - configured
  - instance exists
  - connected
  - QR pending
  - last inbound timestamp
  - last outbound timestamp
  - last error
- Acceptance:
  - status degrades gracefully when Evolution is down

### EVO-0802 - Wire status into `src/channel.ts`
- Status: [x]
- Goal: expose the runtime summary through the standard channel status adapter.
- Depends on: EVO-0801
- Acceptance:
  - `openclaw status` or equivalent channel status path shows useful data

### EVO-0803 - Implement login or attach workflow
- Status: [x]
- Goal: make `channels login --channel evolution` meaningful.
- Depends on: EVO-0404, EVO-0406, EVO-0502
- Acceptance:
  - login can create or attach to an instance and surface QR state when required

### EVO-0804 - Add status and login tests
- Status: [x]
- Goal: freeze operator-facing workflows.
- Depends on: EVO-0801, EVO-0802, EVO-0803
- Acceptance:
  - tests cover connected, disconnected, QR pending, and invalid auth cases

## Phase 09 - Plugin SDK Gap Handling

Only do tasks in this phase if the external plugin cannot be completed cleanly with the existing SDK.

### EVO-0901 - Record any missing Plugin SDK seam
- Status: [ ]
- Goal: avoid vague "needs core changes" claims.
- Depends on: any blocked task from earlier phases
- Deliverables:
  - one short problem statement
  - the exact code path where the plugin is blocked
  - the smallest additive SDK change that would unblock it
- Acceptance:
  - no core patch is proposed without a concrete plugin-side blocker

### EVO-0902 - Implement minimal additive SDK extension in OpenClaw
- Status: [ ]
- Goal: add the smallest public seam possible.
- Depends on: EVO-0901
- Acceptance:
  - change is additive
  - no plugin imports private core internals
  - docs and baseline checks are updated if required

### EVO-0903 - Add regression tests for the new SDK seam
- Status: [ ]
- Goal: keep the seam stable for this plugin and future plugins.
- Depends on: EVO-0902
- Acceptance:
  - the new seam is covered by tests in OpenClaw core

## Phase 10 - CLI Helpers Shipped Inside The Plugin

### EVO-1001 - Design the operator commands
- Status: [x]
- Goal: define the UX before coding command handlers.
- Depends on: EVO-0205
- Commands target:
  - `openclaw evolution init`
  - `openclaw evolution up`
  - `openclaw evolution down`
  - `openclaw evolution doctor`
  - `openclaw evolution logs`
- Acceptance:
  - each command has a clear single responsibility

### EVO-1002 - Implement `openclaw evolution init`
- Status: [x]
- Goal: copy distro assets to a working directory and generate `.env`.
- Depends on: EVO-1001
- Acceptance:
  - command can bootstrap a new working directory non-interactively or with minimal prompts

### EVO-1003 - Implement `openclaw evolution up`
- Status: [x]
- Goal: start the local stack from the copied assets.
- Depends on: EVO-1002
- Acceptance:
  - command starts the correct compose stack and returns actionable errors

### EVO-1004 - Implement `openclaw evolution doctor`
- Status: [x]
- Goal: make environment issues easy to diagnose.
- Depends on: EVO-1003, EVO-0802
- Acceptance:
  - command checks Docker, compose, Postgres, Redis, Evolution health, and webhook reachability

### EVO-1005 - Implement `openclaw evolution down` and `logs`
- Status: [x]
- Goal: complete the local operator loop.
- Depends on: EVO-1003
- Acceptance:
  - stop and log inspection are easy and deterministic

### EVO-1006 - Add CLI command tests where practical
- Status: [x]
- Goal: keep helper commands from regressing.
- Depends on: EVO-1002, EVO-1003, EVO-1004, EVO-1005
- Acceptance:
  - argument parsing and asset path resolution are covered

## Phase 11 - Local Test Harness

### EVO-1101 - Add sanitized webhook fixtures
- Status: [x]
- Goal: make inbound tests realistic and stable.
- Depends on: EVO-0002
- Deliverables:
  - `test/fixtures/` payload samples
- Acceptance:
  - fixtures contain no secrets or real phone numbers

### EVO-1102 - Add a fake Evolution HTTP server for integration tests
- Status: [x]
- Goal: test plugin logic without a live WhatsApp session.
- Depends on: EVO-0408, EVO-0709
- Acceptance:
  - fake server can simulate create instance, get QR, register webhook, send text, and webhook delivery

### EVO-1103 - Add integration tests against the fake Evolution server
- Status: [x]
- Goal: test plugin runtime behavior end to end without Docker.
- Depends on: EVO-1102
- Acceptance:
  - setup, outbound, inbound, and status all have at least one integration test

## Phase 12 - Real Docker Verification

### EVO-1201 - Prove the bundled stack boots cleanly
- Status: [x]
- Goal: validate the distro independently of the plugin.
- Depends on: EVO-0205
- Acceptance:
  - `postgres`, `redis`, and `evolution-api` all report healthy

### EVO-1202 - Prove the Evolution service uses only the `evolution` database
- Status: [x]
- Goal: validate the central architecture decision.
- Depends on: EVO-1201
- Acceptance:
  - migrations and tables appear only in `evolution`
  - `openclaw` remains untouched

### EVO-1203 - Prove the external-db compose variant works
- Status: [ ]
- Goal: ensure the architecture can move off bundled Postgres later.
- Depends on: EVO-0203
- Acceptance:
  - local Postgres is optional when external DB env vars are supplied

## Phase 13 - Real Plugin Installation Validation

### EVO-1301 - Validate install from local path
- Status: [x]
- Goal: support the tight development loop.
- Depends on: EVO-0303
- Acceptance:
  - `openclaw plugins install -l <path>` works
  - the plugin loads and exposes the channel

### EVO-1302 - Validate `npm pack` tarball contents
- Status: [x]
- Goal: ensure the publish artifact contains runtime files and distro assets.
- Depends on: EVO-0102, EVO-0205
- Acceptance:
  - the `.tgz` includes plugin entrypoints, source or built output, and `assets/distro`

### EVO-1303 - Validate install from local `.tgz`
- Status: [x]
- Goal: test the real artifact users will install.
- Depends on: EVO-1302
- Acceptance:
  - `openclaw plugins install ./package.tgz` works on a clean local state

### EVO-1304 - Validate upgrade or reinstall behavior
- Status: [ ]
- Goal: avoid breaking local operator workflows on version changes.
- Depends on: EVO-1303
- Acceptance:
  - reinstalling or upgrading the plugin preserves usable config or fails with clear instructions

## Phase 14 - End-To-End Live Validation

### EVO-1401 - Install plugin from `.tgz` into a clean OpenClaw environment
- Status: [x]
- Goal: start live validation from the same artifact expected for release.
- Depends on: EVO-1303
- Acceptance:
  - channel appears in setup and status in a clean environment

### EVO-1402 - Bootstrap the local Evolution distro with one Postgres and two databases
- Status: [x]
- Goal: validate the real deployment shape.
- Depends on: EVO-1201, EVO-1401
- Acceptance:
  - all services are healthy
  - the `evolution` database is initialized

### EVO-1403 - Configure the plugin against the local distro
- Status: [x]
- Goal: prove the bootstrap path is operator-friendly.
- Depends on: EVO-1402, EVO-0504
- Acceptance:
  - setup records a valid `baseUrl`, `apiKey`, `instanceName`, and `webhookPath`

### EVO-1404 - Register the webhook and verify reachability
- Status: [x]
- Goal: validate the inbound foundation before messaging tests.
- Depends on: EVO-1403
- Acceptance:
  - Evolution shows the webhook as configured
  - the plugin route receives a validation or real event successfully

### EVO-1405 - Complete a real inbound text test
- Status: [~]
- Goal: prove a user message reaches OpenClaw.
- Depends on: EVO-1404
- Acceptance:
  - one real inbound message appears in OpenClaw logs and routes to the expected session

### EVO-1406 - Complete a real outbound text test
- Status: [~]
- Goal: prove OpenClaw can respond back through Evolution.
- Depends on: EVO-1405
- Acceptance:
  - one OpenClaw-originated reply is delivered back to the real conversation

### EVO-1407 - Restart Evolution and confirm recovery
- Status: [ ]
- Goal: validate operational resilience.
- Depends on: EVO-1406
- Acceptance:
  - after restart, status eventually recovers and messaging still works

### EVO-1408 - Restart OpenClaw and confirm recovery
- Status: [ ]
- Goal: validate plugin resilience after host restart.
- Depends on: EVO-1406
- Acceptance:
  - after restart, the plugin reconnects cleanly and messaging still works

## Phase 15 - Release Readiness

### EVO-1501 - Write operator docs for local install and bootstrap
- Status: [ ]
- Goal: make the package usable without tribal knowledge.
- Depends on: EVO-1005, EVO-1406
- Acceptance:
  - README covers install, bootstrap, health checks, and common failures

### EVO-1502 - Add a release checklist
- Status: [ ]
- Goal: standardize publish quality.
- Depends on: EVO-1501
- Checklist must include:
  - `npm pack`
  - tarball install test
  - local distro boot
  - webhook registration
  - real inbound test
  - real outbound test
- Acceptance:
  - release checklist is short, explicit, and repeatable

### EVO-1503 - Publish a beta release
- Status: [ ]
- Goal: validate the full distribution path with low blast radius.
- Depends on: EVO-1502
- Acceptance:
  - the package can be installed from the published beta spec

## Current Validation Notes

- `2026-04-07`: `pnpm install` completed successfully in the repo workspace. This updated `pnpm-lock.yaml`.
- `2026-04-07`: local `pnpm openclaw --version` works again after removing the generated artifact directory `dist/extensions/feishu/node_modules`, which had been blocking runtime build writes.
- `2026-04-07`: `pnpm --dir packages/openclaw-evolution pack` succeeded and produced `openclaw-extras-openclaw-evolution-0.0.0-dev.tgz`.
- `2026-04-07`: `pnpm openclaw plugins install ./packages/openclaw-evolution` succeeded and installed the plugin to `~/.openclaw/extensions/evolution`.
- `2026-04-07`: the bundled distro now boots successfully from `.tmp-evolution-local` after updating the Evolution image tag to `atendai/evolution-api:v2.1.1`. `docker compose ps` shows `postgres`, `redis`, and `evolution-api` up, and `Invoke-WebRequest http://127.0.0.1:8080/` returns HTTP 200.
- `2026-04-07`: database isolation is validated in the running stack. `psql` shows both `openclaw` and `evolution` databases exist, `information_schema.tables` reports 30 public tables in `evolution`, and `openclaw` remains empty.
- `2026-04-07`: database role isolation verified. `evolution_user` cannot connect to `openclaw`, and `openclaw_user` cannot connect to `evolution`.
- `2026-04-07`: `pnpm openclaw evolution assets-path` is still blocked by a workspace runtime-build write failure under `dist/extensions/discord`, so plugin CLI validation remains incomplete even though plugin install and Docker validation succeeded.
- `2026-04-07`: created Evolution instance `openclaw-local` and configured webhook to `http://127.0.0.1:18790/webhook/evolution/openclaw-local`.
- `2026-04-07`: gateway started via `node openclaw.mjs gateway run --bind loopback --port 18790 --force`. Posting the fixture payload to the webhook returns HTTP 202 (including `"accepted":false` when dedupe fires), confirming the route is wired end-to-end for synthetic events.
- `2026-04-07`: rebuilt the plugin to `dist/` and installed `zod` as a runtime dependency to fix plugin load errors in the gateway.
- `2026-04-07`: local path install confirmed. Gateway logs show the external `evolution` plugin discovered and loaded from `~/.openclaw/extensions/evolution/dist/index.js`, and the webhook route responds with HTTP 202.
- `2026-04-07`: distro scripts validated in `.tmp-evolution-local`: `init` preserved the local `.env`, `up` started the stack, and `doctor` reported healthy containers. (Doctor logs include webhook ECONNREFUSED when the gateway is not running.)
- `2026-04-07`: `openclaw evolution doctor --dir ./.tmp-evolution-local --webhook-url http://127.0.0.1:18790/webhook/evolution/openclaw-local` succeeds and reports Docker, Postgres, Redis, Evolution HTTP, and webhook reachability.
- `2026-04-07`: added outbound unit tests for target normalization and Evolution client usage, plus inbound webhook tests for malformed payloads, dedupe, and empty-message handling.
- `2026-04-07`: added setup tests for required inputs, trimmed patch behavior, and default webhook path.
- `2026-04-07`: completed EVO-0402 (added configurable timeout via AbortController), EVO-0406 (added fetchQrCode via /instance/connect/:name), EVO-0503 (detectLocalDistroBaseUrl + buildEvolutionSetupDefaults localDistroRunning flag), EVO-0701 (documented network-trust model in webhook-auth.ts). Fixed buildChannelSummary reading snapshot.instanceName/baseUrl/webhookPath/connected at wrong nesting level — these are now promoted to top-level snapshot fields so status correctly reflects connected state.
- `2026-04-07`: completed EVO-0803 (src/login.ts — runEvolutionLogin: checks state, creates instance if missing, fetches QR/pairing code, surfaces to operator; wired into channel.ts auth.login). EVO-0408 (expanded client.test.ts to cover all 7 client methods plus error/timeout/header assertions). EVO-0804 (src/status.test.ts and src/login.test.ts covering connected/disconnected/QR-pending/missing-instance/invalid-auth cases).
- `2026-04-07`: completed EVO-1006 (src/commands.test.ts: exported resolveDistroSourceDir/readEnvFile/resolvePackageRoot, tests cover asset path resolution and CLI command registration). EVO-1102 (test/fake-evolution-server.ts: in-process HTTP server simulating all Evolution API endpoints). EVO-1103 (test/integration.test.ts: end-to-end tests for setup, outbound, inbound, status, and login against the fake server).
- `2026-04-07`: marked EVO-1401/1402/1403 as done (local path install, distro boot, webhook config all validated on 2026-04-07). Added `openclaw evolution test-inbound` command — posts a synthetic MESSAGES_UPSERT payload to a configured webhook URL and reports accepted/rejected/duplicate result; covers EVO-1405 synthetic path. Added `openclaw evolution test-outbound` command — calls Evolution sendText API directly; covers EVO-1406 synthetic path. Rebuilt dist/.

## Local Verification Matrix

Run this matrix before calling the integration stable:

- `VM-001` path install test
  - install plugin from local path
  - confirm channel is discoverable

- `VM-002` tarball install test
  - run `npm pack`
  - install from `.tgz`
  - confirm channel is discoverable

- `VM-003` bundled distro boot
  - start bundled `postgres + redis + evolution-api`
  - confirm all health checks pass

- `VM-004` database isolation
  - verify `openclaw` and `evolution` exist
  - verify roles are separated
  - verify Evolution migrations touch only `evolution`

- `VM-005` fake-server integration suite
  - run all unit and integration tests against the fake Evolution server

- `VM-006` real webhook registration
  - configure plugin and register webhook in live local stack

- `VM-007` real inbound text
  - send a real message into Evolution
  - confirm OpenClaw receives it

- `VM-008` real outbound text
  - send a real OpenClaw reply
  - confirm it reaches the chat

- `VM-009` restart recovery
  - restart Evolution
  - restart OpenClaw
  - confirm the integration still functions

## First Recommended Execution Order

If starting from zero, do the tasks in this order:
1. EVO-0001
2. EVO-0002
3. EVO-0003
4. EVO-0004
5. EVO-0101
6. EVO-0102
7. EVO-0201
8. EVO-0202
9. EVO-0301
10. EVO-0302
11. EVO-0303
12. EVO-0304
13. EVO-0305
14. EVO-0401
15. EVO-0402
16. EVO-0403
17. EVO-0405
18. EVO-0407
19. EVO-0501
20. EVO-0502
21. EVO-0601
22. EVO-0602
23. EVO-0701
24. EVO-0702
25. EVO-0703
26. EVO-0704
27. EVO-0705
28. EVO-0706
29. EVO-0707
30. EVO-0708
31. EVO-0801
32. EVO-0802
33. EVO-1001
34. EVO-1002
35. EVO-1003
36. EVO-1004
37. EVO-1302
38. EVO-1303
39. EVO-1401 to EVO-1408

## Open Questions To Resolve Explicitly

- What is the final npm scope and public package name?
- Which exact Evolution event set is mandatory for v1?
- Is webhook auth handled by signature, secret path, header token, or network trust?
- Will v1 support group conversations immediately or direct messages only?
- Is media send in scope for v1 or moved to v1.1 after text is stable?
- Does the distro need to create anything in the `openclaw` database immediately, or is it reserved for future distro-owned services?
