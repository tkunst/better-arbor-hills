# ADR 001: Google auth, service account for Sheets, OAuth-as-user only to create Drive files

**Status:** accepted (Trisha, 2026-12-05). Mirrors arbor-hills-monitor
[ADR 076](https://github.com/tkunst/arbor-hills-monitor/blob/main/docs/decisions/076-google-auth-service-account-vs-oauth.md),
which holds the full context and failure table.

## Context

This site is static and has no Google API code today. Its pages, handouts and tools are
built from data that lives in Google Sheets and Drive folders shared with the monitor
and with Trisha's private workspace. Any script added here that reads or writes those
must follow the same auth rule, so the site never grows a third pattern.

## Decision

1. **Reading or editing Google Sheets: a service account, shared on the Sheet (or its
   folder) as Editor.** No OAuth consent flow, no browser login.
2. **One service account per system; keys never shared or committed.** A build script
   in this repo would get its own service account, its key in a GitHub secret.
3. **Creating or uploading files in Trisha's Drive: OAuth-as-user with the narrowest
   scope, only where a service account cannot work** (a service account on a personal
   Gmail has no storage quota). Prefer having Trisha create the file in a shared folder
   and letting the service account edit it.
4. **No new OAuth clients or consent screens without Trisha's go.**
5. **Never the Google Drive desktop mount** in scripts or jobs.

## Consequences

- A 403 "caller does not have permission" means the Sheet/folder is not shared with the
  service account: share it as Editor and rerun.
- A storage-quota 403 means a service account tried to create a file: use rule 3.
- See monitor ADR 076 for key-leak and token-revocation recovery.
