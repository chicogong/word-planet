# Root Quality Review

## Current Status

- Root files: 500
- Validation: `Valid: 500/500`, `Errors: 0`, `Warnings: 0`
- Duplicate derivative groups are expected learning cross-references and are shown in the UI.
- Duplicate derivative index: `/derivatives`, with search and minimum-root filtering.
- Cached visual cards: 500 local SVG files under `public/generated/root-images`, referenced by root-level `imageUrl`.
- Package workflow is npm. `pnpm-lock.yaml` and `pnpm-workspace.yaml` are ignored because an external tool occasionally regenerates them.

## Sampled Etymology Review

Reviewed representative roots across high-risk categories: Latin stem variants, Greek scientific combining forms, duplicated/cross-root words, and recently generated late-alphabet roots.

| Root | Focus | Result |
| --- | --- | --- |
| `nomen` / `nomin` | Latin `nomen, nominis`; naming variants | Accept. Cross-links explain shared naming words. |
| `nox` / `noc` | Latin harm family; variant spellings | Accept. Both forms remain because learners encounter both. |
| `path` | Greek feeling/suffering/science words | Accept. Keep multiple scientific derivatives. |
| `phil` / `phob` / `phon` | Greek combining forms | Accept. Good candidates for image cards. |
| `pon` / `pos` | Latin `ponere, positus`; placement variants | Accept. Duplicates are pedagogically useful. |
| `sequ` / `sec` | Follow vs cut families can be confused | Accept. Origins clarify separate sources. |
| `vol` / `volv` | Will vs roll families | Accept. Connector issue in `volunteer` fixed. |
| `zo` | Greek life/animal family | Accept. Origin updated to `zoion`/`zoe`. |
| `capit` | Phrase derivative `per capita`; route slug normalization | Accept. Phrase remains in data; derivative slug resolves to `percapita` when needed. |
| `ego` | Phrase derivative `alter ego`; route slug normalization | Accept. Phrase remains in data; derivative slug resolves to `alterego` when needed. |
| `soph` | `sophomore` traditional explanation is disputed | Accept with caveat. Breakdown meaning explicitly notes the traditional explanation is disputed. |
| `pon` / `pos` | Shared Latin placement family and duplicate derivatives | Accept. Cross-root duplication is pedagogically useful and now discoverable through `/derivatives`. |

## Follow-Up Checks

- Use `npm run validate` for normal validation. It summarizes duplicate derivative groups without listing every group.
- Use `node scripts/validate.mjs --show-duplicates` when auditing duplicate groups.
- Use `npm run export-image-prompts` to refresh `src/data/image-prompts.json` before generating/caching image2 assets.
- Use `npm run generate-image-cache` to regenerate deterministic local SVG memory cards and root-level `imageUrl` fields.
- Use `node scripts/validate.mjs --check-images` to verify cached `imageUrl` files exist.
- Use `npm run check` before commits; it runs image-aware validation and a production build.
