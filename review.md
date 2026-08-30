# Review — Risks, Mitigations & Defensibility Narrative

## Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Wrongly auto-approved refund = real money lost | Keep refund-trigger behind human-confirm until track record is established |
| Seller policy docs are messy/unstructured | Start with structured intake form for policy rules rather than pure free-text RAG in v1; add RAG once you have real policy variety |
| Shiprocket/payment gateway API changes or rate limits | Abstract courier and payment calls behind an internal service layer so swapping providers doesn't touch agent logic |
| Low trust from first pilot sellers | Free pilot period + full audit log visibility + human-in-loop by default |
| Replicable by a competitor over a weekend | Moat is accumulated seller-specific policy edge cases, not the plumbing — start logging these from day one |

## Defensibility Narrative (for judges/investors)

The obvious objection to this project is: "this is just Shopify + Shiprocket + an LLM call, anyone can clone it." The answer to lead with is that the integration plumbing is *not* the product — the **policy-reasoning layer** is. Every seller's return rules differ in return window, category exclusions, condition-of-item rules, and who pays return shipping. The Eligibility Agent has to reason over each seller's actual policy document, and it gets more accurate per seller as it accumulates real edge cases (damaged-item disputes, repeat-return customers, ambiguous category exceptions). That accumulated edge-case dataset — not the API wiring — is what a competitor can't replicate in a weekend.

The second thing reviewers will probe is trust: a tool that can move money on its own is a liability if it's wrong. The explicit answer is the Escalation Agent and the human-confirm gate on refunds — this is presented as a deliberate trust feature, not a missing capability, and should be described that way in any pitch or demo rather than apologized for.

## Talking Points Checklist (use before any pitch/demo)

- [ ] Can you name a specific policy edge case the Eligibility Agent has already learned from a real seller doc?
- [ ] Is the audit log visible and demoable, not just a schema on paper?
- [ ] Does the demo explicitly show the human-confirm step rather than skipping past it for effect?
- [ ] Is there a clear one-line answer ready for "why can't the seller just do this themselves in Shopify"?
