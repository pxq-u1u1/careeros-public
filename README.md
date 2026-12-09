# CareerOS

[Open CareerOS](https://careeros-public-alpha.vercel.app/)

The public production site is connected to this repository on Vercel. Updates to `main` are automatically deployed; preview deployments retain Vercel authentication.

An independent, privacy-first job application workspace. Start with an empty profile, save jobs, compare job descriptions with verified evidence, prepare editable drafts and track applications. No account, API key or shared applicant database is required.

## Run locally

Requires Node.js 22+. No additional runtime or packages are needed.

```sh
npm test
npm run build
npm start
```

The app runs on port 3000. Set `PORT` to change it. There are no third-party JavaScript dependencies, package installation hooks, external fonts or analytics.

## Deploy on Vercel

Import this GitHub repository into Vercel. Keep the framework preset as **Other**, build command **npm run build**, and output directory **dist**. No environment variables are needed. `vercel.json` supplies the settings and security headers. Git-linked projects redeploy when their production branch changes.

## Features

- Blank, editable profile containing the visitor's own verified facts.
- Application create/edit/delete, stage tracking, full JD, deadline and notes.
- Transparent **local keyword coverage**, recalculated for the visitor's profile. This is not an AI evaluation, eligibility check or hiring probability.
- Editable factual cover-letter and email templates, plus an AI briefing prompt to review and paste into an AI service of the visitor's choice. Drafts are session-only; download them before leaving.
- Local document storage in IndexedDB; PDF, DOCX and TXT up to 10 MB each. File parsing is not included.
- Workspace JSON backup/import and formula-safe CSV export. JSON backups include file metadata, not attachment bytes. Download attachments separately.
- Fictional example workspace, explicitly opt-in and clearly labelled.
- Optional Manifest V3 Chrome extension for user-triggered contact-field filling on the current main page. It never clicks Submit, uploads resumes, checks consent boxes or answers eligibility questions.

## Autofill extension

1. Download the ZIP from the app's Apply assistant page or build `dist/downloads/careeros-autofill.zip` locally.
2. Unzip; open `chrome://extensions`, enable Developer mode, click **Load unpacked**, select the unzipped directory.
3. Add contact details to My profile. From Material studio, export an autofill JSON package.
4. Open an employer's application page, click the extension, select the JSON, review the destination hostname and explicitly consent to filling.
5. Review the supported filled fields and complete the rest yourself. Separate name components are left for manual entry because naming conventions differ. Cross-origin embedded forms and custom controls may require manual entry.

The extension requests only `activeTab` and `scripting`; there are no persistent all-site host permissions. Imported details stay in popup memory and are discarded when it closes.

## Privacy boundaries

- Profile and application records are stored under `careeros.public.workspace.v1` in the visitor's localStorage. Attachments use the dedicated `careeros-public-documents-v1` IndexedDB database.
- No previous personal workspace is imported, migrated or embedded. No original resume, private application ledger, inbox data, ChatGPT Site identity, database binding, account token or secret belongs in this repository or deployment.
- Different browser profiles have separate data. Users sharing one browser profile share its stored workspace. There is no cloud authentication or cross-device sync in this edition.
- No profile or attachment is sent to CareerOS servers. Exporting an autofill package creates a local file; filling an employer page shares the included contact details with that page only after the visitor explicitly chooses it.
- Pasting an AI prompt into another service shares the included profile with that service. Review it first.
- Clear workspace deletes records and attachments from this app's local storage. Browser storage can also be lost through browser settings or eviction; keep backups.
- Public GitHub account and commit metadata is visible. Removing content from the current branch does not erase older Git commits, forks, caches or prior copies.

## Verification

Run `npm test` for state isolation, input validation, meaningful profile-dependent scoring, truthful material generation, narrow autofill packages and CSV injection protection. The extension can also be exercised against `tests/autofill-fixture.html` with fictional data.

## Scope

This is a usable public edition of the workflow, not a background mass-application bot. It does not access a private email inbox or connect to the original private platform. Automated job crawling, account-based cloud sync and server-driven browser agents are not included.
