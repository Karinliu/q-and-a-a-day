# Day images

Put images for the day pages here, sorted into one folder per season,
plus an `any/` folder for images that fit every season:

```
days/
  any/      all year round
  spring/   March, April, May
  summer/   June, July, August
  autumn/   September, October, November   (`fall/` works too)
  winter/   December, January, February
```

How the app picks an image:

1. **Fixed day:** a file named month-day, e.g. `11-27.jpg` (27 November), in any folder.
   That day always shows this image.
2. **Season + any:** otherwise an image from that season's folder or from `any/`.
   The choice is random, but fixed per day: 3 March always shows the same image.
3. **Everything:** if the season folder and `any/` are both empty, the app picks from all images.

The seasons follow the meteorological calendar used by the KNMI (spring starts on 1 March).

Tips:

- Formats: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif` or `.gif`.
- Landscape or square images fit best above the question.
- Keep files small (~300 KB), so the app loads quickly on your phone.
- Adding or removing images can change the image a day gets
  (except for days with their own `MM-DD` file).
