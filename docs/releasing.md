# Releasing

`.github/workflows/site.yml` checks, builds and publishes the site.

| Event | What happens |
|---|---|
| Pull request | Lint, build and check. Nothing is published. |
| Merge to `main` | Also publishes to https://mrd.nick.codes |
| Push of a `v*` tag | Also publishes to https://mreneedesigns.com and creates a GitHub release |

To release what is on `main`:

```bash
git checkout main && git pull
git tag v1.0.0 && git push origin v1.0.0
```

After publishing, the run waits until the site serves the new version and every file answers.
`/version.json` on either site names the commit it serves.

**Roll back:** Actions → site → Run workflow, and choose the earlier tag. Do not move tags.

## Setup, once

Until this is done, pull requests and `main` are only checked, and a tag fails without publishing.

1. Create two fine-grained tokens, each for **one** repository with **Contents: Read and write**.
   The resource owner is the account that owns that repository, so a repository that moves to
   another account needs a new token.
   - test: this repository
   - live: `nick-codes/mreneedesigns`
2. In this repository's Settings → Environments, create:
   - `staging`, limited to the branch `main`, with the test token as the secret `PAGES_PUBLISH_TOKEN`
   - `production`, limited to tags `v*`, with yourself as required reviewer and the live token as the
     secret `PAGES_PUBLISH_TOKEN`
3. In Settings → Secrets and variables → Actions → Variables, set `PAGES_READY` to `true`.
4. Start the workflow on `main` and look at https://mrd.nick.codes before the first tag.

Tokens expire. When one does, the publish job fails and the site stays as it was.

Both repositories keep serving Pages from the `gh-pages` branch. The workflow's own token cannot be
used because GitHub does not start a Pages build for its pushes.

## Photos

Photos, videos and PDFs are in Git LFS. `.gitattributes` must match upper and lower case names:
Linux is case sensitive, and a `.JPG` that is not matched is published as a broken image.
`tools/check-dist.mjs` refuses such a build. GitHub meters LFS downloads, so the workflow caches
them and skips `assets/`, the raw footage the site does not use.

The photos are published as they are. `COMPRESS_IMAGES=true npm run build` compresses them (JPEG
quality 80), which roughly halves the site's size. To publish that, set the variable on the
workflow's build step, remove `--ignore-scripts` from its `npm ci`, and compare the photos on https://mrd.nick.codes before a release.
