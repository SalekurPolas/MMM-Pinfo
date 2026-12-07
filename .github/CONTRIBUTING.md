# Contributing to MMM-Pinfo

Thanks for taking the time to contribute! Bug reports, ideas and pull requests are all welcome.

## Branches

| Branch    | Purpose                                                        |
| --------- | -------------------------------------------------------------- |
| `master`  | Stable releases. This is what users install. Do not target it. |
| `develop` | Active development. **Open all pull requests against `develop`.** |

When `develop` is ready for a release, the maintainer merges it into `master`.

## Reporting bugs and requesting features

Before opening a new issue, please search the [existing issues](https://github.com/SalekurPolas/MMM-Pinfo/issues) first. When you open one, use the bug report or feature request template, and for bugs include:

- Your device and OS (for example `Raspberry Pi 4B, Raspberry Pi OS Bookworm 64-bit`)
- MagicMirror² and Node.js versions
- Your `MMM-Pinfo` config block
- Relevant lines from the MagicMirror log

## Making a pull request

1. **Fork** the repository and clone your fork into `~/MagicMirror/modules/MMM-Pinfo`.
2. **Create a branch from `develop`** with a descriptive name (see below):

   ```bash
   git checkout develop
   git pull
   git checkout -b fix/label-overlap
   ```

3. **Make your change.** Keep each pull request focused on one fix or feature.
4. **Run the tests** and make sure they pass:

   ```bash
   npm install
   npm test
   ```

5. **Try it on a real mirror** if you can, especially for anything visual.
6. **Update the docs.** If you add or change a config option, update the options table and default configuration in `README.md`.
7. **Push and open a pull request against `develop`.** Fill in the pull request template, and add a screenshot for UI changes.

### Branch names

Use `type/short-description` in lowercase, with words separated by hyphens:

| Prefix      | Use for                                  | Example                   |
| ----------- | ---------------------------------------- | ------------------------- |
| `feat/`     | New features or options                  | `feat/network-speed`      |
| `fix/`      | Bug fixes                                | `fix/cpu-model-detection` |
| `docs/`     | README or other documentation only       | `docs/config-examples`    |
| `style/`    | CSS or formatting, no behaviour change   | `style/compact-spacing`   |
| `refactor/` | Code changes that don't change behaviour | `refactor/dom-builders`   |
| `test/`     | Adding or improving tests                | `test/storage-mounts`     |
| `chore/`    | Dependencies, CI, tooling                | `chore/update-deps`       |

### Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/), using the same types as branch names:

```
feat: add network ping latency and internet connectivity status
fix: keep row order when labels use the grid layout
docs: document the layout option
```

Use the imperative mood ("add", not "added") and keep the subject line under about 72 characters.

## Code style

- Match the existing style: 4-space indentation in JavaScript, 2-space in CSS, and the quote style of the surrounding code.
- New options should be **off by default** or keep the current behaviour, so existing configs don't change after an update.
- Don't add new npm dependencies unless they're really needed.

## Code of conduct

By taking part in this project you agree to follow the [Code of Conduct](../CODE_OF_CONDUCT.md).
