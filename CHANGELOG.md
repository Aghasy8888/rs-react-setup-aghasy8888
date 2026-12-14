# Decision log — Character Catalog (Task 2)

## 2026-12-17 — GitHub Pages deploy

- **Did:** Cherry-picked `d3720c7` onto `routing_aghasy8888`: `deploy` script (`pnpm build && gh-pages -d dist`), `gh-pages` devDependency, and Vite `base: '/rs-react-setup-aghasy8888/'`. Regenerated `pnpm-lock.yaml` here because the lockfile from the other branch conflicted.
- **Options considered:** Reuse the GitHub Pages commit from `functional-components_aghasy8888`, or set up a new deploy target.
- **Decision & justification:** Cherry-pick that commit so this branch can be deployed the same way.
- **Concepts explained:** A cherry-pick copies one commit onto the current branch. The lockfile was regenerated with `pnpm install` instead of hand-merging the other branch's lockfile.
- **TODO:** Run `pnpm deploy` when the site should be published. App features (router, pages, tests) are still ahead.
