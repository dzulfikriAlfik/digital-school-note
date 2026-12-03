<!--
PR title must follow Conventional Commits, e.g. `feat: add note pagination`.
This repo uses rebase-and-merge: every commit in this PR lands on `main` as-is,
so keep each commit one logical unit with a Conventional Commit message.
-->

## What

<!-- What changes, in one or two sentences. -->

## Why

<!-- The problem this solves or the decision it implements. -->

## How to test

<!-- Exact commands or steps, and the expected result. -->

## Checklist

- [ ] Each commit is one logical unit with a Conventional Commit message
- [ ] No `any`, no magic values, explicit parameter and return types
- [ ] JSDoc on every new or changed function
- [ ] New service methods have unit tests; new endpoints have integration tests
- [ ] User-facing strings use i18n keys (`ja` and `en`)
- [ ] No secrets, tokens or PII in code, logs or test fixtures
- [ ] New dependencies reviewed (`npm audit` clean, install scripts decided in `allowScripts`)
- [ ] Docs updated where behavior or setup changed