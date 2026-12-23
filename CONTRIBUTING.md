# Contributing

Issues and pull requests are welcome, in English or French. *Les contributions en français sont les bienvenues.*

## Branches

`main` is always the version people can use. Every change happens on its own short-lived branch, then comes back through a pull request:

| Branch | For |
|---|---|
| `feat/…` | Something new |
| `fix/…` | A correction |
| `docs/…` | Documentation or a translation |

There is no permanent `develop` branch: with few contributors it would only add work. The project is in **PRE ALPHA TEST**: there are no version numbers yet.

## Making a change

1. Read [the architecture](docs/en/ARCHITECTURE.md) to find the right file.
2. Change the method in `QA/` only, never in the entry points. They must stay short.
3. Run both checks. They need Node.js 20 or later and nothing else:

   ```sh
   node --test tests/
   node exam/exam.js selfcheck
   ```

4. If the behaviour changes, update the [specification](docs/en/SPECIFICATION.md), its [French version](docs/fr/CAHIER_DES_CHARGES.md) and the [changelog](CHANGELOG.md).
5. Use [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `test:`.

## Translations

The English page is `README.md`. The others are `docs/<language>/README.md`. To add a language, copy the English page, translate it and add it to the table at the top of every page.

## Sharing an exam score

Open an issue with the tool, the model, the date, the number of agents and the full output of `score`. Say whether the agent had web access: the answer key is public.
