# Root Quality Review

## Current Status

- Root files: 500
- Validation: `Valid: 500/500`, `Errors: 0`, `Warnings: 0`
- Duplicate derivative groups are expected learning cross-references and are shown in the UI.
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

## Follow-Up Checks

- Use `npm run validate` for normal validation. It summarizes duplicate derivative groups without listing every group.
- Use `node scripts/validate.mjs --show-duplicates` when auditing duplicate groups.
- Use `npm run export-image-prompts` to refresh `src/data/image-prompts.json` before generating/caching image2 assets.
