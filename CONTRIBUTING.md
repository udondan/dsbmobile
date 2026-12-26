# Contributing

## Setup

Node, Bun and the workflow linters are pinned in `mise.toml`. Bun is the
package manager. Run commands with `mise run <task>`, so the pinned versions
are used. Use `bun` or `bunx` directly only when there is no task for it, and
never `npm` or `npx`.

For the git hooks you also need [qlty](https://docs.qlty.sh/cli/quickstart),
[jq](https://jqlang.org/download/) and [mise](https://mise.jdx.dev).

```sh
mise install
mise run install   # bun install --frozen-lockfile
mise run hooks
```

`mise run hooks` links every script of `.githooks/` into the hooks directory
shared by all worktrees. Run it again in the main checkout after a hook was
added. It installs one hook:

- pre-commit: the fast checks of CI: `typecheck`, `lint` and `format:check`,
  `qlty check --all` and the qlty smells that are new against `origin/main`.
  When the commit changes `.github/` or `mise.toml`, also actionlint and
  zizmor (offline) in the versions of `mise.toml`. Markdown is linted by the
  `markdownlint` qlty plugin, not by a separate step. The slow checks (tests,
  Docker, the live API) are left to CI.

Never bypass the hooks with `--no-verify`. If you used the old hook setup
(`core.hooksPath` set to `hooks/`), run `git config --unset core.hooksPath`
once; that setting switches off other git hooks.

| Command                     | What it does                                                  |
| --------------------------- | ------------------------------------------------------------- |
| `mise run build`            | Compiles TypeScript to `dist/`.                               |
| `mise run dev`              | Compiles on every change.                                     |
| `mise run test`             | Compiles, then runs the tests.                                |
| `mise run test:watch`       | Runs the tests on every change.                               |
| `mise run typecheck`        | Type-checks without writing files.                            |
| `mise run lint`             | Runs oxlint and ESLint. `mise run lint:fix` fixes the rest.   |
| `mise run lint:tools`       | Checks the MCP tool descriptions with Glama's TDQS checks.    |
| `mise run format`           | Formats with Prettier. `mise run format:check` only checks.   |
| `mise run inspect`          | Opens the MCP Inspector with the credentials from `.env`.     |
| `mise run cli -- <command>` | Runs the CLI with the credentials from `.env`.                |
| `mise run docker`           | Builds the image and adds it to a Docker MCP Toolkit profile. |

`mise run docker` is `docker-build` and `docker-register [profile]` (default
profile `dsbmobile`). The local `udondan/dsbmobile:latest` takes the place of
the public image, so the Docker MCP Toolkit runs the local build.
`docker pull udondan/dsbmobile` switches back.

## Tests

The tests run with vitest. The unit tests never call DSBmobile: they replace
the HTTP calls of axios with mocks and use the HTML fixtures in
`tests/fixtures/`. `tests/cli.test.ts` and `tests/shim.test.ts` use the
compiled `dist/`, which `mise run test` builds first.

```sh
mise run test
mise exec -- bunx vitest run tests/parser.test.ts                       # one file
mise exec -- bunx vitest run tests/parser.test.ts -t "parses plan date" # one test by name
```

`tests/api.integration.test.ts` calls the real DSBmobile API whenever
`DSB_USERNAME` and `DSB_PASSWORD` are set, and skips its tests otherwise. The
vitest config loads `.env`, so with credentials in `.env`, every test run calls
the live API, `mise run test` included. Keep the credentials out of `.env`, or
out of the environment, when you don't mean to call the API. To run only the
integration tests:

```sh
DSB_USERNAME=your_user DSB_PASSWORD=your_pass mise run test:integration
```

Every line of `src/` must be covered by the unit tests alone. With
`--coverage`, vitest fails below 100 %:

```sh
mise exec -- bun run test -- --coverage
```

On pull requests, Codecov also checks that at least 80 % of the changed lines
are covered and that the coverage of the project drops by at most 1 %.

## CI

Every job of `test.yml` waits for its turn in a queue (job `Queue`), because the
integration tests of all runs share one live DSBmobile account. Pushes to main
and pull requests from forks skip the queue, and they don't run the
integration tests.

On pull requests, the tests and the Docker job only run if the pull request
changes files listed in the `changes` filter of `.github/workflows/test.yml`.
When the code or the build starts to depend on another file, add it there, or
the tests are skipped. CI also lints the MCP tool descriptions, builds the
Docker image and lists its tools through the Docker MCP gateway, validates
`server.json`, and runs actionlint, zizmor and qlty, which fails on new code
smells compared to main.

CodeQL (`.github/workflows/codeql.yml`) runs from the Test workflow, one analysis
per language, each only when its `codeql-<language>` filter matches. The
`required` job covers it: a skipped analysis passes, and an analysis fails on an
open alert of severity `error` or of security severity high or above. Fix such
an alert, or dismiss a false positive on GitHub with its reason (for example
"used in tests"): a dismissed alert no longer blocks.

Node stays on the same major version as the base image of the `Dockerfile`, and
Bun on the version of the Bun image there. Change them together.

## Code style

- TypeScript in strict mode, target ES2022, modules `NodeNext`. Imports of
  local files use the `.js` extension.
- Prettier: semicolons, single quotes, trailing commas, 100 characters per
  line, 2 spaces. `mise run format:check` and the `prettier` qlty plugin check it.
- oxlint (`.oxlintrc.json`) with the recommended and type-checked rules of
  typescript-eslint and the unicorn rules it implements. ESLint
  (`eslint.config.js`) only runs the `eslint-plugin-unicorn` rules that oxlint
  doesn't have. Avoid abbreviations: `arguments_`, not `args`.
- Suppress a finding with `// oxlint-disable-next-line <plugin>/<rule>` or
  `// eslint-disable-next-line unicorn/<rule>`, depending on which tool reports it.
- Avoid `any`. Use `import type` for imports of types only.
- Use the `private` keyword, not `#` private fields.
- Use `async`/`await`, not `.then()` chains.
- Order imports: Node built-ins, other packages, then local files.

## Documentation

The README is in German; `SECURITY.md`, `DOCKERHUB.md` and this file are in
English. When you change commands, tools, options or environment variables,
update the README in the same pull request, and `SECURITY.md`,
`DOCKERHUB.md`, `docker-mcp.yml` and `server.json` where they describe them.

`DOCKERHUB.md` is the page of the image on Docker Hub (quick start,
variables, MCP tools, tags; at most 25,000 bytes, absolute links only). The
publish workflow sets it on every release.

## Commits

Commit messages and pull request titles follow
[Conventional Commits](https://www.conventionalcommits.org):

- `feat:` and `fix:` only for changes to the package that users get.
- `chore:` for tooling, CI, tests and development dependencies.
- `build(deps):` for updates of runtime dependencies (`dependencies` in
  `package.json`).
- `docs:` for documentation only.

Pull requests are merged by squash, with the pull request title as the commit
message, so the title must be a conventional commit.
`.github/workflows/pr-conventional-title.yml` checks the title.

## Releases

release-please builds `CHANGELOG.md` and the release from the conventional
commits on main, and keeps the versions in `server.json` in step with
`package.json`. Every Monday, `automerge-schedule.yml` updates the branch of
the open release pull request and turns on auto-merge for it.

A new release starts `publish.yml`. It publishes the npm package with
provenance, pushes the Docker image `udondan/dsbmobile` for amd64 and arm64
(tags `x.y.z`, `x.y`, `x` and `latest`) and signs it with cosign, and lists the
server in the MCP Registry as `io.github.udondan/dsbmobile`.
