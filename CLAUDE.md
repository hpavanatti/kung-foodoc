# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`kung-foodoc` is a JSDoc 4 template (Bootstrap 5 + Handlebars), a fork of [steveush/foodoc](https://github.com/steveush/foodoc). It is not an application: JSDoc loads `template/publish.js` and calls `exports.publish()` after parsing the user's source files. The `files` field limits the npm package to `template/` (plus the `README.md`, `LICENSE` and `package.json` npm always includes).

Package manager is bun (`bun.lock` is the committed lockfile).

## Commands

```bash
bun run build            # grunt template: rebuilds template/ from src/
bun run lint             # eslint . (neostandard)
bun run lint:fix
bun run examples         # grunt all: see the warning below before running this
bun run examples:default # single target; also :inline, :logo-color, :collapse, :namespaced
```

`bun run examples` runs `clean:examples` first, which deletes the whole committed `examples/` directory before regenerating it, so a target that fails mid-run leaves you with a partially deleted `examples/`. It then runs all five jsdoc targets, four into `examples/` and `namespaced` into `.test/`. Prefer a single `examples:<target>` unless you really need all of them.

`bun run lint` currently fails on pre-existing errors in `src/utils/handlebarsHelper.js`. Run it before your change so you don't attribute those to yourself.

Publishing: `publish:public` (npmjs), `publish:private`, `publish:all`. `publish:private` guards on `$PRIVATE_REGISTRY` being set and fails if it is not; keep that guard, because `npm publish --registry=` with an empty value only warns and then falls back to the registry in `.npmrc` (npmjs.org), which would publish this unscoped package publicly. `.npmrc.local` is gitignored for registry tokens.

## Testing

There is no automated test suite and no `test` script, so there is no single test to run. Verification is by generating documentation and inspecting the output:

- `bun run examples:<target>` regenerates one example into `examples/<target>/`. Since `examples/` is committed, `git diff examples/` is the closest thing to a regression test.
- Every generated page embeds the generation date, so a diff always shows date churn on all files. Look past it for real markup changes.
- `bun run examples:namespaced` sends its output to the gitignored `.test/` instead of the tracked `examples/`, which makes it the convenient target for eyeballing output. It still rebuilds `template/` first, like every other target.

## Build pipeline: src/ is the source, template/ is the artifact

`template/` is generated output but it is also committed, because it is what gets published to npm and what `main` points at. Same for `examples/`.

- Never edit `template/` by hand. `grunt template` starts with `clean:template`, which deletes the whole directory.
- After changing anything in `src/`, run `bun run build` and commit the regenerated `template/` along with the source change.
- Code in `src/` cannot run in place. `src/utils/handlebarsHelper.js` does `require('../tmpl')`, which only resolves once the file sits at `template/utils/` and Grunt has compiled `template/tmpl.js`. Paths are written relative to the deployed layout.

What Grunt does, all driven by explicit file lists in `Gruntfile.js`:

| Source | Task | Output |
| --- | --- | --- |
| `src/tmpl/**/*.hbs` | `handlebars` | `template/tmpl.js` (precompiled, `tmpl` namespace) |
| `src/publish.js`, `src/conf.json`, 5 files from `src/utils/` | `copy:template` | `template/`, `template/utils/` |
| `src/static/js/*.js` | `uglify:template` | `template/static/js/template.min.js` |
| `src/static/css/*.css` | `cssmin:template` | `template/static/css/template.min.css` |
| bootstrap, jquery, clipboard, prism, lunr from `node_modules` | `copy:*`, `uglify:prism`, `cssmin:prism` | `template/static/` |

**A new file in `src/utils/`, `src/static/js/` or `src/static/css/` will be silently ignored unless you add it to the corresponding list in `Gruntfile.js`.** The `.hbs` glob is the only one that picks up new files automatically.

Handlebars naming: `processTemplateName` maps `src/tmpl/group/_partial.hbs` to `tmpl["group/partial"]`, stripping the leading underscore. Templates use `handlebars-layouts` (`{{#extend}}`, `{{#block}}`, `{{#content}}`), with `src/tmpl/site/_layout.hbs` as the base every page template extends.

## Runtime architecture

`src/publish.js` is the entry point and delegates to three phases in `src/utils/template.js`:

1. **configure** - patches the JSDoc 4 database, stores the raw data and tutorials, resolves output paths. Note that the user's `templates` options are *not* merged here: `exports.options` is built by a top-level `Object.assign` that runs when `template.js` is first required, so option resolution happens at module load, before `configure()`.
2. **postProcess** (`postProcessor.js`) - registration order matters and is fixed: readme (reserves `index.html`), modules (rewrites longnames of exported members), globals, doclets, sources, tutorials, lists. Then `process()` runs two enrichment loops over every doclet: the first computes display fields via `docletHelper.js`, the second computes `symbols` and `showAccessFilter` (it needs every doclet already registered so cross-references resolve). Finally `buildNavbar()`.
3. **publish** - copies static files, renders every page-kind doclet through `handlebarsHelper.render()`, writes HTML, then `lunrHelper.writeFilesSync()`.

Key points when working in these modules:

- **JSDoc 4 / Salty compat.** JSDoc 4 replaced TaffyDB with `@jsdoc/salty`, which lacks `insert` and `order`. `patchSaltyDb()` in `template.js` adds them. Data queries go through `template.find(spec, sort)`; anything else relying on TaffyDB APIs will need the same treatment.
- **`template.kinds`** classifies every doclet kind: `custom` (synthetic kinds the template invents: readme, global, source, tutorial, list), `pages` (gets its own HTML file), `symbols` (rendered as a child on a page), `global`. Most conditionals in the codebase branch on these lists.
- **Template resolution.** `handlebarsHelper.render()` picks `tmpl[doclet.kind]` and falls back to `tmpl.doclet`. The `symbol` helper picks `symbol/<kind>`, then `symbol/page`, then `symbol/inline`.
- **Search is built at generation time**, not in the browser. `lunrHelper.add()` is called per rendered page; the index and store are serialized to both `lunr-data.json` (AJAX over http) and `lunr-data.js` (`window.lunrData`, for `file://`). `src/static/js/lunr-search.js` only loads them on first search.
- **Handlebars helpers carry real logic** by design. Detail rows (`detail-type`, `detail-text`, `detail-link`, ...) and `symbol-kinds` exist to keep repetition out of the `.hbs` files. Prefer extending a helper over adding branching to a template.

## Template options

Adding or changing a template option touches three places: the defaults object in `src/utils/template.js`, the shipped `src/conf.json`, and the option reference in `README.md`. The README is the canonical documentation for all of them; do not duplicate that table elsewhere.

## Conventions

- Style is `neostandard` (no semicolons, 2 spaces, single quotes) with `no-console` and `space-before-function-paren` off. `eslint.config.js` ignores `template/`, `examples/`, `test-src/`, `.test/` and `src/static/`, which leaves 8 linted files: `Gruntfile.js`, `eslint.config.js`, `src/publish.js` and the 5 modules in `src/utils/`.
- `src/` is heavily JSDoc-annotated on purpose: the template's own source doubles as example documentation. Keep module-level `@summary` blocks and `.hbs` header comments accurate when you change behavior.
- Do not bump `version` in `package.json` unless asked. Releases with user-visible changes get a section in the README changelog, which is current up to 0.8.0.
- Generated pages load Phosphor Icons and Google Fonts from CDNs, so fully offline docs lose icons and the custom font even though search works offline.
