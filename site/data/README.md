# Generated site data

Do not hand-edit the JSON files in this directory. They are a deployment copy
of the canonical generated source and authored content outside `site/`.

Regenerate from the project root with:

```sh
node scripts/sync-site-data.mjs
```

`provenance.json` records every canonical input path and SHA-256 hash. The site
validation checks the copied Book I source against the deterministic manifest
hash before building.
