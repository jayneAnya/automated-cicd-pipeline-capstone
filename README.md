# Release Checklist: Automated CI/CD Pipeline

[![CI](https://github.com/jayneAnya/automated-cicd-pipeline-capstone/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jayneAnya/automated-cicd-pipeline-capstone/actions/workflows/ci.yml)
[![CD](https://github.com/jayneAnya/automated-cicd-pipeline-capstone/actions/workflows/cd.yml/badge.svg)](https://github.com/jayneAnya/automated-cicd-pipeline-capstone/actions/workflows/cd.yml)

A small React app for tracking whether a release is ready to ship, delivered by a GitHub Actions pipeline. Every change is linted, tested, audited and built. Changes that reach `main` are deployed to staging, tested there, and released to production after a manual approval.

**Live sites:** [Production](https://helpful-palmier-bb91a8.netlify.app) · [Staging](https://staging--helpful-palmier-bb91a8.netlify.app)

## Pipeline architecture

```mermaid
flowchart LR
  A[Push or pull request] --> L[Lint]
  A --> U[Unit tests]
  A --> S[Security audit]
  A --> B[Build and bundle size]
  B --> E[E2E tests on local server]
  L & U & S & E --> G{CI passed on main?}
  G -->|yes| ST[Deploy to staging and run all E2E tests]
  ST --> AP{Manual approval}
  AP -->|approved| P[Deploy to production and run smoke test]
```

| Workflow | Runs when | What it does |
| --- | --- | --- |
| [`ci.yml`](.github/workflows/ci.yml) | Push to `main`, any pull request, or manually | Lint, unit tests with coverage, `npm audit`, build, bundle size check, E2E tests |
| [`cd.yml`](.github/workflows/cd.yml) | CI succeeds on `main` | Deploys to staging, then to production |
| [`deploy.yml`](.github/workflows/deploy.yml) | Called by `cd.yml` | Builds, deploys to Netlify and tests the live site for one environment |

How it works:

- **Caching:** `actions/cache` stores `node_modules` and the Playwright browser, keyed on `package-lock.json`.
- **Concurrency:** a new commit cancels the CI run it replaces. Deployments to the same environment never overlap and are never cut off halfway.
- **Quality gates:** CI fails if test coverage drops below 80%, a dependency has a high or critical vulnerability, or the gzipped bundle exceeds 80 KB of JavaScript or 10 KB of CSS.
- **Deployment checks:** the app shows its environment and commit in the footer. Tests against staging and production compare both with what was just deployed, so a stale or misconfigured release fails.
- **Separate builds:** each environment has its own build, because Vite writes environment settings into the bundle at build time.

## Triggering the workflows

- **CI only:** open a pull request.
- **CI and CD:** push or merge to `main`, or go to **Actions → CI → Run workflow** and choose `main`.
- **Approving production:** open the waiting run under **Actions → CD**, select **Review deployments**, tick **production** and approve.

## Environments and secrets

Both environments, `staging` and `production`, are defined under **Settings → Environments**. Production requires a reviewer.

| Name | Kind | Defined on | Value |
| --- | --- | --- | --- |
| `NETLIFY_AUTH_TOKEN` | Secret | Each environment | Netlify personal access token |
| `NETLIFY_SITE_ID` | Variable | Repository | Netlify project ID |
| `APP_URL` | Variable | Each environment | Staging: `https://staging--<site>.netlify.app`<br>Production: `https://<site>.netlify.app` |

The token is available only to deployment jobs. CI and pull requests never receive it.

## Evidence of successful runs

These runs took commit `32894a7` from push to production: [CI run](https://github.com/jayneAnya/automated-cicd-pipeline-capstone/actions/runs/52286233709) and [CD run](https://github.com/jayneAnya/automated-cicd-pipeline-capstone/actions/runs/52286363058).

**CI: all five jobs passed**

![CI run with lint, unit tests, security audit, build and E2E tests passed](docs/evidence/3-ci-success.png)

**CD: staging deployed, production waiting for manual approval**

![CD run paused with a request to review the production deployment](docs/evidence/1-approval.png)

**CD: production deployed after approval**

![CD run with staging and production both passed](docs/evidence/2-cd-success.png)

**The live production site**

![Release Checklist app showing environment production and commit 32894a7](docs/evidence/4-live-site.png)

**Status badges**

![README on GitHub with the CI and CD badges passing](docs/evidence/5-readme-badges.png)

## Running locally

Requires Node.js 22.22.2 or later in the 22.x series.

```bash
npm ci
npm run dev                       # development server

npm run lint
npm run test:coverage             # unit tests
npm run build && npm run size     # production build and size check
npx playwright install chromium   # first time only
npm run test:e2e                  # E2E tests against the build in dist/
```
