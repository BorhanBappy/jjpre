# TODO: hard-coded billing strings to remove

String conventions accepted only as a stop-gap (no migration mid-slice). Each entry: where, why it exists, target design.

## PAMS doctor package (added 2026-12-02)

| String | Where | Target |
|---|---|---|
| `[ADM-PKG]` / `[ADM-PKGCOVER]` Notes markers | `PamsPackageService.PriceMarker` / `CoverMarker`, read by `PamsAdmissionJournalService` | `PatientChargeLine.SourceType` (enum) + `SourceId` (package id) — needs migration + backfill |
| `ChargeType = "Package"` / `"Package Cover"` | `PamsPackageService.PackageChargeType` / `CoverChargeType` | ChargeType enum |
| Medicine allowance matches `ChargeType == "Drug"` | `PamsPackageService.DrugChargeType` (mirrors the literal in `MedicineFlowService`) | ChargeType enum shared by MedicineFlowService and the package |
| GL transaction code `"PPC"` | `PamsPackageService.PackageGlCode` | same pattern as `PWV`; fine while codes are seeded constants, revisit with a GL-mapping config |

## Older items (from earlier slices)

- Other `[ADM-*]` markers (`[ADM-DRUG]`, `[ADM-DLY]`, `[ADM-LAB]`, bed/round markers) → `PatientChargeLine.SourceType` + `SourceId`.
- `ChargeType` free string → enum.
- Duplicated `sectionOrder` / `SectionIcon` across AdmissionInvoice Index and Print views (keep as a sort hint that appends unknown types, never a filter).
- `ChargeTypeForCategory` matches `MedicalServiceCategory.Name` instead of `Code`.
- DLY `DLY-HD-SESSION` service codes.
