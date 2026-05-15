# Security Policy

## Reporting a vulnerability

If you believe you've found a security vulnerability in Aura, please report
it privately first so we can investigate and ship a fix before the issue is
disclosed publicly.

- **Email:** `security@aura.app` _(placeholder — replace with the real
  contact before the first signed release)_
- **GitHub:** for non-sensitive issues, you may open a regular issue and
  prefix the title with `[security]`. Do **not** include exploit details
  in a public issue.

Please include:

- a description of the issue and its impact,
- a minimal reproduction (steps, code, or sample input), and
- the Aura version / build you tested against.

## Scope

In scope:

- The Aura desktop application (Tauri shell + React frontend + Rust
  backend) shipped from this repository.
- Officially signed and notarized macOS release builds distributed via
  this project's release workflow.

Out of scope:

- Third-party upstream dependencies — please report those to the
  upstream maintainers (Tauri, Strudel, etc.). If a dependency
  vulnerability impacts Aura specifically, we still want to hear about
  it.
- Unofficial or self-built binaries.

## Response SLA

We aim to acknowledge new reports within **5 business days** and to
provide an initial assessment (severity, planned fix window) shortly
after.
