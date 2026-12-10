# Business identity on the website (Italy)

Never invent any of these data. Ask the owner, or read them from the visura camerale / invoices they provide. Use `{{PLACEHOLDERS}}` until the real values are given, and list them as "dati da fornire" in the final report. Template: `assets/templates/legal-footer.html`.

<a id="piva"></a>
## Partita IVA in the home page (BIZ-01, BIZ-02)

Art. 35, comma 1, DPR 633/1972 (as amended by DPR 404/2001): the VAT number must be shown "nella home-page dell'eventuale sito web". The Agenzia delle Entrate (Risoluzione 60/E of 16 May 2006) clarified that it applies to **every VAT-registered subject with a website about its activity, even if the site is only promotional and sells nothing online**. Sanction: administrative fine (art. 11 D.Lgs. 471/1997, commonly quoted as €250–2,000).

Implementation: put it in the **footer of every page** (so the home page is covered automatically): `P.IVA 01234567890`. `scan.mjs` validates the check digit (Luhn-like algorithm on 11 digits): an invalid number is worse than none. Professionals and sole traders show it too. Associations without VAT show the codice fiscale instead.

<a id="company"></a>
## Companies (BIZ-04): art. 2250 c.c.

Società must show in documents, correspondence **and on their website**: company name and legal form; registered office (sede legale); Registro Imprese office and registration number (REA number is customary); for S.p.A./S.r.l./S.a.p.a. the **capitale sociale actually paid** as per the last balance sheet ("i.v." only if fully paid); "società con socio unico" where applicable; "in liquidazione" where applicable. Groups: the entity exercising direction and coordination (art. 2497-bis c.c.). PEC is not strictly required on the site but strongly recommended.

<a id="ecommerce-info"></a>
## Information-society services (D.Lgs. 70/2003, art. 7)

Any site offering services or selling online must make easily, directly and permanently accessible: name/company name; geographic address of establishment; contact details enabling rapid, direct communication, **including e-mail**; Registro Imprese/REA number; VAT number; for activities subject to authorisation, the supervising authority; for **regulated professions**: professional body (Ordine/Albo) and registration number, professional title and the State where it was granted, reference to the applicable professional rules; prices clearly indicated, stating whether taxes and delivery costs are included.

<a id="professions"></a>
## Regulated professions (M-BIZ-1)

Lawyers, doctors, psychologists, architects, engineers, accountants, etc.: add Ordine, province and registration number; check the professional code of conduct on advertising (e.g. no comparative or suggestive advertising, rules on testimonials for health professions). Health professionals: medical advertising rules (L. 175/1992 as amended); check the guidelines of the relevant Ordine.

<a id="contacts"></a>
## Real contact details (BIZ-03)

Show a real e-mail address (not only a form), phone if available, and the physical address. Use `mailto:` and `tel:+39…` links (E.164 format). Keep name, address and phone identical across the site, Google Business Profile and directories (NAP consistency also helps local SEO). Add `LocalBusiness`/`Organization` JSON-LD with `vatID` (`seo.md#schema`).
