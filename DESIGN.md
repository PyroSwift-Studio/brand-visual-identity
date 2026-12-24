# PyroSwift Studio Design Direction

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

## Identity

PyroSwift Studio builds across three practices: editorial and industrial design, developer systems, and interactive worlds. The visual identity is anchored by one faceted swift silhouette and two controlled thermal color registers set against matte architectural neutrals.

## Dual-Temperature Palette Governance

- **Neutral base (80% or more of any routine layout):** Alabaster (`#F7F6F4`, `#FFFFFF`, `#ECEAE4`) for editorial and light interfaces; Obsidian (`#08090C`, `#111317`, `#13161E`, `#1A1D24`) for developer tools and dark world interfaces.
- **Structural tone (~15%):** Graphite and slate planes (`#33373E`, `#2E3442`, `#4A4E57`, `#BAC2D0`) plus accessible control borders (`#8A8479` light, `#6D7688` dark, all at least 3:1 against canvas and elevated panels).
- **Primary thermal register, Ember (at most 5% combined with Cobalt):** Owns the canonical master swift mark, primary calls to action, keyboard focus indicators, navigation routes, and everyday studio touchpoints (`#EF4F24` mark, `#B8320E` light text at 5.55:1, `#FF5E2B` dark accent and CTA fill with `#08090C` ink at 6.53:1).
- **Secondary thermal register, Cobalt Flame:** Owns peak-heat precision contexts: research editions, engineering calibration highlights, telemetry callouts, and bounded world anomalies (`#214FDF` light edge at 5.99:1, `#163EAA` light text at 8.44:1, `#75A7FF` dark edge at 7.73:1, `#9BC5FF` dark text at 10.47:1).
- **One-temperature lead rule:** On routine pages, one thermal register leads. Use Ember and Cobalt together on the same screen only when their contrast separates two explicit roles (for example, an Ember primary route leading to a Cobalt research anomaly).
- **Status separation:** Semantic status colors (`#1F9D6B` success, `#28B5E1` info, `#E5A91A` warning, `#E12D53` destructive) always pair hue with an explicit text label and shape so Cobalt Flame is never read as a generic system info state.

## Mark Hierarchy

1. **Master mark (Ember):** Default across all products, marketing, social uploads, and partner lockups.
2. **Secondary mark (Cobalt Thermal Seam):** Approved for R&D publications, engineering benchmarks, and precision editions. Retains the exact 18-facet silhouette with a single flat cobalt ventral facet on neutral planes. Never place both colored marks side by side as competing headers.
3. **Single-ink fallback:** Solid silhouette or knockout stencil whenever print, etch, or embroidery permits one ink.

## Typography Rationale

- **Display (`Space Grotesk`):** Chosen because its angular cuts and geometric terminals mirror the faceted geometry of the swift mark without feeling ornamental. Used for headlines and wordmarks in sentence case or title case, never long blocks of all-caps text.
- **Body (`Inter`):** Chosen for neutral, high-x-height readability across light and dark polarities at 16px / 1.6 line-height with a 60 to 68 character reading measure.
- **Technical metadata (`JetBrains Mono`):** Restricted to token paths, hex values, contrast ratios, and optical pixel specs where tabular numerals matter. Never used as large display headings or wide-tracked decorative eyebrows.

## Layout, Spacing, and Motion Rationales

- **Spacing:** 8px base grid (4px half-units for compact controls) keeps density consistent across editorial spreads, spec tables, and UI panels.
- **Corner radii:** 0px on architectural frames and photography, 2px on panels, 4px on interactive controls. Radius signals interactivity rather than rounding every element into a pill.
- **Rhythm (RHYTHM 2):** Vary section composition to fit the content: asymmetric editorial hero, full-bleed practice spreads, interactive polarity and token workbench, compact optical tables, and collapsible file drawers.
- **Motion (MOTION 1):** Hover, active, focus, and polarity-switch transitions only (180ms micro / 360ms panel). Zero endless pulses, floating loops, or scroll-jacking; `prefers-reduced-motion: reduce` disables transitions.
- **Identity motif:** A single crisp architectural seam (2px to 3px hairline in Ember or Cobalt) marking active focus or separating two planes, never stacked with glow, blur, or background grids.
