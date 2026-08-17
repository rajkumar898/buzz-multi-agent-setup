# Tools

Scripts that generate the assets in this repository. You do not need to run them to follow the
guide — the generated files are committed. They are here so the diagrams and documents can be
regenerated after an edit.

| Script | Produces | Run with |
|---|---|---|
| `mkimg.py` | Every diagram and UI illustration in `docs/images/` | `python3 mkimg.py` |
| `build_guide.py` | `slides/Buzz_Setup_Guide_Windows.pdf` | `python3 build_guide.py` |
| `deck.js` | `slides/Buzz_Setup_Guide.pptx` | `node deck.js` |

## Dependencies

```bash
pip install cairosvg reportlab
npm install pptxgenjs
```

`mkimg.py` writes into an `img/` folder relative to the working directory; copy the results into
`docs/images/`. `deck.js` expects that same `img/` folder to exist beside it.

The diagrams are plain SVG assembled in Python and rasterised at 2x, so text stays crisp when
scaled. Colours are defined once at the top of `mkimg.py` — change them there and every image
stays consistent.
