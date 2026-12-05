# Reference images

Used by `measure_refs.js` and `tex_expansion.js` to measure palettes and to
pixelate space details. None of these files ship in the add-on.

| File | Source | License |
|---|---|---|
| `hxdf_*.png` | Crops of the Hubble eXtreme Deep Field (NASA/ESA), from the `scikit-image` sample data (`skimage.data.hubble_deep_field`) | Public domain |
| `moon_craters.png` | Crop of the lunar surface image in the `scikit-image` sample data (`skimage.data.moon`) | Public domain |

Vanilla Bedrock textures (Mojang/bedrock-samples) were used only as style and
palette references: `refs/palettes.json` stores the measured colours, and
the preview sheet loads them from a local clone when one is present.

Look references (text, not images): the Widmanstätten pattern of etched iron
meteorites ([Wikipedia](https://en.wikipedia.org/wiki/Widmanst%C3%A4tten_pattern),
[AMNH](https://www.amnh.org/exhibitions/permanent/meteorites/building-planets/iron-crystals)),
and the very dark surface of comet 67P with exposed bright ice
([ESA](https://www.esa.int/Science_Exploration/Space_Science/Rosetta/The_colour-changing_comet)).
