# OpenGRC | Risk register

Bring one question to the review meeting. Who will do what, and when will we revisit the decision?

**Offline prototype** · [Review a sample register](example.json) · [Inspect the validation logic](model.js)

Download the ZIP from **Code**, extract it and open **index.html** with both JavaScript files beside it. Edit the recovery example or clear it. Record a risk, owner, action, review date and status. Export a JSON snapshot before closing, then import it at the next meeting. Import replaces the list after confirmation. Files must be at most 1 MB.

## Two-minute walkthrough

Import [example.json](example.json). The open payroll risk scores 15. The closed risk retains its historical score of 20 and appears last. Edit payroll likelihood from 3 to 2, save, then export and import that file. The revised score should be 10, and the owner should still be Finance. Reloading the page discards changes.

## Run a review

1. Write a consequence a business owner could recognize. “If the restore fails, payroll may miss Friday’s cutoff.”
2. Rate impact and likelihood from 1 to 5. Use 1 for minor or unlikely and 5 for severe or very likely. Agree on a time horizon before comparing risks.
3. Record the next action. For acceptance, include the approving role and rationale. Revisit both open and accepted items on the review date.
4. Close only after recording the evidence reference in the action. Export again.

The register sorts active items by impact × likelihood, then lists closed items. Review dates use UTC. Scores are ordinal prompts for discussion. Equal scores may represent very different outcomes.

## Boundaries

Single-user prototype. No authentication, encryption, audit history or compliance certification. Use fictional data. The page keeps entries in memory and exported files are plain text. Test import validation and simulated form interactions with `node test.js && node interaction.test.js` on Node 20+.
