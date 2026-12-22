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
- `bun run test:e2e`: runs Playwright E2E tests

## Public Alpha

The website package version is separate from the Mate runtime version used by the
playground. Runtime dependencies, examples, and displayed versions must describe
the same compatible artifact set.

Follow [the cross-repository coordinator](https://github.com/getmatedev/mate/issues/102)
for release readiness and [website issues](https://github.com/getmatedev/website/issues/new/choose)
for documentation or hosted-playground integration reports.
