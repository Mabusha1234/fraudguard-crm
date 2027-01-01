# CLEARVANT FMS

**Enterprise Fraud Management System**  
*Clarity. Control. Confidence.*

CLEARVANT FMS is a fraud-operations demonstration application. It brings together transaction monitoring, customer risk context, alert triage, investigations, evidence handling, audit history, data-quality checks and management reporting.

## Current application

- **Application version:** 10.36
- **Main application:** `index.html`
- **Marketing website:** `website/` (`index.html`, `features.html`, `about.html`, `contact.html`)
- **Primary runtime:** browser-based HTML, CSS and JavaScript
- **Demo storage:** browser local storage; demo records are fictional
- **Optional LIVE workspace:** Supabase Authentication and separately provisioned database tables; cloud sync is off until explicitly enabled

## Repository structure

| Path | Purpose |
|---|---|
| `index.html` | Current CLEARVANT application; includes its active UI, styles and application logic |
| `website/` | Separate four-page marketing website |
| `README.md` | Product scope, repository map and deployment caveats |
| `script.js` | Legacy standalone FraudGuard prototype; not loaded by the current root application |
| `style.css` | Legacy standalone prototype stylesheet; not loaded by the current root application |

The root application currently contains its own inline styles and application scripts. The legacy `script.js` and `style.css` are retained as historical project files and should not be mistaken for the active application runtime.

## Main capabilities

- Transaction monitoring with configurable amount and risk-score thresholds
- Explainable rule-based risk indicators and analyst review history
- Customer profiles, customer risk context and reassessment history
- Alert Management Centre and alert-to-investigation workflow
- Investigation ownership, review controls, escalation and SLA tracking
- Evidence register and custody history
- Fraud-pattern and relationship analysis for analyst review
- Connected-account movements can link directly to case evidence records; broken or cross-case evidence links are flagged in data-quality checks
- Investigation reports and exported case packs include case-linked payment movements, source classifications, parent links and linked evidence references
- Workspace backups use a versioned CLEARVANT JSON envelope with creation time and workspace metadata; restore previews record counts and accepts earlier raw JSON backups for compatibility
- Audit trail, data-quality checks, management reporting and CSV exports
- Guided product demonstration using fictional sample records
- Featured end-to-end demo investigation (`CASE-7099`): three customer payments totalling R135,000 to one recorded FNB destination, three linked onward movements totalling R118,000 to a Standard Bank destination, two evidence records with source/reliability limitations, and a structured investigation assessment

## Data, security and deployment limitations

- The demonstration dataset is fictional. Reset the Demo Workspace to load the latest featured scenario. The application is **not connected to bank transaction feeds** and does not establish that an activity is fraudulent. The featured onward movements are marked as customer-supplied and are not independently verified.
- Browser local storage is not a production database and does not provide multi-user consistency, centralised backup or server-side audit integrity.
- The optional LIVE workspace depends on a separately configured Supabase project, authentication settings, database tables and appropriate database policies.
- This repository does not currently include a reviewed Supabase schema/migration or row-level security policy set. Do not enable live customer data until those controls have been designed, tested and independently reviewed.
- The application does not yet provide verified institution-level tenant isolation, production role-based authorisation, operational monitoring, disaster recovery or formal regulatory/security certification.
- The Manager / Investigator selector in the Demo Workspace is a presentation simulation only. It is stored in browser local storage and is not an authenticated role or security boundary. Case ownership and handovers are operational demo records, not verified user-account assignments.
- The current repository now includes `docs/LIVE_SECURITY_FOUNDATION.md`, which records the inspected LIVE data model, required tenant-scoped RLS design, migration sequence and security acceptance tests. It is a design specification, not an applied database migration.
- Before any real financial-institution deployment, complete threat modelling, server-side authorisation, tenant isolation, encryption and key management, audit integrity, privacy and retention controls, penetration testing, resilience testing and legal/regulatory review.

CLEARVANT is a product-development and portfolio demonstration project, not a certified or production-approved banking system.


## Fraud team oversight

The Team Oversight workspace gives managers an analyst-by-analyst view of assigned investigations, active workload, SLA status, QA queues, recorded next actions and chronological case/audit activity. It is derived from existing case assignments, case timelines and audit events. It does not claim to measure time spent, offline work or unrecorded activity, and operational indicators should be interpreted alongside case complexity and blockers.

## Daily operations queue and warning centre

The Daily Operations Queue builds a prioritised task list from active cases, including overdue and approaching SLAs, returned or awaiting QA cases, missing next investigative actions, unassigned cases and cases with no recorded update for at least three calendar days. Analysts can filter by case owner, open cases directly and export the derived work queue to CSV. The Manager Warning Centre summarises overdue, stalled, unassigned and QA follow-up cases across the workspace.

The queue is derived from existing local workspace records. It does not automatically assign cases, alter case data, send notifications, schedule background jobs or measure time spent. A stalled indicator means only that no update is recorded in the case's `updated` field (falling back to `created`); it is not proof that work has stopped. SLA dates and paused status are read from the case record.

## Investigation workflow shortcuts

The case review form includes reusable next-investigative-action templates for source of funds, beneficiary verification, connected-account analysis, transaction pattern review, customer contact, evidence validation, external institution information requests and supervisor QA remediation. Templates append to existing next-action text rather than overwrite it. Investigators must tailor each prompt to the case and distinguish planned work from completed work. Saving the review uses the existing case timeline and audit mechanisms.

Templates do not perform checks, contact customers or institutions, verify evidence, or establish findings. External information requests must use approved and lawful channels.

## Evidence intelligence and investigation QC

The Evidence Intelligence & Investigation QC page runs advisory checks on linked evidence metadata and case reasoning. It flags missing references/descriptions, unclear source or format, unverified integrity, unassessed reliability, customer-supplied material without independent corroboration, recorded contradictions, incomplete collection/custody details, missing investigative findings, alternative explanations, next actions and outcome rationale. Findings are prioritised High, Medium or Low and can be exported as a QC CSV.

These checks inspect recorded fields only. They do not authenticate documents, independently verify bank records, decide legal admissibility, prove fraud or certify a case as complete. A warning is a prompt for human review; absence of warnings is not assurance.

## Manager case review and QA dashboard

The Manager Case Review & QA page provides a queue for investigations submitted for supervisor review, plus returned and approved case views. Supervisors can inspect structured findings, alternative explanations, next actions, linked evidence and rules-based Evidence QC prompts before recording an approval or return. Decisions require a reviewer identity and written rationale; returns require corrective actions. If High-priority QC prompts remain, approval requires a substantive explanation of how those issues were considered or mitigated. QA decisions are recorded in the case timeline and audit trail.

Approval does not automatically close an investigation. It records the supervisor's QA decision; case closure remains a separate workflow step. Queue metrics reflect recorded fields and do not measure employee effort, time spent or offline activity.

## Customer contact and interview history

Each investigation includes a structured contact log for dated customer contact attempts. Records capture the approved contact method, result, questions or purpose, customer explanation, investigator assessment and optional follow-up date. A successful contact requires a recorded explanation or an explicit note that no substantive explanation was provided. Failed attempts remain distinct from customer statements. Each entry is retained in the case workspace, added to the case timeline and audit trail, and attributed to the current demo actor.

The log is a documentation aid, not a communications channel: it does not place calls, send messages, verify customer identity or schedule reminders. Use only institution-approved contact channels and follow applicable customer confidentiality and tipping-off controls.

## Customer follow-up tracker\n\nA central follow-up worklist aggregates dated follow-up commitments from investigation contact logs. It highlights overdue, due-today, upcoming and completed items; filters by status and assigned investigator; opens the originating case; and exports the worklist to CSV. Marking a follow-up complete requires an outcome note and records the completion timestamp, actor, case timeline event and audit event. The tracker does not send reminders, contact customers or schedule calendar events.\n

## v10.32 — Investigation Action Register

- Adds a central register for multiple investigative actions per case, separate from customer follow-ups and the overall case SLA.
- Actions record a title, optional context, accountable investigator/team, due date, creator and timestamp.
- Central filters and metrics show open, overdue, due-today, in-progress, completed and unassigned work.
- Investigators can start an action or complete it with a required outcome note; completion is recorded in the case timeline and audit trail.
- CSV export supports operational review.
- This is an internal tracking feature only: it does not send notifications, schedule work externally or verify offline activity.


## v10.33 — Investigation Decision Register

- Adds a formal, append-only decision history to each investigation for material decisions made during the case lifecycle.
- Each entry records decision type, the decision itself, a required rationale, evidence / records relied upon, an alternative explanation or option considered, the recorder and optional reviewer / approver name.
- A central register filters decisions by type and case, provides summary metrics and supports CSV export.
- Entries are added to the case timeline and audit trail. Existing entries are retained when the current case assessment changes.
- A named reviewer is not proof of approval; the register does not enforce segregation of duties, alter case status or create regulatory filings.
