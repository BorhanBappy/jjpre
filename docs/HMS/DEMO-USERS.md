# HMS Demo Users

Every account uses the same password. Sign in with the username.

| Role | Username | Password |
|---|---|---|
| SuperAdmin | `admin` | `HMSapp@12345` |
| Admin | `demoadmin` | `HMSapp@12345` |
| ITAdmin | `itadmin` | `HMSapp@12345` |
| User | `demouser` | `HMSapp@12345` |
| SecurityOfficer | `security` | `HMSapp@12345` |
| ComplianceOfficer | `compliance` | `HMSapp@12345` |
| Doctor | `doctor` | `HMSapp@12345` |
| DoctorAdmin | `doctoradmin` | `HMSapp@12345` |
| Nurse | `nurse` | `HMSapp@12345` |
| NurseAdmin | `nurseadmin` | `HMSapp@12345` |
| WardNurse | `wardnurse` | `HMSapp@12345` |
| EmergencyStaff | `emergency` | `HMSapp@12345` |
| Cardiologist | `cardiologist` | `HMSapp@12345` |
| Nephrologist | `nephrologist` | `HMSapp@12345` |
| LabTechnician | `labtech` | `HMSapp@12345` |
| RadiologyTechnician | `radtech` | `HMSapp@12345` |
| Radiologist | `rad001` | `HMSapp@12345` |
| BloodBankTechnician | `bloodbank` | `HMSapp@12345` |
| CathLabTechnician | `cathlabtech` | `HMSapp@12345` |
| DialysisTechnician | `dialysistech` | `HMSapp@12345` |
| CssdTechnician | `cssd` | `HMSapp@12345` |
| Pharmacist | `pharmacist` | `HMSapp@12345` |
| Receptionist | `receptionist` | `HMSapp@12345` |
| Register | `demoregister` | `HMSapp@12345` |
| Counsellor | `counsellor` | `HMSapp@12345` |
| QueueOperator | `queue` | `HMSapp@12345` |
| Patient | `patient` | `HMSapp@12345` |
| Accountant | `accountant` | `HMSapp@12345` |
| PaymentManager | `paymentmgr` | `HMSapp@12345` |
| HRManager | `hrmanager` | `HMSapp@12345` |
| InventoryManager | `invmanager` | `HMSapp@12345` |
| HousekeepingSupervisor | `housekeeping` | `HMSapp@12345` |
| ProjectManager | `projectmgr` | `HMSapp@12345` |
| PMODirector | `pmodirector` | `HMSapp@12345` |
| DataAnalyst | `analyst` | `HMSapp@12345` |
| BIDeveloper | `bidev` | `HMSapp@12345` |
| ContentEditor | `editor` | `HMSapp@12345` |
| ContentPublisher | `publisher` | `HMSapp@12345` |
| NotificationManager | `notifmgr` | `HMSapp@12345` |
| ChatbotManager | `chatbotmgr` | `HMSapp@12345` |

## Notes

- `doctoradmin` also has the Doctor role, and `nurseadmin` also has the Nurse role.
- `demoregister` is created only if the Register role exists in the database.
- If the Cashier or CafeManager role exists and has no user, the app creates `democashier` or `democafemanager` with the same password.
- The app creates these accounts when it starts. If sign-in fails, restart the app with the latest code. Until then, demo accounts may still have the old password, `HMSdemo@12345`.
- If someone has changed an account's password, the changed password applies.
- These are demo accounts with a shared password. Do not use them on a live server.
