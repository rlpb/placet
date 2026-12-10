# Consumer law and e-commerce (Codice del Consumo, D.Lgs. 206/2005)

Applies to B2C: anyone selling goods, services or digital content to consumers online (including bookings, subscriptions, courses). Sanctions for unfair practices are imposed by AGCM (up to €10 million, art. 27). Several items below also apply to non-shops (claims, reviews, dark patterns).

<a id="terms"></a>
## Pre-contractual information and terms (CON-04): arts. 49, 51

Before the order the consumer must find, clearly: trader identity and contacts (see `business-info-it.md`); main characteristics of the product; **total price including taxes** and all delivery/extra costs (or how they are calculated); payment, delivery and complaint handling; **right of withdrawal** (conditions, deadline, procedure, model form, who pays return costs) or why it does not apply; **existence and location of the online withdrawal function** (art. 49 as amended by D.Lgs. 209/2025); the **2-year legal guarantee of conformity** (arts. 128 ff.); duration and termination of subscriptions; functionality/interoperability of digital content. Publish them as "Condizioni generali di vendita" linked from the footer and the checkout, and send them on a durable medium (order confirmation e-mail).

<a id="checkout"></a>
## Checkout (CON-03, M-CON-1): art. 51(2), art. 65

- The final button must say **"ordine con obbligo di pagare"** or an equally unambiguous wording ("Acquista ora", "Paga ora", "Conferma e paga"). Not "Continua", "Conferma", "Avanti". Otherwise the consumer is not bound.
- Show the **total** (VAT and shipping included) right before that button.
- **No pre-ticked extras** (insurance, gift wrap, newsletter): additional payments need express consent, otherwise refundable (art. 65).
- Card surcharges for payment methods are not allowed for consumers.
- Hosted checkouts (Shopify, Stripe Checkout, PayPal) set the button for you: verify the Italian label.

<a id="withdrawal"></a>
## Right of withdrawal and the new withdrawal function (CON-02): arts. 52-59, **54-bis**

14 days from delivery (goods) or contract (services), no reason needed; extended to 12 months + 14 days if the trader did not inform about it. Exceptions in art. 59 (custom-made goods, perishables, sealed hygiene goods once opened, digital content once supply has begun with express consent and acknowledgement, etc.).

**New, mandatory for contracts concluded from 19 June 2026** (Dir. (UE) 2023/2673, transposed by D.Lgs. 31 December 2025 n. 209, in force since 23 January 2026): for distance contracts concluded through an online interface the trader must provide an **online withdrawal function**:
- labelled **"recedere dal contratto qui"** or an equivalent, equally unambiguous wording; easily legible, **prominent and available continuously during the whole withdrawal period** (footer of every page + "I miei ordini" + link in order e-mails);
- lets the consumer give or confirm: **name**, **data identifying the contract**, **the electronic means for the confirmation** (e-mail);
- ends with a confirmation button labelled **"conferma recesso"** or equivalent;
- the trader sends **without undue delay an acknowledgement of receipt on a durable medium** (e-mail) with the content of the declaration and **date and time** of submission; the withdrawal is timely if sent before the deadline.
Do not require login, do not force a reason, do not add steps. Template: `assets/templates/recesso.it.html` (front-end; wire the endpoint to the shop's backend and send the acknowledgement e-mail).

<a id="odr"></a>
## ODR platform link (CON-01): remove it

The EU Online Dispute Resolution platform was **closed on 20 July 2025** (Reg. (UE) 2024/3228 repealed Reg. 524/2013). The obligation to link it is gone; a dead link to it now misinforms consumers. Remove it from the footer and the terms. ADR information (e.g. mediation bodies you adhere to) remains where applicable.

<a id="prices"></a>
## Prices and discounts (CON-05): arts. 14-17, 17-bis

- Prices to consumers always **include VAT**; show unit price where required (e.g. per kg/litre).
- **Price reductions** (art. 17-bis, D.Lgs. 26/2023, Omnibus directive): the "previous price" shown next to a discount must be the **lowest price applied in the 30 days before** the reduction. Progressive discounts refer to the price before the first reduction. Fake "was" prices are unfair practices.
- Personalised pricing based on automated profiling must be disclosed (art. 49).

<a id="darkpatterns"></a>
## Dark patterns and urgency (CON-06)

Unfair practices (arts. 20-26) and, for online platforms, art. 25 DSA. Avoid: fake countdowns or "only 2 left" not based on real stock; "X people are looking" invented; pre-ticked boxes; confirmshaming ("No, non voglio risparmiare"); hiding the cancel/unsubscribe path; making cancelling harder than subscribing; drip pricing; disguised ads; trick questions; nagging pop-ups. Every claim of urgency must be true and documentable.

<a id="claims"></a>
## Claims and "green" claims (CON-07, M-CON-2)

Every objective claim must be **true and provable** at the moment it is made (arts. 21-23): "n.1 in Italia", "il più economico", "clinicamente testato", "garantito", numbers of customers, awards, before/after photos, AI-generated product images that misrepresent the product. Keep the evidence.

**From 27 September 2026** (Dir. (UE) 2024/825 "Empowering consumers for the green transition", transposed by **D.Lgs. 20 February 2026 n. 30**) the Codice del Consumo bans: **generic environmental claims** ("eco-friendly", "green", "sostenibile", "rispettoso dell'ambiente", "a impatto zero"…) unless recognised excellent environmental performance can be demonstrated; claims about the whole product/business when true only for one aspect; **climate-neutral claims based on offsetting**; **sustainability labels** not based on a certification scheme or set by public authorities; presenting legal requirements as a distinctive feature. Future environmental performance claims need a detailed, independently verified implementation plan. Rewrite into specific, verifiable statements ("imballaggio in cartone riciclato al 90%, certificato FSC Recycled n. …").

<a id="reviews"></a>
## Reviews and testimonials (CON-08)

- **All sectors** (Omnibus, D.Lgs. 26/2023): if you show consumer reviews, state **whether and how you check they come from people who actually bought/used** the product; never publish, buy or commission fake reviews, never filter out negative ones misleadingly, never present incentivised reviews as spontaneous. Invented testimonials (including AI-generated "customers" and stock photos as clients) are unfair practices.
- **Restaurants, accommodation, spas and tourist attractions located in Italy**: Legge 11 March 2026 n. 34 ("Legge annuale PMI", Capo IV, in force since 7 April 2026, applies to reviews published from that date): reviews are lawful only if written by someone who actually used the service, **within 30 days**, without incentives/benefits; the business can request removal of unlawful reviews following the procedure in the law and the AGCM guidelines. Apply these rules to any review widget on such sites.
- Use `aggregateRating` structured data only for genuine, on-page reviews.

<a id="gpsr"></a>
## Product safety information (CON-09): Reg. (UE) 2023/988 (GPSR), art. 19

Applicable since 13 December 2024 to non-food consumer products sold online. Each product offer must show: **manufacturer** name/trade name/trademark, **postal and electronic address**; if the manufacturer is outside the EU, the **EU responsible person** (name, postal and electronic address); **product identification** (picture, type, batch/serial or other identifier); **warnings and safety information** in Italian (language of the country of sale). Add them as a "Sicurezza del prodotto" block on product pages (structured fields, not images of text).

## Other recurring obligations

- **Legal guarantee** 2 years for goods (arts. 128-135); never present it as a paid extra.
- **Geo-blocking** (Reg. 2018/302): do not block or redirect EU customers by nationality/residence without consent.
- **Subscriptions**: cancellation as easy as sign-up; renewal reminders where required by sector rules.
- **Invoicing/receipts**: e-commerce towards consumers in Italy: check corrispettivi telematici/fattura with the accountant (out of scope of the website itself).
