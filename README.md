# CLEARVANT FMS

**Enterprise Fraud Management System**

Clarity. Control. Confidence.

CLEARVANT FMS is a fraud-operations portfolio application covering transaction monitoring with configurable amount and queue-score thresholds with mandatory analyst rationale and retained decision history for monitoring decisions, customer risk context, investigations, evidence custody history, audit trails and reporting. Case-pack exports include evidence chain-of-custody entries. Data-quality checks flag duplicate evidence IDs, custody hand-off mismatches, and missing custodian or storage details.

The application currently maintains separate LIVE and DEMO workspaces. DEMO data is fictional. LIVE functionality and data availability depend on the configured Supabase environment. The application is not a bank integration and is not represented as certified or production-approved.

## Project
- Main application: `index.html`
- Current application version: 10.17
- Existing legacy browser-storage keys and database identifiers are intentionally retained for compatibility.

## Important
This repository is a product-development and demonstration project. Validate security controls, server-side authorisation, data protection, operational resilience and regulatory requirements before any real financial-institution deployment.
\n\n### Customer risk reassessment (v10.8)\n- Manual customer risk reclassification requires a rationale.\n- Each review records prior and new classification, analyst and timestamp.\n- Customer 360 displays reassessment history; each change is added to the audit trail.\n\n### SLA pause/resume rationale (v10.9)\n- Pausing or resuming an investigation SLA requires a non-empty reason.\n- The reason is recorded in the case timeline and audit trail with the analyst and timestamp.\n- Existing SLA pause state remains compatible with legacy case records.\n\n### Management backlog ageing (v10.14)\n- Management overview now groups open investigations into 0–2, 3–7, 8–14 and 15+ day ageing buckets.\n- Highlights oldest case age, High/Critical backlog, unassigned cases and paused SLAs.\n- Paused cases remain visible in backlog ageing but are excluded from overdue and due-soon counts.\n

### v10.14 – Management transaction risk trend
- Added a rolling 30-day management comparison against the preceding 30 days.
- Reports transaction count, gross transaction value, high-risk indicator count and high-risk transaction value.
- Includes explicit coverage and interpretation notes: risk scores are review indicators, not confirmed fraud, and gross transaction value is not confirmed loss.


### v10.14 – Executive management report export
- Management CSV now begins with a KPI summary, including case backlog, SLA, ownership, backlog ageing and rolling 30-day transaction risk comparisons.
- Includes investigation-level detail rows after the summary.
- Paused SLAs are excluded from overdue and due-soon KPI counts.
- Risk indicators and gross transaction value are explicitly distinguished from confirmed fraud and confirmed loss.


### v10.14 — Client-ready executive reporting
- Added a CLEARVANT-branded, self-contained HTML executive management report download.
- Includes investigation KPIs, rolling 30-day transaction risk indicators, case register, and scope/interpretation caveats.
- The downloaded report can be printed or saved as PDF from the browser; existing management CSV export remains available.


### v10.14 — Guided executive reporting walkthrough
- Extended the existing client presentation walkthrough with a dedicated management reporting stage.
- Guides presenters to the CLEARVANT executive report and explains the PDF-ready export.
