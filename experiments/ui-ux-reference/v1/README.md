# PyroSwift Studio — Product Interface Reference

Working UI/UX reference for brand identity v2.2.0 (Dual-Temperature Precision), December 2026. This is a design companion, not a replacement for the production Brand Book or a shipped application.

- `PyroSwift-UI-UX-Reference.pdf`: 24 landscape reference pages.
- `PyroSwift-UI-UX-Reference.html.zip`: unzip the original standalone offline HTML document with embedded artwork, production OFL fonts and an optional, silent motion demonstration. Open directly in a browser; no install or server is needed.
- `PyroSwift-UI-UX-Overview.jpg`: compact page index.
- `plates/`: 10 selected original concept rasters, 1376 × 768 each. Review the accompanying implementation corrections in the book.
- `unselected/`: two deliberately rejected studies. These are provenance, not implementation reference.
- `source/`: editable copy, layout, asset provenance, source research, font files and licenses.
- `brand/`: pinned v2.2 source reference and original studio marks.
- `review/`: final headless browser checks and four visual contact sheets.

Unzip and open the HTML for the motion example; use PDF for static review. No audio, music, autoplay or external downloads are included.

## Rebuild

From a local copy of this directory, run (keep the rebuilt standalone HTML outside the tracked branch):

```sh
python3 source/build-book.py PyroSwift-UI-UX-Reference.html
node source/verify-and-print.mjs "/path/to/Chrome" "$PWD/PyroSwift-UI-UX-Reference.html" "$PWD/PyroSwift-UI-UX-Reference.pdf" "$PWD/review/browser-qa.json"
```

The second command uses a new isolated headless Chrome profile, disables network requests to the document, checks layout and fonts, exercises the silent demonstration, and prints the same source document. It does not use the regular browser profile.

## Evidence

Original image generation and visual curation supplied 12 original concepts; 10 are selected. The final HTML loaded five embedded OFL font faces and all 14 image placements (including the mark and repeated cover images). The browser reported zero HTTP(S) requests, zero whole-page horizontal overflow at 320, 375, 768 and 1280 CSS px, no page/footer overlaps, and working reduced-motion behavior. All 24 final PDF pages were rendered and inspected. The fictional interfaces are concept art, not tested product screens. Accessibility conformance, device behavior, user preference, and usability remain implementation and human-test questions.

The brand reference was pinned to commit `7714ddb4ba3a5d9dd58caf752ebb0f7a75c92c41`. See `source/Primary-Source-Research.md`. Official fonts and their licenses are supplied; the experimental brand-typefoundry fonts are not used.
