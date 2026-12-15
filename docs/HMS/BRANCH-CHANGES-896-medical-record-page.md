# Branch changes — `feat/896-medical-record-page`

Base: `dev2`. All changes below are **uncommitted** (28 modified/added tracked files + 19 new untracked files, ~3,085 insertions / 575 deletions on tracked files).

---

## 1. What was improved

### 1.1 New: ACARE Medical Record page (read-only longitudinal chart)
- New route `ACARE/MedicalRecord/Index` — patient search picker, or full chart when `patientId` is given.
- Banner: name, age, current status, current doctor, alerts.
- "Where is the patient right now" block: ER / IPD / NONE, place, tag, reason, duration, active OT.
- Tabs: Summary, Timeline (ER/IPD encounters), Vitals, Medicines (current meds highlighted), Results (critical + pending tests), Notes, Episode steps, Allergies, Problems.
- Full Controller → Model → Service → UoW → Repository stack (`IMedicalRecordService`, `IMedicalRecordRepository`, `IMedicalRecordUnitOfWork`).
- The same service is reused by the ED summary (see 1.3).

### 1.2 New: ED Lab Request popup (EMERG)
- Nurse opens a "Lab Request" modal from the ED queue; it lists the doctor's **pending** tests for the arrival (tests with no LabOrder yet).
- `PlaceLabOrders` creates the LabOrders (accession numbers `LAB-yyyyMMdd-NNNN`, collision-safe via new `LabAccessionNumber` helper).
- Charge is posted as an `[ER-LAB]` line on the running ER invoice ("bill at final settle"); idempotent per LabOrder.
- Guard `GetLabChargeBlockReasonAsync`: blocked if invoice is already finalized or carried into an admission bill (use Prescription Pending / PAMS lab order instead).
- Tests without a priced MedicalService are greyed out.

### 1.3 ED discharge / transfer summary unified
- Single `Summary` action replaces separate Discharge/Transfer summaries; old URLs (`DischargeSummary`, `TransferSummary`) redirect to it.
- Title and content follow the recorded decision: **ED Admission Summary**, **ED Transfer Summary**, **ED Discharge Summary**.
- For Admit / OR decisions it appends what happened after: admission request, admission, doctor rounds, OT case.
- ED disposition `Index.cshtml` reworked (queue search, invoice-check modal, disposition modal, Lab Request modal).

### 1.4 PAMS: lab request from Nurse Station
- New "Pending lab request" popup on Nurse Station → Details (`AdmissionLabOrder/Pending`, `PlacePending`), includes tests left over from the ED stay.
- Charge posts when the sample is collected (reuses `AddLabTestChargeAsync`).
- New `AdmissionLabRequest` repo/UoW/service.

### 1.5 PAMS: Doctor Round — single Save
- New `SaveRound` action: note, medicine decisions, new medicines, tests and allergies in **one** post; orchestration in `DoctorRoundModel.SaveRoundAsync`.
- New `RoundOrder` repo/UoW/service: doctor orders lab/imaging tests from the same catalogue as the nurse (forged ids ignored) and records allergies.
- `DoctorRound/Index.cshtml` updated; order windows loaded via `LoadOrderWindowsAsync`.
- `AdmissionLabOrderController` extended for the new popup actions.

### 1.6 PAMS: ED → admission accept flow simplified
- `EmergencyAdmissionsController.Accept` no longer creates the admission itself (≈100 lines removed; 5 injected services dropped).
- It now redirects to the PAMS admission form (`PatientAdmissionRequest/Add`) pre-filled from the ED request.
- The hand-off (link `EmergencyAdmit`, carry ER invoice to admission) now runs on the admission-form submit via `LinkEmergencyHandoffAsync` in `PatientAdmissionRequestModel`, before the bed step and before `EnsureAdmissionInvoiceAsync` (no duplicate invoice).

### 1.7 Lab status now reflects LIS truth
- `PamsInvoiceService.GetDiagnosisTestsByAdmissionAsync` overlays the linked `LabOrder` status in memory (Requested → Ordered, Collected/Received/Processing → SampleCollected, Resulted+ → ResultReady, Rejected unchanged), because LIS never writes back to `PatientDiagnosisTest.Status`.
- The pending-lab discharge-gate count now uses this corrected status.

### 1.8 Misc
- `PatientMedicine`: removed a `[StringLength(20)]` attribute.
- `Startup.cs`: DI registrations for MedicalRecord, EmergencyLabRequest, AdmissionLabRequest, RoundOrder (repository / UoW / service).

---

## 2. Files changed

### Modified (tracked)
| Layer | File |
|---|---|
| Entities | `HMS.Entities/Areas/PCARE/PatientMedicine.cs` |
| Repository | `HMS.Repository/Areas/EMERG/Contracts/IEmergencyWorkflowUnitOfWork.cs` |
| Repository | `HMS.Repository/Areas/EMERG/EmergencyWorkflowUnitOfWorks.cs` |
| Services | `HMS.Services/Areas/PAMS/PamsInvoiceService.cs` |
| Web | `HMS.Web/Startup.cs` |
| Web EMERG | `Areas/EMERG/Controllers/EdDispositionController.cs` |
| Web EMERG | `Areas/EMERG/Models/EmergencyDischargeSummaryModel.cs` |
| Web EMERG | `Areas/EMERG/Models/EmergencyInvoiceModel.cs` |
| Web EMERG | `Areas/EMERG/Views/EdDisposition/DischargeSummary.cshtml` |
| Web EMERG | `Areas/EMERG/Views/EdDisposition/Index.cshtml` |
| Web PAMS | `Areas/PAMS/Controllers/AdmissionLabOrderController.cs` |
| Web PAMS | `Areas/PAMS/Controllers/DoctorRoundController.cs` |
| Web PAMS | `Areas/PAMS/Controllers/EmergencyAdmissionsController.cs` |
| Web PAMS | `Areas/PAMS/Models/PamsWorkflowModels.cs` |
| Web PAMS | `Areas/PAMS/Models/PatientAdmissionRequestModel.cs` |
| Web PAMS | `Areas/PAMS/Views/DoctorRound/Index.cshtml` |
| Web PAMS | `Areas/PAMS/Views/EmergencyAdmissions/Index.cshtml` |
| Web PAMS | `Areas/PAMS/Views/NurseStation/Details.cshtml` |

### New — ACARE Medical Record (staged)
- `HMS.Repository/Areas/ACARE/Contracts/IMedicalRecordRepository.cs`
- `HMS.Repository/Areas/ACARE/Contracts/IMedicalRecordUnitOfWork.cs`
- `HMS.Repository/Areas/ACARE/MedicalRecordRepository.cs`
- `HMS.Repository/Areas/ACARE/MedicalRecordUnitOfWork.cs`
- `HMS.Services/Areas/ACARE/Contracts/IMedicalRecordService.cs`
- `HMS.Services/Areas/ACARE/MedicalRecordService.cs`
- `HMS.Web/Areas/ACARE/Controllers/MedicalRecordController.cs`
- `HMS.Web/Areas/ACARE/Models/MedicalRecordModel.cs`
- `HMS.Web/Areas/ACARE/Views/MedicalRecord/Index.cshtml`

### New — EMERG lab request
- `HMS.Entities/Areas/EMERG/NotMapped/EmergencyPendingTest.cs` (untracked)
- `HMS.Repository/Areas/EMERG/Contracts/IEmergencyLabRequestRepository.cs` (staged)
- `HMS.Repository/Areas/EMERG/EmergencyLabRequestRepository.cs`
- `HMS.Services/Areas/EMERG/Contracts/IEmergencyLabRequestService.cs`
- `HMS.Services/Areas/EMERG/EmergencyLabRequestService.cs`
- `HMS.Web/Areas/EMERG/Models/EdLabRequestModel.cs`
- `HMS.Web/Areas/EMERG/Views/EdDisposition/_LabRequest.cshtml`

### New — PAMS lab request + round orders
- `HMS.Repository/Areas/PAMS/AdmissionLabRequestRepository.cs`
- `HMS.Repository/Areas/PAMS/AdmissionLabRequestUnitOfWork.cs`
- `HMS.Repository/Areas/PAMS/Contracts/IAdmissionLabRequestRepository.cs`
- `HMS.Repository/Areas/PAMS/Contracts/IRoundOrderRepository.cs`
- `HMS.Repository/Areas/PAMS/RoundOrderRepository.cs`
- `HMS.Repository/Areas/PAMS/RoundOrderUnitOfWork.cs`
- `HMS.Services/Areas/PAMS/AdmissionLabRequestService.cs`
- `HMS.Services/Areas/PAMS/Contracts/IAdmissionLabRequestService.cs`
- `HMS.Services/Areas/PAMS/Contracts/IRoundOrderService.cs`
- `HMS.Services/Areas/PAMS/RoundOrderService.cs`
- `HMS.Web/Areas/PAMS/Models/AdmissionLabRequestModel.cs`
- `HMS.Web/Areas/PAMS/Views/AdmissionLabOrder/_PendingLabRequest.cshtml`

### Shared helper
- `HMS.Repository/Core/LabAccessionNumber.cs` (untracked)

---

## 3. Notes
- No new entity columns/tables: **no migration needed** (only a `[StringLength]` attribute was removed from `PatientMedicine` — check whether that changes the model snapshot).
- Razor views compile at runtime; green build does not prove `.cshtml` validity — smoke-test ED Index, DischargeSummary, DoctorRound, NurseStation Details, MedicalRecord.
