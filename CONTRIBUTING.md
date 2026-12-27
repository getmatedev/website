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

## Content and runtime changes

- Keep the getting-started page focused on the installed CLI workflow.
- Verify Mate examples against the language sources and fixtures in the Mate repository.
- Align displayed runtime versions with the packages used by the playground.
- Exercise compile/preview interaction when changing runtime dependencies.
- Keep source, release, documentation, and reporting links current.
- Use conventional PR titles and include `## Summary` and `## Test Plan`.

Website/documentation reports belong here. Link compiler defects to
[Mate](https://github.com/getmatedev/mate/issues) and starter defects to
[Templates](https://github.com/getmatedev/templates/issues).
