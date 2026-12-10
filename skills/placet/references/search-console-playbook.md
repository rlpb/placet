# Search Console playbook: long questions you already rank for

A post-launch growth routine (needs ~2-3 months of data). It turns impressions you already get into clicks by answering, on the page Google already chose, the exact long questions people ask.

## Why it works (and the 2026 caveat)
Search Console stores up to **16 months** of data and its filters accept **regular expressions in RE2 syntax**. Long, conversational queries reveal precise needs; when they have thousands of impressions and a very low CTR, the page is relevant enough to be shown but does not visibly answer the question. Since Google's **AI Mode**, many prompt-like queries (including follow-ups) are recorded in Search Console: some of them have structurally low CTR because the answer is consumed in the AI result. Being the clearest source still matters, because AI answers cite and link the pages that answer best.

## Steps
1. Search Console → **Performance → Search results**.
2. Date → **Last 16 months** (the maximum available).
3. **+ Add filter → Query → Custom (regex)** → "Matches regex" and paste:
   ```
   ^(\S+\s+){7,}\S+$
   ```
   = queries of **8 or more words** (7+ "word + space" groups followed by a final word). Variants:
   - 6+ words: `^(\S+\s+){5,}\S+$`
   - Italian questions: `^(come|cosa|quando|perch[eé]|quale|quali|quanto|quanti|quanta|dove|chi|posso|si pu[oò]|serve|conviene|differenza)\b`
   - English questions: `^(how|what|why|when|where|which|who|can|should|is|are|do|does)\b`
4. Tick **Impressions**, **Clicks**, **CTR**, **Average position**; sort by **Impressions** (descending).
5. Pick queries with **many impressions (hundreds to thousands, depending on site size) and CTR < 1%**. Open the **Pages** tab with the query selected to see **which page** ranks for it.
6. On **that page** (do not create a new thin page):
   - add the question, worded as users ask it (fix only grammar), as an **H2/H3**;
   - answer it **in the first two sentences** under the heading: direct, complete, self-contained (≈ 40-60 words), then details, examples, numbers, sources;
   - group closely related questions in a section ("Domande frequenti") rather than one heading each; add internal links.
   - Do **not** rename an existing title/H1 that ranks for head terms: add sections. Adjust the meta description only if it does not match the intent.
7. Do not add FAQPage markup for rich results: Google ended FAQ rich results on 7 May 2026. Valid markup is harmless but brings no visual feature.
8. Annotate the date, wait **4-8 weeks**, compare periods for that page and query (clicks, CTR, position). Iterate monthly.

## Guardrails
- Answer only what the business can answer truthfully and competently (no invented facts, prices or promises: `consumer-ecommerce.md#claims`).
- Match intent: if the query is transactional and the page informational (or vice versa), the fix is a different page type, not a heading.
- Avoid keyword stuffing and dozens of near-duplicate questions; quality over quantity.
- For > 1,000 rows use the Search Console API or Looker Studio (the UI exports at most 1,000 rows).
- Regex in Search Console is case-sensitive; prefix `(?i)` to ignore case.
