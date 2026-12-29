# Image plan

Saved 2026-12-28. Steps I1 to I3 are done and deployed (66 files, 785 to 155 kB).
The numbers below are from before. Split off from `IMPROVEMENT_PLAN.md`.

## Current state

`public/data/assets` holds 181 files, 1,506 kB, all named `.webp`. Many are another format:

| Folder | Files | Really | Now | As real WebP |
| --- | --- | --- | --- | --- |
| stigmas | 28 | 28 PNG | 380 kB | 52 kB |
| artifacts | 38 | 27 PNG or JPEG | 365 kB | about 105 kB |
| gems | 12 | 11 PNG | 71 kB | 28 kB |
| heroes | 90 | 84 JPEG | 502 kB | 539 kB, so keep as is |

Converting stigmata, artifacts and gems brings the total from 1.5 MB to about 0.88 MB.

## Steps

| # | Change | Note | Size |
| --- | --- | --- | --- |
| I1 | Convert the PNG files in `stigmas`, `artifacts` and `gems` to real WebP, quality 88 | The installed ffmpeg can do it. Check the results on the dark background | S |
| I2 | `validate:data` warns when a `.webp` file holds PNG data | Stops it coming back. Hero JPEGs are left alone | S |
| I3 | Cache `/data/assets/*` for 7 days instead of 1 hour in `public/_headers` | A replaced file can take 7 days to show | S |

ffmpeg picks the decoder from the file extension, so copy a mislabeled file to a `.png` name before
converting it:

```powershell
ffmpeg -i input.png -c:v libwebp -quality 88 -compression_level 6 output.webp
```

Resizing is mostly not needed. Portraits are 128 to 151 px and shown at 48 to 80 px, which is right
for sharp screens. Only the four 256 px collection icons and one 224 x 256 gem could be halved.

## JPEG XL: tested, not adopted

All 181 images converted without failures, using ffmpeg with `libjxl` (2023 build).

| Images | Total size | SSIM against current files |
| --- | --- | --- |
| Current | 1,506 kB | 1 |
| WebP, quality 88 | 906 kB | 0.980 |
| JPEG XL, distance 1.0 | 969 kB | 0.977 |
| JPEG XL, distance 1.6 | 768 kB | 0.966 |

Reasons not to use it on the site:

- No real gain over WebP at similar quality on these small icons.
- [caniuse](https://caniuse.com/jpegxl) on 2026-12-28: full support in Chrome 155+, Firefox 158+ and
  Opera, partial in Safari, none in Edge or Samsung Internet. Every image would need a WebP copy.
- Pages would need `<picture>` with both formats, and editor uploads would stay WebP.

Look again when Edge and Samsung Internet support it.

To convert a folder of PNG files by hand:

```powershell
Get-ChildItem *.png | ForEach-Object {
  ffmpeg -i $_.FullName -pix_fmt rgba -c:v libjxl -distance 1.0 -effort 9 "$($_.BaseName).jxl"
}
```
