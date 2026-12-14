# Security Policy

## Privacy & Offline Guarantee

**Malayalam Offline Dictionary Extension** is designed from the ground up with strict privacy and security guarantees:

- **100% Offline**: All dictionary lookups run locally against the bundled `dictionary.json` inside the Chrome extension package. The extension makes **zero** external network requests (`fetch` is used solely to load `chrome.runtime.getURL('dictionary.json')`), uses no external CDNs, and includes no analytics or telemetry.
- **Zero Data Collection**: Selected text, browsing history, and translations are never logged, stored persistently, or transmitted anywhere.
- **Least-Privilege Permissions**:
  - `contextMenus`: Adds the right-click **Translate selection to മലയാളം** menu item when text is selected.
  - `activeTab` & `scripting`: Injects `content.js` and `styles.css` **only on demand** into the active tab after you explicitly click the context menu option. No `<all_urls>` host permissions or always-on content scripts are used.
- **XSS & CSP Hardening**:
  - All user-selected strings and dictionary meanings are rendered strictly via DOM `textContent` (never `innerHTML` or HTML string interpolation).
  - A strict Manifest V3 `content_security_policy` (`default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self';`) enforces local-only execution and blocks remote scripts or connections.

## Supported Versions

Only the latest release on the `main` branch is actively supported with security updates.

| Version | Supported |
| ------- | --------- |
| 1.0.x   | Yes       |

## Reporting a Vulnerability

If you discover a security or privacy issue in this extension:

1. **Please do not open a public GitHub issue** with exploit details.
2. Instead, report it privately via **GitHub Security Advisories** (**Security → Advisories → Report a vulnerability** on this repository) or contact the repository maintainer directly.
3. Include a clear description of the issue, steps to reproduce, and affected file(s).

We will review reports promptly and release a fix as quickly as possible.
