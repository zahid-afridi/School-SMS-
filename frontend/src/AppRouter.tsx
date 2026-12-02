import { Suspense, lazy } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import DashboardShell from "@/app/components/DashboardShell";
import PageLoader from "@/app/components/PageLoader";

const LoginPage = lazy(() => import("@/app/login/page"));
const RegisterPage = lazy(() => import("@/app/register/page"));

const DashboardPage = lazy(() => import("@/app/dashboard/page"));
const AttendanceStudentsPage = lazy(() => import("@/app/dashboard/attendance/students/page"));
const AttendanceMarkPage = lazy(() => import("@/app/dashboard/attendance/students/mark/page"));
const AttendanceRecordsPage = lazy(() => import("@/app/dashboard/attendance/records/page"));
const AttendanceReportsPage = lazy(() => import("@/app/dashboard/attendance/reports/page"));

const ClassesPage = lazy(() => import("@/app/dashboard/classes/page"));
const AddClassPage = lazy(() => import("@/app/dashboard/classes/add-class/page"));
const AllClassesPage = lazy(() => import("@/app/dashboard/classes/all-classes/page"));
const ClassSectionsPage = lazy(() => import("@/app/dashboard/classes/sections/page"));

const EmployeesPage = lazy(() => import("@/app/dashboard/employees/page"));
const AddTeacherPage = lazy(() => import("@/app/dashboard/employees/add-teacher/page"));
const AllEmployeesPage = lazy(() => import("@/app/dashboard/employees/all/page"));
const TeachersPage = lazy(() => import("@/app/dashboard/employees/teachers/page"));

const ExamsPage = lazy(() => import("@/app/dashboard/exams/page"));
const ExamAwardListPage = lazy(() => import("@/app/dashboard/exams/award-list/page"));
const ExamCreatePage = lazy(() => import("@/app/dashboard/exams/create/page"));
const ExamDateSheetPage = lazy(() => import("@/app/dashboard/exams/date-sheet/page"));
const ExamDocumentStudioPage = lazy(() => import("@/app/dashboard/exams/document-studio/page"));
const ExamMarksPage = lazy(() => import("@/app/dashboard/exams/marks/page"));
const ExamResultCardPage = lazy(() => import("@/app/dashboard/exams/result-card/page"));
const ExamResultSheetPage = lazy(() => import("@/app/dashboard/exams/result-sheet/page"));
const ExamSchedulePage = lazy(() => import("@/app/dashboard/exams/schedule/page"));

const FeesPage = lazy(() => import("@/app/dashboard/fees/page"));
const FeesCollectPage = lazy(() => import("@/app/dashboard/fees/collect/page"));
const FeesDefaultersPage = lazy(() => import("@/app/dashboard/fees/defaulters/page"));
const FeesDuesPage = lazy(() => import("@/app/dashboard/fees/dues/page"));
const FeesGeneratePage = lazy(() => import("@/app/dashboard/fees/generate/page"));
const FeesLedgerPage = lazy(() => import("@/app/dashboard/fees/ledger/page"));
const FeesLedgerStudentPage = lazy(() => import("@/app/dashboard/fees/ledger/[studentId]/page"));
const FeesReportsPage = lazy(() => import("@/app/dashboard/fees/reports/page"));

const MessagesPage = lazy(() => import("@/app/dashboard/messages/page"));
const MessagesComposePage = lazy(() => import("@/app/dashboard/messages/compose/page"));
const MessagesConnectionPage = lazy(() => import("@/app/dashboard/messages/connection/page"));
const MessagesHistoryPage = lazy(() => import("@/app/dashboard/messages/history/page"));

const ReportsPage = lazy(() => import("@/app/dashboard/reports/page"));
const ReportsAccountsPage = lazy(() => import("@/app/dashboard/reports/accounts/page"));
const ReportsCustomisedPage = lazy(() => import("@/app/dashboard/reports/customised/page"));
const ReportsFeeCollectionPage = lazy(() => import("@/app/dashboard/reports/fee-collection/page"));
const ReportsParentsInfoPage = lazy(() => import("@/app/dashboard/reports/parents-info/page"));
const ReportsStaffMonthlyAttendancePage = lazy(
  () => import("@/app/dashboard/reports/staff-monthly-attendance/page")
);
const ReportsStudentProgressPage = lazy(() => import("@/app/dashboard/reports/student-progress/page"));
const ReportsStudentsInfoPage = lazy(() => import("@/app/dashboard/reports/students-info/page"));
const ReportsStudentsMonthlyAttendancePage = lazy(
  () => import("@/app/dashboard/reports/students-monthly-attendance/page")
);
const ReportsStudentsReportCardPage = lazy(
  () => import("@/app/dashboard/reports/students-report-card/page")
);

const SettingsPage = lazy(() => import("@/app/dashboard/settings/page"));
const SettingsAccountPage = lazy(() => import("@/app/dashboard/settings/account/page"));
const SettingsDocumentDesignPage = lazy(() => import("@/app/dashboard/settings/document-design/page"));
const SettingsFeesStructurePage = lazy(() => import("@/app/dashboard/settings/fees-structure/page"));
const SettingsInstituteProfilePage = lazy(
  () => import("@/app/dashboard/settings/institute-profile/page")
);
const SettingsMessageTemplatesPage = lazy(
  () => import("@/app/dashboard/settings/message-templates/page")
);

const StudentsPage = lazy(() => import("@/app/dashboard/students/page"));
const AddStudentPage = lazy(() => import("@/app/dashboard/students/Add-students/page"));
const StudentAdmissionLetterPage = lazy(() => import("@/app/dashboard/students/admission-letter/page"));
const StudentIdCardPage = lazy(() => import("@/app/dashboard/students/id-card/page"));
const StudentManagePromotionPage = lazy(() => import("@/app/dashboard/students/manage-promotion/page"));
const StudentParentsPage = lazy(() => import("@/app/dashboard/students/parents/page"));
const StudentPromotePage = lazy(() => import("@/app/dashboard/students/promote/page"));
const StudentDetailPage = lazy(() => import("@/app/dashboard/students/[id]/page"));

function hasToken(): boolean {
  if (typeof window === "undefined") return false;
  if (localStorage.getItem("token")) return true;
  return document.cookie.split(";").some((c) => c.trim().startsWith("token=") && c.trim().length > 6);
}

function RootRedirect() {
  return <Navigate to={hasToken() ? "/dashboard" : "/login"} replace />;
}

function PublicOnlyRoute() {
  if (hasToken()) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function ProtectedDashboardLayout() {
  if (!hasToken()) return <Navigate to="/login" replace />;
  return (
    <DashboardShell>
      <Suspense fallback={<PageLoader compact label="Loading…" />}>
        <Outlet />
      </Suspense>
    </DashboardShell>
  );
}

export default function AppRouter() {
  return (
    <Suspense fallback={<PageLoader label="Loading School SMS…" />}>
      <Routes>
        <Route path="/" element={<RootRedirect />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route path="/dashboard" element={<ProtectedDashboardLayout />}>
          <Route index element={<DashboardPage />} />

          {/* Attendance */}
          <Route path="attendance" element={<Navigate to="/dashboard/attendance/students" replace />} />
          <Route path="attendance/students" element={<AttendanceStudentsPage />} />
          <Route path="attendance/students/mark" element={<AttendanceMarkPage />} />
          <Route path="attendance/records" element={<AttendanceRecordsPage />} />
          <Route path="attendance/reports" element={<AttendanceReportsPage />} />

          {/* Classes */}
          <Route path="classes" element={<ClassesPage />} />
          <Route path="classes/add-class" element={<AddClassPage />} />
          <Route path="classes/all-classes" element={<AllClassesPage />} />
          <Route path="classes/sections" element={<ClassSectionsPage />} />

          {/* Employees */}
          <Route path="employees" element={<EmployeesPage />} />
          <Route path="employees/add-teacher" element={<AddTeacherPage />} />
          <Route path="employees/all" element={<AllEmployeesPage />} />
          <Route path="employees/teachers" element={<TeachersPage />} />
          <Route path="teachers" element={<Navigate to="/dashboard/employees" replace />} />
          <Route path="teachers/All-Teachers" element={<Navigate to="/dashboard/employees/teachers" replace />} />

          {/* Exams */}
          <Route path="exams" element={<ExamsPage />} />
          <Route path="exams/award-list" element={<ExamAwardListPage />} />
          <Route path="exams/create" element={<ExamCreatePage />} />
          <Route path="exams/date-sheet" element={<ExamDateSheetPage />} />
          <Route path="exams/document-studio" element={<ExamDocumentStudioPage />} />
          <Route path="exams/marks" element={<ExamMarksPage />} />
          <Route path="exams/result-card" element={<ExamResultCardPage />} />
          <Route path="exams/result-sheet" element={<ExamResultSheetPage />} />
          <Route path="exams/results" element={<Navigate to="/dashboard/exams/result-card" replace />} />
          <Route path="exams/schedule" element={<ExamSchedulePage />} />

          {/* Fees */}
          <Route path="fees" element={<FeesPage />} />
          <Route path="fees/collect" element={<FeesCollectPage />} />
          <Route path="fees/defaulters" element={<FeesDefaultersPage />} />
          <Route path="fees/dues" element={<FeesDuesPage />} />
          <Route path="fees/generate" element={<FeesGeneratePage />} />
          <Route path="fees/ledger" element={<FeesLedgerPage />} />
          <Route path="fees/ledger/:studentId" element={<FeesLedgerStudentPage />} />
          <Route path="fees/reports" element={<FeesReportsPage />} />
          <Route path="fees/types" element={<Navigate to="/dashboard/settings/fees-structure" replace />} />

          {/* Messages */}
          <Route path="messages" element={<MessagesPage />} />
          <Route path="messages/compose" element={<MessagesComposePage />} />
          <Route path="messages/connection" element={<MessagesConnectionPage />} />
          <Route path="messages/history" element={<MessagesHistoryPage />} />
          <Route path="messages/announcement" element={<Navigate to="/dashboard/messages/compose?type=ANNOUNCEMENT" replace />} />
          <Route path="messages/attendance" element={<Navigate to="/dashboard/messages/compose?type=ATTENDANCE" replace />} />
          <Route path="messages/fees" element={<Navigate to="/dashboard/messages/compose?type=FEES" replace />} />
          <Route path="messages/results" element={<Navigate to="/dashboard/messages/compose?type=RESULT" replace />} />
          <Route path="messages/send" element={<Navigate to="/dashboard/messages/compose?type=CUSTOM" replace />} />

          {/* Reports */}
          <Route path="reports" element={<ReportsPage />} />
          <Route path="reports/accounts" element={<ReportsAccountsPage />} />
          <Route path="reports/attendance" element={<Navigate to="/dashboard/reports/students-monthly-attendance" replace />} />
          <Route path="reports/customised" element={<ReportsCustomisedPage />} />
          <Route path="reports/exams" element={<Navigate to="/dashboard/reports/students-report-card" replace />} />
          <Route path="reports/fee-collection" element={<ReportsFeeCollectionPage />} />
          <Route path="reports/fees" element={<Navigate to="/dashboard/reports/fee-collection" replace />} />
          <Route path="reports/parents-info" element={<ReportsParentsInfoPage />} />
          <Route path="reports/staff-monthly-attendance" element={<ReportsStaffMonthlyAttendancePage />} />
          <Route path="reports/student-progress" element={<ReportsStudentProgressPage />} />
          <Route path="reports/students-info" element={<ReportsStudentsInfoPage />} />
          <Route path="reports/students-monthly-attendance" element={<ReportsStudentsMonthlyAttendancePage />} />
          <Route path="reports/students-report-card" element={<ReportsStudentsReportCardPage />} />

          {/* Settings */}
          <Route path="settings" element={<SettingsPage />} />
          <Route path="settings/account" element={<SettingsAccountPage />} />
          <Route path="settings/document-design" element={<SettingsDocumentDesignPage />} />
          <Route path="settings/fees-structure" element={<SettingsFeesStructurePage />} />
          <Route path="settings/institute-profile" element={<SettingsInstituteProfilePage />} />
          <Route path="settings/message-templates" element={<SettingsMessageTemplatesPage />} />

          {/* Students */}
          <Route path="students" element={<StudentsPage />} />
          <Route path="students/Add-students" element={<AddStudentPage />} />
          <Route path="students/admission-letter" element={<StudentAdmissionLetterPage />} />
          <Route path="students/id-card" element={<StudentIdCardPage />} />
          <Route path="students/manage-promotion" element={<StudentManagePromotionPage />} />
          <Route path="students/parents" element={<StudentParentsPage />} />
          <Route path="students/promote" element={<StudentPromotePage />} />
          <Route path="students/:id" element={<StudentDetailPage />} />
        </Route>

        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </Suspense>
  );
}
