# Branch work: feat/896-medical-record-page

Base: dev2. Non-merge commits ahead of dev2: 47 (2026-11-10 → 2026-12-15).

## Medical record / ED (#896)
- Medical record page, ED/PAMS lab request popups, LIS status overlay
- ED imaging + lab requests, test catalog, invoice print
- Medical record chart redesign, live patient finder (+ script error / link fallback fixes)
- Invoice print Close returns to originating page

## EMERG
- Doctor consultation review gate + disposition details page
- Arrival mode made optional
- ED Transfer Summary; discharge summary titles updated

## PAMS (admission)
- Discharge summary form + 15-section print
- OT cases linked to admission, billed on it (OTM + PAMS)
- Ward meal receive/return, cafe charges on admission bill, ward-action lock after bill finalize
- My Patients page, doctor-attributed rounds, consult notifications
- Doctor package builder (ward/category bed line, planned admission)
- Package delivery tracking, nurse-station package checklist, imaging staging to RIS
- Ward medicine issue/return moved to PHAR; charge line qty override
- Unused PAMS pages hidden from menu (RBAC)
- Fix: Waiting List view read removed request fields

## PCARE
- Fix: prescription Details route and inpatient print

## Approval
- Approval Center + invoice waiver approval

## Housekeeping (WBM)
- Cleaning request module, dashboard filters + summary stats
- Cleaning request reason for death, event dispatching

## Pharmacy / LIS / Master
- Pharmacy Sale update; Admission Pending module added then removed from LIS
- UnitOfMeasure master replaces MeasurementUnit; LIS lab dashboard
- Lab result + Dialysis fine tuning

## Accounts / SCM
- External medicine purchase
- Outstanding invoice + advance models, payment entry refactor, PO number on outstanding invoices
- Purchase order fixes, trial balance, settle button, advanced tracking
- Fix: referral party vendors kept out of supplier lists (RMC); share referral

## Misc
- Removed unused CsvImport controller/views + CsvHelper package
- Required fields added on ACARE registration page
- Line removal uses standalone form (valid HTML)
- Version bumps
