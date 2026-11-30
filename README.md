# IntuneScope

**See every Intune assignment, and what a group or filter really drives.**

**IntuneScope** is a free, open-source browser app for **Microsoft Intune administrators**. Sign in to your own tenant and it loads your policies, apps and scripts with their assignments, so you can answer "what does this group get?" and "where is this filter used?" in seconds.

**No PowerShell. No backend. No installation.** Just a modern browser.

### [🚀 Launch IntuneScope](https://intunescope.app/) · [📖 Read the write-up](https://www.simsenblog.dk/2026/11/21/introducing-intunescope/) · [🐛 Report an issue](https://github.com/Simsen/IntuneScope/issues)

> [!IMPORTANT]
> **Early preview.** Explorer is read-only and safe to try in any tenant. **Editor changes assignments in your tenant**: try it in the demo first, test it in a non-production tenant, and keep the JSON backup it downloads before every run.

## What you can do

| View | What it shows |
| --- | --- |
| **Policies** | Every object with its targets, assignment filters and filter mode, across all platforms. Click a group or filter to open it in its lookup. |
| **Group lookup** | Pick an Entra group, or **All Users** / **All Devices**, and see every policy, app, script and remediation that includes or excludes it. Assignments inherited through **parent groups** (nested membership, any depth) are included and marked *via &lt;parent&gt;*. |
| **Filter lookup** | Pick an assignment filter and see everything that uses it, in include or exclude mode. |
| **Export** | Excel (`.xlsx`, with an *About* sheet) or CSV, one row per assignment. |
| **Bulk edit** *(Editor)* | Add, replace or remove assignments, or change filters, across many policies: preview → JSON backup → apply → verify. |

**Not ready to sign in?** Click **Try the demo** on the start page for a Contoso sample tenant with both Explorer and Editor, no sign-in needed.

### What it reads

Settings catalog & endpoint security · Device configuration · Compliance · Apps · Platform scripts (Windows) · Shell scripts (macOS) · Remediations · Windows feature, quality and driver updates · Administrative templates (ADMX) · Endpoint security (legacy) · Assignment filters · Entra groups

## Why IntuneScope?

| Feature | What it means |
| --- | --- |
| **One view of every assignment** | No clicking through each policy's *Assignments* tab, workload by workload. |
| **Nested groups** | Group lookup includes what a group inherits from its parent groups. |
| **Your own tenant** | Multi-tenant Microsoft Entra sign-in with delegated permissions. |
| **Read-only by default** | Explorer can't change anything. Write access lives in a **separate** Editor app registration that your tenant can approve, restrict or skip. |
| **No backend** | Your browser talks directly to Microsoft Graph. Data is held in memory only and discarded when you close the tab. Only anonymous page visits are counted. |
| **Open source** | Review the code, report issues or self-host. |

## Two modes, two app registrations

| | **Explorer** | **Editor** |
| --- | --- | --- |
| Purpose | Browse, look up, export | Everything in Explorer, plus bulk edit of assignments |
| Access | Read-only | Writes **assignments** of settings catalog, endpoint security, device configuration and compliance policies |
| App registration | Its own | A **separate** one, so a tenant can approve Explorer without ever granting write |

You can restrict Editor further with *Assignment required* on its enterprise app and with Conditional Access.

## Permissions and privacy

**Explorer** requests these **delegated, read-only** Microsoft Graph permissions:

| Permission | Why it is needed |
| --- | --- |
| `DeviceManagementConfiguration.Read.All` | Settings catalog, endpoint security, device configuration, compliance, update profiles, ADMX, assignment filters. |
| `DeviceManagementApps.Read.All` | Apps and app assignments. |
| `DeviceManagementScripts.Read.All` | Platform scripts, macOS shell scripts, remediations. |
| `Group.ReadBasic.All` | Resolve group IDs to names and search groups (basic properties only). |
| `GroupMember.Read.All` | List the groups a group is nested in (`transitiveMemberOf`), so Group lookup includes inherited assignments. |
| `User.Read` | Signed-in user and tenant name. |

**Editor** requests the same, except `DeviceManagementConfiguration.ReadWrite.All` replaces the read-only configuration permission.

The app uses **MSAL.js with authorization code + PKCE** and no client secret. All permissions need admin consent. Tokens are cached in the browser tab's `sessionStorage`, so they are gone when you close the tab.

intunescope.app counts page visits with [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/): no cookies, no stored IP addresses, and nothing about your tenant. The Content-Security-Policy allows only Microsoft sign-in, Microsoft Graph and the Cloudflare beacon.

> [!NOTE]
> Delegated permissions never exceed the signed-in user's own rights: **Intune RBAC and scope tags still apply.** If your role can't see an object, IntuneScope can't either, and every lookup says which workloads were and weren't searched.

### Admin consent

A Global Administrator, Privileged Role Administrator or Cloud Application Administrator can approve the app for the whole tenant:

```text
Explorer: https://login.microsoftonline.com/organizations/adminconsent?client_id=<CLIENT_ID>
Editor:   https://login.microsoftonline.com/organizations/adminconsent?client_id=<EDITOR_CLIENT_ID>
```

## How Editor writes

Editor never changes policy settings, apps or scripts, only assignments. Apps, scripts, remediations, Autopilot, security baselines and other templates are loaded **read-only** so lookups are complete.

1. **One platform per batch.** Assignment filters are platform-specific and Graph doesn't validate the pairing, so IntuneScope enforces it.
2. **Preview from a fresh read**, before and after for each policy. Filters are never placed on exclusions, even where Graph would accept it.
3. **A JSON backup downloads first**, with a ready-to-POST restore body for each policy.
4. **Compare and skip.** Each policy is read again just before writing. If it changed since the preview, it is *not* written.
5. **Verify.** Every policy is read back after writing and compared. Results: Succeeded, Failed, Skipped, Changed since preview or Verification failed, plus a downloadable execution report.

> [!WARNING]
> Runs are not atomic: policies that succeeded stay changed even if others fail. Policies with assignments from a policy set are not edited.

## Limits (by design)

- **Nested groups go upward only.** Group lookup adds what a group inherits from its parent groups; it doesn't expand child groups. Policies, Filter lookup and exports list the group that is actually assigned.
- **Not device-level resolution.** IntuneScope shows what targets a group or filter, not what a specific device ends up receiving.
- **Scope tags** silently reduce what Graph returns. Results are labelled accordingly; zero results reads *No references found in the workloads you can see*.

## Upgrading an existing registration

| From | What to do |
| --- | --- |
| **Before v0.1.9** | `GroupMember.Read.All` is now required. Add it (delegated) to the Explorer **and** Editor registrations and re-run both admin consent links. Until an admin approves it, non-admins see *Need admin approval*. |
| **Older Editor registration** | Add `DeviceManagementApps.Read.All` and `DeviceManagementScripts.Read.All` to the Editor registration and re-run its admin consent link. Until then Editor still works, but apps and scripts show as *not read*. |

## Self-hosting

You can run IntuneScope with your **own Entra app registrations**.

1. **Microsoft Entra admin center → App registrations → New registration.** Platform **Single-page application**, redirect URI = the exact URL you'll host on, with trailing slash, plus `http://localhost:5173/` for development.
2. Add the Explorer permissions above and grant admin consent.
3. *Optional:* a second registration with the Editor permissions and the same redirect URIs.
4. `cp .env.example .env.local` and set `VITE_CLIENT_ID` (and `VITE_EDITOR_CLIENT_ID` for Editor).

No client secret is needed.

### Run locally

```bash
git clone https://github.com/Simsen/IntuneScope.git
cd IntuneScope
cp .env.example .env.local   # set VITE_CLIENT_ID
npm install
npm run dev                  # http://localhost:5173
```

### GitHub Pages

1. In your fork: **Settings → Pages → Source: GitHub Actions**.
2. Set repository **variables** `VITE_CLIENT_ID`, optionally `VITE_EDITOR_CLIENT_ID`, and `PAGES_DOMAIN` for a custom domain.
3. Every push to `main` deploys. The site ships with a strict Content-Security-Policy.

The Cloudflare Web Analytics snippet is only added when GitHub Actions builds `Simsen/IntuneScope`, so forks and local builds don't report to it.

## Development

Static single-page app: React + TypeScript + Vite.

```bash
npm test           # unit tests
npm run typecheck
npm run build      # output in dist/
```

Before changing Editor, run through [docs/editor-live-test-checklist.md](docs/editor-live-test-checklist.md) in a test tenant.

## Contributing and feedback

IntuneScope is a community project. Reports of workloads that are missing or shown wrong are especially valuable.

- [Report a bug or request an improvement](https://github.com/Simsen/IntuneScope/issues)
- [Read the introduction on simsenblog.dk](https://www.simsenblog.dk/2026/11/21/introducing-intunescope/)

When reporting a problem, include the view, the workload and a sanitized error message. **Never include tenant IDs, group names from production, tokens or exported files.**

## License and disclaimer

Licensed under the **MIT License**. See [LICENSE](LICENSE).

IntuneScope is an **independent community project**, not an official Microsoft product, and not affiliated with, endorsed by or supported by Microsoft. Microsoft, Intune and Entra are trademarks of the Microsoft group of companies.
