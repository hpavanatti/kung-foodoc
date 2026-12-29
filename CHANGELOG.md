# Changelog

All releases prior to 1.0.0 are considered pre-release, i.e. I'm not finished changing stuff yet so anything can happen ;)

## 0.9.1

- Fixed the shipped `conf.json`, which JSDoc failed to load because of its `null` values.

## 0.9.0

- Fixed pressing Enter in the search box, which reloaded the page instead of showing the results.
- Fixed tutorials in the search: only the last one was indexed, with a broken link.
- Updated the README to match the current behavior and moved the changelog to its own file.
- Updated the bundled Bootstrap to 5.3.9 and jQuery to 4.1.0.
- Updated dayjs to 1.11.23, glob to 15.0.20, handlebars to 4.7.10 and sanitize-html to 2.19.0.
- Updated eslint to 10.17.0 and neostandard to 0.14.2, and fixed the remaining lint errors in `src/utils/handlebarsHelper.js`.

## 0.8.0

- Moved `grunt` and the `grunt-contrib-*` plugins from `dependencies` to `devDependencies`, so installing the template no longer pulls in the build toolchain.
- Removed `@babel/eslint-parser` and `@babel/preset-env`; ESLint's default parser covers the project's syntax.
- Updated dayjs to 1.11.22, grunt to 1.6.3, sanitize-html to 2.17.7 and eslint to 9.39.5.
- Note that sanitize-html 2.17.6+ requires Node >= 22.12.0.
- `publish:private` now fails when `$PRIVATE_REGISTRY` is unset instead of falling back to the public registry.

## 0.7.0

- Updated sanitize-html to 2.17.5.

## 0.6.0

- Migrated dependency management to bun; `package-lock.json` replaced by `bun.lock`.
- Added `publish:public`, `publish:private` and `publish:all` scripts.
- Removed unused `eslint-plugin-import-x` and its `import-x/no-unresolved` rule.
- Updated dayjs to 1.11.21 and the Babel lint packages to 7.29.7.

## 0.5.0

- Updated grunt to 1.6.2, sanitize-html to 2.17.4 and `@babel/preset-env` to 7.29.5.

## 0.4.0

- Removed unused `disablePackagePath` template option.
- Fixed `outputSourcePath` default documented as `true` when code default was `false`.
- Documented previously undocumented `sourceRootPath` template option.
- Audited all 26 template options for correct usage and documentation.

## 0.3.0

- Refactored `tag/_details.hbs` from 251 lines to 24 using new detail-row Handlebars helpers.
- Refactored `site/_layout.hbs` secondary symbol sections from 9 repetitive blocks to a single `{{#each (symbol-kinds)}}` loop.
- Refactored `access-filter.js` from 4 duplicate methods to a single parameterized `_setAccess()` factory.
- Added comprehensive JSDoc documentation to all 5 `src/utils/` modules (template, docletHelper, postProcessor, handlebarsHelper, lunrHelper).
- Added block comments to all 12 `.hbs` templates explaining their role, overridable blocks, and data flow.
- Documented `publish.js` entry point and frontend JS components.
- Net reduction of ~300 lines of template source code with no functional changes.

## 0.2.0

- Migrated from JSDoc 3 to JSDoc 4.0.5.
- Migrated from Bootstrap 3 to Bootstrap 5.3.8.
- Replaced Bootstrap Icons with [Phosphor Icons](https://phosphoricons.com/) via CDN.
- Replaced moment.js (deprecated) with dayjs.
- Replaced TaffyDB compatibility layer for JSDoc 4's @jsdoc/salty.
- Replaced grunt-jsdoc with a custom Grunt task for JSDoc 4 support.
- Updated lunr from 1.x to 2.x (immutable index built at generation time).
- Updated cheerio, sanitize-html, handlebars, prismjs, jQuery, and all Grunt plugins.
- Removed `extend` and `moment` dependencies in favor of native alternatives.
- Introduced CSS custom properties (`--fd-*`) for theming; `systemColor` now sets a single variable.
- Improved access filter with visual feedback (checked/unchecked states, empty state messages).
- Resolved all critical and high security vulnerabilities.
