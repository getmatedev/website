<p align="center">
  <img src="./public/mate-logo.png" alt="Mate logo" width="220" />
</p>

# Mate Website

Official Mate website, built with Astro.

Source is licensed under [MIT](LICENSE). See [CONTRIBUTING.md](CONTRIBUTING.md)
for setup, verification, and reporting guidance.

## Local Development

```bash
bun install
bun run dev
```

## Scripts

- `bun run dev`: starts the development server
- `bun run build`: builds the production site
- `bun run preview`: previews the production build
- `bun run test:examples`: compiles the displayed snippet examples with the installed public runtime
- `bun run test:e2e`: runs Playwright E2E tests

## Website releases

Website versions are recorded in Git tags and
[GitHub Releases](https://github.com/getmatedev/website/releases). The private
package manifest uses `0.0.0-development`; it is not the deployed release version.

After a reviewed PR merges to `main`, the existing Release workflow calculates
the next version from conventional commits and publishes its tag and release notes.
Release automation does not commit version or changelog updates to protected
`main`. The committed [changelog](CHANGELOG.md) preserves the earlier release history.
See [the release policy](CONTRIBUTING.md#release-policy) for verification steps.

## Documentation navigation

The header's **Docs** link is visible on desktop and mobile. It and the homepage's
**Read the Docs** button open [the documentation index](https://getmate.dev/docs),
which links to Get Started and Snippet composition. The Docs navigation remains
active throughout `/docs/*`. Browser tests cover these paths at desktop, tablet
and mobile widths.

## Runtime Compatibility

The website package version is separate from the Mate runtime version used by the
playground. Runtime dependencies, examples, and displayed versions must describe
the same compatible artifact set.

Follow [the latest-publication rollout](https://github.com/getmatedev/mate/issues/129)
for release verification and [website issues](https://github.com/getmatedev/website/issues/new/choose)
for documentation or hosted-playground integration reports.

### Published runtime and deployment

The website uses the public Mate and Playground `0.11.0` package set from latest. Internal
Mate dependencies are pinned by those packages, and the website lockfile records
the matching highlighter, grammar, compiler, and Vite plugin versions.

The existing CI verifies both the Astro production preview and the Docker image
used by Dokploy. The image builds with Node.js 22 and Bun 1.3.13 using the frozen
Bun lockfile. Dokploy deploys merges to `main`; after deployment, verify the public
site with `PLAYWRIGHT_BASE_URL=https://getmate.dev bun run test:e2e`.

The [snippet composition guide](https://getmate.dev/docs/snippets) shares its displayed
sources with compiler tests in `src/examples/snippets.mjs`. Browser tests follow its
playground link, exercise shared reactive captures and editing, and check mobile access.
