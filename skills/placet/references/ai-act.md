# AI Act transparency (Reg. (UE) 2024/1689, art. 50)

**Dates.** Art. 50 applies from **2 August 2026**. The "AI Omnibus" (Reg. (UE) 2026/1744, in force since 27 July 2026) postponed high-risk obligations to 2027-2028 but **did not move art. 50**; it only gave providers of generative systems already on the market before 2 August 2026 until **2 December 2026** for the machine-readable marking of art. 50(2). The Commission published guidelines on art. 50 in July 2026. In Italy, L. 132/2025 designates ACN (market surveillance) and AgID (notifying authority). Fines for art. 50 breaches: up to €15 million or 3% of worldwide turnover.

<a id="chatbot"></a>
## Chatbots and AI assistants (AI-01)
Art. 50(1): systems that interact directly with people must make clear that the person is interacting with an AI, unless obvious from the context. Formally the duty sits with the *provider*, but a site owner who configures and presents a chatbot to customers should always disclose it: it is cheap, expected by AGCM under consumer law too, and covers the case where the owner is treated as provider.

Implementation:
- First message and the chat header: *"Sono un assistente virtuale basato su intelligenza artificiale. Posso sbagliare: per questioni importanti contatta [persona/canale]."* Mark the element with `data-ai-disclosure` (scan.mjs recognises it).
- Keep the disclosure visible (not only in the privacy policy), accessible to screen readers, in the user's language.
- Offer a route to a human for complaints, orders, health/legal/financial topics.
- Privacy: the chat transcript is personal data → privacy policy entry (purpose, provider, retention, whether the provider uses conversations for training; choose settings or plans that do not), DPA with the AI provider, EU/US transfer basis. Load third-party chat widgets on click (`third-parties.md#chat`).
- Never call the AI provider from the browser with a secret key (`security.md#secrets`).

<a id="content"></a>
## AI-generated content (M-AI-1)
- **Deepfakes** (art. 50(4)): images, audio or video that resemble real people, places, objects or events and could falsely appear authentic must be labelled as artificially generated or manipulated. Example: an AI "photo" of the team, the shop or a real customer. Label it close to the content ("Immagine generata con IA").
- **AI-written text published to inform the public on matters of public interest** must be disclosed, unless a human has reviewed it and an editor takes responsibility.
- Purely decorative or clearly artistic AI illustrations (an abstract hero background) do not require a label; disclosing is still good practice.
- Consumer law applies regardless: AI product photos must not misrepresent the product; AI "testimonials" are fake reviews (`consumer-ecommerce.md#reviews`).
- Do not strip provenance metadata/watermarks (C2PA, SynthID) from generated images.

<a id="other"></a>
## Other cases
Emotion recognition or biometric categorisation on a website (e.g. webcam-based "mood" features) require informing the person (art. 50(3)) and raise GDPR special-category issues: recommend not doing it, or professional review.
