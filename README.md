# Continuous Deployment with Staging and Production Gates

This repository includes a GitHub Actions Continuous Deployment pipeline (`.github/workflows/cd.yml`).

## Deployment Pipeline Overview

1. **Staging Deployment (`staging` job):**
   - Triggered automatically on push to `main`.
   - Uses `staging` GitHub Environment.
   - Secure deployment using encrypted secrets.
   - Performs post-deployment health check verification.
   - Automatically executes rollback on health check failure.

2. **Production Deployment (`production` job):**
   - Depends on successful completion of `staging` deployment.
   - Target environment `production` protected by GitHub Actions environment approval gates (requiring maintainer approval sign-off).
   - Secure deployment using encrypted secrets.
   - Performs post-deployment health check verification.
   - Automatically executes rollback on health check failure.

## Continuous Integration Pipeline

This repository includes a GitHub Actions Continuous Integration workflow (`.github/workflows/ci.yml`) triggered on pull requests targeting `main` and pushes to feature branches.

### Parallel CI Jobs

1. **Lint, Format & Type Check (`lint` job):**
   - Validates GitHub Actions workflow YAML files.
   - Runs project linting, formatting checks, and TypeScript type checks when configured.
2. **Unit Tests (`test` job):**
   - Installs cached dependencies and executes the unit test suite (`npm test`).
3. **Build Verification (`build` job):**
   - Installs cached dependencies and verifies the production build (`npm run build`).

All CI jobs run on `ubuntu-latest` with a 10-minute timeout, use `actions/cache@v4` for dependency caching, require no secrets (safe for fork pull requests), and report status checks to block merges on failure when configured as required checks in branch protection.
