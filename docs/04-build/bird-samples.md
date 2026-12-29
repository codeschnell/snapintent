# Bird sample images

The built-in image generation tool produced three fictional wildlife images. The app serves local WebP files and stores the selected samples with editable tags. These files are for demonstrations only and are separate from evaluation data.

## Prompt set

Each prompt began with the same instructions.

> Create a single photorealistic wildlife photograph, landscape 5:3. One entire bird centered, filling roughly two thirds of the height, with clear space around it. Crisp natural feather detail and eye catchlight. Smooth, clean, uncluttered background. No text, logos, border, or watermark.

- [Kingfisher](../../public/samples/kingfisher.webp) — A turquoise and orange common kingfisher in profile on a single slender tree branch, facing left against a pale mint out-of-focus background.
- [Hummingbird](../../public/samples/hummingbird.webp) — An emerald green hummingbird hovering on the left, wings spread, long bill approaching one coral red flower on the right, against a plain warm ivory background.
- [Egret](../../public/samples/egret.webp) — A white egret in horizontal flight, neck folded, yellow bill facing right and black legs trailing, wings raised against a clear light blue sky. No clouds.

## Verification

The [browser test](../../tests/e2e/retrieval.spec.ts) checks that all three images decode, the gallery and chat can find them by tag, and reloading the samples preserves an edited tag.
