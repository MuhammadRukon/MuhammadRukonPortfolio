# Design-system refinement
Status: approved and applied (2027-01-01), commits `c582bbf`..`10e5d67`. Build passes. Not run: Safari, Firefox, real phones. A refinement, NOT a redesign.

## Hard limits (owner's words)
Preserve the colour palette, theme and visual identity. Do not redesign. No unnecessary gradients, colours, decoration or animations. Do not change overall layout or composition unless a specific issue below requires it. Do not modify functionality. Maintain responsive behaviour.

## Type: Host Grotesk only. Sizes are phone (390) to desktop (1440), fluid between.
| Token | Size | Weight | Line height | Tracking | Used for |
|---|---|---|---|---|---|
| display | as now (fit to width) | 600-800 as now | as now | -0.05em | hero RUKON and ghost, 4M+/100%/75%, project names, footer wordmark, tile figures |
| date | 56-120 | 700 | 0.85 | -0.05em | career dates |
| h2 | 40-72 | 700 | 1.0 | -0.04em | section headings, footer call, contact panel heading, menu links (menu may reach 84) |
| title | 32-60 | 700 | 1.05 | -0.035em | company names, degree |
| skill | 22-40 | 500 | 1.25 | -0.025em | skill names |
| subtitle | 22-28 | 600 | 1.2 | -0.02em | figure labels, career end date, player title |
| lead | 19-22 | 400 | 1.45 | 0 | about text, contact panel intro |
| body | 17-18 | 400 | 1.55 | 0 | bullets, figure notes, project descriptions |
| small | 15-16 | 400/500 | 1.45 | 0 | metadata, places, footer and menu side links, captions |
| label | 14 | 500 | 1.3 | 0 | chips, tiny captions |

Weights: 400 reading, 500 labels and links, 600 buttons and subtitles, 700 headings, 800 only the owner's name. Nothing at 300 or 900 (900 came from nested <b>).

## Spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128
Inside a component 8-24. Between related items 24-32. Heading to content 40 (phone) to 64 (desktop), the same in every section. Section top and bottom 64 (phone) to 96 (desktop). Phone side margin 24. Hairlines, icon and optical offsets may stay off the scale.

## Changes
1. Tokens in globals.css; every section uses them; no stray sizes, weights, tracking or gaps left.
2. Career: smaller dates, larger company names, clearer bullets, one date format ("Dec 2025 – Present", "2020 – 2025") by display only, stored data untouched. The date stays the largest thing on a card.
3. Impact: larger notes beside figures; calmer, smaller skill names.
4. Selected Work: larger, brighter descriptions. Curved scroll unchanged.
5. Off work and footer: heading phrases stay together ("I love these", "real products"); consistent captions and links.
6. Header, menu, contact panel: shared label, button and field styles. Header keeps its edge position.
7. Merge near-identical greys into the existing --mid (AA contrast kept).

Unchanged: colours, hero layout, animations, section order, functionality.
