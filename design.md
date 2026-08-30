# Design Notes — ReturnFlow

## Process

- Establish color palette in **Realtime Colors** first — test against a live mock dashboard UI before locking Tailwind theme tokens.
- Use **Motion Primitives** components for status transitions (pending → approved → refunded) so the dashboard feels alive, not static — this matters because your buyer is judging "does this look like a real tool" in the first 30 seconds.
- Use **Haikei** for landing-page background SVGs (waves/blobs) — free, no signup, exportable directly as SVG for a Next.js/Tailwind landing page.
- Pinterest (optional) — mood-board only, don't build directly off inspiration images; extract palette/layout ideas, not literal designs (copyright/trademark caution applies to lifted UI designs same as any other creative asset).

## Reference Theme Check — "Milkies" style landing page

The uploaded reference (bold blue field, chunky cream/yellow hand-drawn type, playful product cards) is a strong fit for the **landing/marketing site** — it reads as native to the D2C brand-owner audience you're selling to, which builds instant familiarity and trust ("this tool understands people like me").

**Recommendation — split the palette by surface:**

| Surface | Treatment |
|---|---|
| Landing page | Keep the bold energy — saturated blue field, playful yellow/cream typography, rounded product-card blocks. This is your pitch to the founder browsing on Instagram. |
| Product dashboard | Pull the same hue family but desaturate and lighten — a dashboard showing refund status and audit logs needs to read as calm and legible, not playful. Run the base blue and accent yellow through Realtime Colors at lower saturation to get a "sober sibling" palette before touching Tailwind config. |
| Status states | Use the accent yellow (or a derived amber) sparingly for "needs_review" / escalation states specifically — it already reads as an attention color in the reference, which maps well onto "this needs a human." |

Net: yes, go with this theme for the marketing site as-is. For the dashboard, treat it as the seed palette rather than the final one.
