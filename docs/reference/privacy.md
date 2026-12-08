# Privacy

> **Audience:** everyone handling client material · **Last reviewed:** 2026-10-10

- Your decks live in `./slidecraft/<deck>/` (or `./work/`), both git-ignored. Keep client material there.
- Both modes build locally from saved inputs. HTML decks embed their fonts and images.
- Stock search sends queries and downloads selected files. API generation, including `style-board --generate`, sends the prompt to the configured endpoint. Your assistant’s image tool handles any prompt and reference images you submit to it. Sampling a theme from a URL fetches that URL.
- Optional engines run software already on your machine; nothing is uploaded by SlideCraft.
- `npm run hooks` enables the privacy check on commit and push; `.githooks/privacy-check tree` audits the repository.
- Examples include fictional companies with labelled illustrative data and the public SlideCraft Overview with sourced product facts and original artwork.

Details and incident steps: [SECURITY.md](../../SECURITY.md).
