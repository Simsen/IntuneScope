import { CLIENT_ID, EDITOR_CLIENT_ID } from "../config";
import { GitHubLink } from "./Shared";

// Grants the app's statically configured (read-only) permissions for the whole tenant.
const consentUrl = `https://login.microsoftonline.com/organizations/adminconsent?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(
  window.location.origin + "/",
)}`;

const editorConsentUrl = `https://login.microsoftonline.com/organizations/adminconsent?client_id=${EDITOR_CLIENT_ID}&redirect_uri=${encodeURIComponent(
  window.location.origin + "/",
)}`;

const STEPS = [
  ["Policies", "Every policy with its targets, filters and filter mode — across all platforms."],
  ["Group lookup", "Pick an Entra group and see every policy, app and script that references it."],
  ["Filter lookup", "Pick an assignment filter and see where it is used, in include or exclude mode."],
  ["Export", "Excel or CSV, one row per assignment — ready to filter and pivot."],
];

export function Landing({
  onSignIn,
  onEditorSignIn,
  onDemo,
  canSignIn,
  canEditor,
  error,
}: {
  onSignIn: () => void;
  onEditorSignIn: () => void;
  onDemo: () => void;
  canSignIn: boolean;
  canEditor: boolean;
  error?: string | null;
}) {
  return (
    <div className="app wide">
      <header className="top">
        <div className="top-row">
          <span className="brand">
            IntuneScope<span className="muted">.app</span>
          </span>
          <GitHubLink />
        </div>
      </header>

      <main className="landing">
        <section className="hero">
          <h1 className="hero-title">Every Intune Assignment. One Clear View.</h1>
          <p className="lead">
            Browse policies, look up any Entra group or assignment filter, and export the result — straight from your browser. No PowerShell,
            no install.
          </p>
          {error && (
            <div className="card error-card">
              <h2>Sign-in failed</h2>
              <p className="small">{error}</p>
            </div>
          )}
          <div className="signin">
            <button className="btn" onClick={onSignIn} disabled={!canSignIn}>
              Sign in with Microsoft — Explorer
            </button>
            {canEditor ? (
              <span className="soon-wrap">
                <button type="button" className="btn secondary editor-btn" aria-describedby="editor-tip" onClick={onEditorSignIn}>
                  Sign in as Editor <span className="tag warn">Read/write</span>
                </button>
                <span id="editor-tip" role="tooltip" className="tip">
                  Bulk-update assignments and filters across many policies — every change is previewed, backed up and verified. Uses a separate app
                  registration with write permission.
                </span>
              </span>
            ) : (
              <span className="soon-wrap">
                <button
                  type="button"
                  className="btn secondary soon"
                  aria-disabled="true"
                  aria-describedby="editor-tip"
                  onClick={(e) => e.preventDefault()}
                >
                  Sign in as Editor <span className="tag warn">Coming soon</span>
                </button>
                <span id="editor-tip" role="tooltip" className="tip">
                  In the making: bulk-update assignments and filters across many policies in one go — with preview, backup and verification built in.
                </span>
              </span>
            )}
            <button type="button" className="btn ghost demo-btn" onClick={onDemo}>
              Try the demo — Contoso sample tenant, no sign-in
            </button>
          </div>
          <p className="note muted small">
            Runs entirely in your browser — tokens and tenant data go only to Microsoft. Explorer requests read-only permissions.
          </p>
        </section>

        <section>
          <h2 className="section-title">What you can do</h2>
          <ol className="step-grid four">
            {STEPS.map(([t, d], i) => (
              <li className="step" key={t}>
                <span className="step-num">{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="faq">
          <h2 className="section-title">Before you start</h2>
          <details>
            <summary>Requirements</summary>
            <div className="faq-body">
              <ul>
                <li>A Microsoft Entra work account with an Intune role that can read the objects you want to see (e.g. Read Only Operator).</li>
                <li>Admin consent for IntuneScope Explorer in your tenant — asked on first sign-in.</li>
                <li>A modern browser. Nothing is installed.</li>
              </ul>
            </div>
          </details>
          <details>
            <summary>Permissions</summary>
            <div className="faq-body">
              <p>Explorer uses delegated, read-only Microsoft Graph permissions:</p>
              <ul>
                <li>
                  <code>DeviceManagementConfiguration.Read.All</code> — configuration, compliance, endpoint security, update profiles, filters
                </li>
                <li>
                  <code>DeviceManagementApps.Read.All</code> — apps and their assignments
                </li>
                <li>
                  <code>DeviceManagementScripts.Read.All</code> — platform scripts, shell scripts, remediations
                </li>
                <li>
                  <code>Group.ReadBasic.All</code> — group names and search
                </li>
                <li>
                  <code>GroupMember.Read.All</code> — which groups a group is nested in, so Group lookup includes inherited assignments
                </li>
                <li>
                  <code>User.Read</code> — who signed in, and the tenant name
                </li>
              </ul>
              <p>
                <strong>Editor</strong> is a separate app registration (IntuneScope Editor) with delegated{" "}
                <code>DeviceManagementConfiguration.ReadWrite.All</code>, <code>DeviceManagementApps.Read.All</code>,{" "}
                <code>DeviceManagementScripts.Read.All</code>, <code>Group.ReadBasic.All</code>, <code>GroupMember.Read.All</code> and{" "}
                <code>User.Read</code>. It writes only
                assignments of Settings Catalog, Endpoint Security, Device configuration and Compliance policies — never apps, scripts or policy
                settings. Apps, scripts and remediations are read-only, so group and filter lookups stay complete. Tenants can approve Explorer without ever granting write, and restrict Editor with user assignment and Conditional Access.
              </p>
              <p>
                Delegated permissions never exceed your own Intune role. Admins can pre-approve the apps with the{" "}
                <a href={consentUrl}>Explorer admin consent link</a>
                {canEditor && (
                  <>
                    {" "}
                    and the <a href={editorConsentUrl}>Editor admin consent link</a>
                  </>
                )}
                .
              </p>
            </div>
          </details>
          <details>
            <summary>Privacy &amp; security</summary>
            <div className="faq-body">
              <ul>
                <li>No backend. The app is static files; your browser talks directly to Microsoft.</li>
                <li>Tenant data is held in memory only and is gone when you close the tab.</li>
                <li>Page visits are counted with Cloudflare Web Analytics, without cookies. Tenant data and tokens never go to Cloudflare.</li>
                <li>No secrets. Open source (MIT).</li>
              </ul>
            </div>
          </details>
          <details>
            <summary>Troubleshooting</summary>
            <div className="faq-body">
              <ul>
                <li>
                  <strong>Need admin approval</strong> — ask a Global/Privileged Role/Cloud Application Administrator to use the admin consent link.
                </li>
                <li>
                  <strong>Some workloads show 403</strong> — your Intune role can't read that workload. IntuneScope tells you what it could not search.
                </li>
                <li>
                  <strong>Fewer objects than expected</strong> — scope tags limit what your role can see.
                </li>
              </ul>
            </div>
          </details>
        </section>
      </main>
    </div>
  );
}
