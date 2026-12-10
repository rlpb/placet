# Security policy

## Reporting a vulnerability

Report privately through GitHub: open the repository's **Security** tab and use
**Report a vulnerability**. That creates a draft advisory only the maintainers
can see.

Please do not open a public issue for a security problem.

You can expect a first reply within 7 days. If a fix is needed, the advisory
stays private until a patched release is out, and you are credited in it unless
you ask otherwise.

What counts: a way for `placet-consent.js` to run a blocked script before
consent, or to lose or forge a recorded choice; a script in `scripts/` that can
be made to write outside the folder it was given or to send data anywhere; a
template or header config that weakens a site it is applied to.

What does not: a legal rule placet gets wrong. That is a correction, and the
*Legal update* issue form is the place for it.

## What the scripts touch

`scan.mjs` reads the folder you pass to it and writes a report only where
`--out` says. `audit-live.mjs` visits the URL you pass to it, in a fresh browser
profile with nothing saved, and writes a report only where `--out` says.
`self-host-fonts.mjs` contacts Google Fonts (`fonts.googleapis.com` for the
stylesheet, `fonts.gstatic.com` for the font files) and writes into the folder
you name with `--out`. None of them collects or sends anything else.

## Verifying a download

Every `placet-skill.zip` carries a build-provenance attestation, signed with a
short-lived certificate GitHub issues to the workflow run that made it. It names
the repository, the workflow and the commit:

```bash
gh attestation verify placet-skill.zip --repo rlpb/placet
```

The command exits with an error for a file this repository's release workflow
did not build, including the same file with one byte changed. Each release also
lists the zip's SHA-256 in `SHA256SUMS.txt`:

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing
```

The zip is built only by the release workflow, from a tagged commit, after the
tests and the shared repository checks have passed on that commit.
