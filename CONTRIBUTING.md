# Contributing

Website contributions are provided under the repository MIT license.

## Development

Use Bun 1.3.13 or newer and Node.js 22.

```bash
bun install
bun run dev
```

Before submitting changes, verify the production site and browser routes:

```bash
bun run test:examples
bun run build
bun run test:e2e
```

CI also builds the repository Dockerfile and runs the browser suite against the
container. Dokploy deploys merges to `main`, so wait for the PR checks before
merging and verify the deployed URL afterward.

See `playwright.config.ts` for the test server setup. Report the website revision,
Mate/playground dependency versions, browser, and failing URL with test results.

To exercise browser behavior against an already running dev server or a deployed
site, set an explicit URL. This mode connects to that server without starting the
build/preview command:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:4321 bun run test:e2e
```

Development-server results complement the production build/preview gate. When
testing a locally assembled runtime candidate, record that override explicitly;
it is separate evidence from testing packages downloaded unchanged from npm.

## Release policy

Website releases use Git tags and GitHub release notes as their version history.
The private `package.json` keeps the fixed `0.0.0-development` placeholder, while
`CHANGELOG.md` retains historical entries through v1.1.2. Current release notes
are available in [GitHub Releases](https://github.com/getmatedev/website/releases).

The Release workflow runs on pushes to `main` or a manual dispatch on `main`.
Its explicit semantic-release plugin list analyzes conventional commits, generates
release notes, and publishes to GitHub. It does not publish an npm package or
push generated source commits, so it works with `main` requiring pull requests
using the built-in `GITHUB_TOKEN`.

For a release change:

1. Run `bun install --frozen-lockfile` and `CI=1 bun run test:e2e` locally.
2. Require the PR's Build and E2E check, including its Docker browser suite, to pass.
3. Merge the PR, then verify the Release run and the tag's commit against merged `main`.
4. Verify that the published GitHub release contains the expected version and notes.
5. After Dokploy deploys, run `PLAYWRIGHT_BASE_URL=https://getmate.dev CI=1 bun run test:e2e`.

The website release version is independent of the Mate runtime version displayed
on the site, which comes from the pinned runtime dependencies.

## Content and runtime changes

- Keep the getting-started page focused on the installed CLI workflow.
- Verify Mate examples against the language sources and fixtures in the Mate repository.
- Keep snippet-guide sources in `src/examples/snippets.mjs`; the guide and compiler
  tests use the same strings. Extend the browser suite when changing runnable examples.
- Keep manifest-guide sources in `src/examples/manifest.mjs`; the built excerpt and
  tests use the real public compiler. Verify invalid-source recovery and mobile
  inspection through `/playground?view=manifest` when changing that guide.
- Align displayed runtime versions with the packages used by the playground.
- Keep check-guide sources in `src/examples/check.mjs`; the build and examples tests
  use the real public checker. Verify coded Unicode ranges, keyboard navigation,
  invalid-source recovery and mobile layouts through `/docs/check` and Playground.
- The project-report example is a fixed documentation fixture, not a JS discovery
  API. `tests/project-check.test.mjs` writes its shared tree to a temporary directory
  and compares the displayed aggregate with the published native CLI, including
  exclusions and empty-project exits. Build-time file facts use the real WASM checker.
- Exercise compile/preview interaction when changing runtime dependencies.
- Keep graph-guide sources in `src/examples/graph.mjs`; build-time JSON and edge
  tables must come from the public compiler. Verify exact native/WASM equality,
  snapshot identity and invalid-source diagnostics in `tests/graph.test.mjs`, and
  exercise keyboard disclosure and mobile overflow in the graph browser suite.
- Keep source, release, documentation, and reporting links current.
- Keep repair-plan examples in `src/examples/repair-plans.mjs`. Display actual
  compiler reports/alternatives, verify native equality and label manually chosen
  corrections explicitly. Check their validity separately from plan availability,
  and cover statuses, keyboard disclosure and mobile layouts in browser tests.
- The skills guide reads its catalog and complete Markdown from the public compiler.
  Verify exact release identity and native/WASM equality in `tests/skills.test.mjs`,
  compile the embedded language examples, and test keyboard disclosure/mobile layout.
  The build must reject development or mismatched guidance metadata.
- Use conventional PR titles and include `## Summary` and `## Test Plan`.

Website/documentation reports belong here. Link compiler defects to
[Mate](https://github.com/getmatedev/mate/issues) and starter defects to
[Templates](https://github.com/getmatedev/templates/issues).
