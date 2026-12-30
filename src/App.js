import { Route, Routes, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useRef, useCallback } from 'react'; 
import './index.css';

// Import your components
import Login from "../src/Pages/Login.js";
import ForgotPassword from "./Pages/ForgotPassword.js";
import ResetPassword from "./Pages/ResetPassword.js";
import CompanySidebar from "./Components/CompanySidebar.js";
import DepartmentList from "./Components/department";
import SubDepartmentList from "./Components/subdepartment.js";
import AdminLayout from "./Layout/AdminLayout.jsx";
import AboutUsFormPage from "./Pages/AboutUsFormPage.js";
import AbsentToday from "./Pages/AbsentToday.js";
import AcceptedAppointmentsList from "./Pages/AcceptedAppointmentsList.js";
import AddEmployeePage from "./Pages/AddEmployeePage.js";
import ClientRequests from "./Pages/ClientRequests.jsx";
import Register from "./Pages/Register.jsx";

import AllFunFactsTable from "./Pages/AllFunFactsTable.js";
import AllPayments from "./Pages/AllPayments.js";
import AllQuizzesTable from "./Pages/AllQuizzesTable.js";
import AppointmentBookingForm from "./Pages/AppointmentBookingForm.js";
import AttendanceCapture from "./Pages/AttendanceCapture.jsx";
import AttendanceForm from "./Pages/AttendanceForm.js";
import AttendanceList from "./Pages/AttendanceList.js";
import DiagnosticList from "./Pages/Awardlist.js";
import BackupReset from "./Pages/BackupReset.js";
import BookingList from "./Pages/BookingList.js";
import BulkFunFactUploader from "./Pages/BulkFunFactUploader.js";
import BulkQuizUploader from "./Pages/BulkQuizUploader.js";
import CancelledBookingList from "./Pages/CancelledBookingList .js";
import CandidateSelection from "./Pages/CandidateSelection.js";
import CandidateShortlist from "./Pages/CandidateShortlist.js";
import CategoryForm from "./Pages/CategoryForm.js";
import CategoryList from "./Pages/CategoryList.js";
import ClientsTable from "./Pages/ClientsTable.js";
import CompanyDetailsForm from "./Pages/CompanyDetailsForm.js";
import CompanyList from "./Pages/CompanyList.js";
import CompletedBookingList from "./Pages/CompletedBookingList .js";
import ContactUsPage from "./Pages/ContactUsPage.js";
import CouponHistoryTable from "./Pages/CouponHistoryTable.js";
import CouponsPage from "./Pages/CouponPage.js";
import CreateBusinessCard from "./Pages/CreateBusinessCard.js";
import CreateCategory from "./Pages/CreateCategory.js";
import CreateCoupon from "./Pages/CreateCoupon.js";
import CreateLogo from "./Pages/CreateLogo.js";
import CreatePlan from "./Pages/CreatePlan.js";
import CreatePoster from "./Pages/CreatePoster.js";
import CreateProductForm from "./Pages/CreateProduct.js";
import CreateVendor from "./Pages/CreateVendor.js";
import Dashboard from "./Pages/Dashboard.jsx";
import DiagnosticBookingForm from "./Pages/DiagnosticBookingForm.js";
import DiagnosticDetail from "./Pages/DiagnosticDetail.js";
import DiagnosticsAcceptedBooking from "./Pages/DiagnosticsAcceptedBooking.js";
import DiagnosticsBookingList from "./Pages/DiagnosticsBookingList.js";
import DiagnosticsPendingBooking from "./Pages/DiagnosticsPendingBooking.js";
import DiagnosticsRejectedBooking from "./Pages/DiagnosticsRejectedBooking.js";
import DoctorAppointmentList from "./Pages/DoctorAppointmentList.js";
import DoctorAppointmentListPending from "./Pages/DoctorAppointmentListPending.js";
import DoctorDetailsForm from "./Pages/DoctorDetailsForm.js";
import DoctorList from "./Pages/DoctorList.js";
import DocumentTable from "./Pages/DocumentTable.js";
import EmployeeDashboard from "./Pages/EmployeeDashboard.jsx";
import EmployeeLeaves from "./Pages/EmployeeLeaves.js";
import EmployeeNotifications from "./Pages/EmployeeNotifications.js";
import EmployeeList from "./Pages/EmployeeList.js";
import GetAboutUsPage from "./Pages/GetAboutUsPage.js";
import GetContactUsPage from "./Pages/GetContactUsPage.js";
import Holiday from "./Pages/Holiday.js";
import InterviewList from "./Pages/InterviewList.js";
import LanguageSetup from "./Pages/LanguageSetup.js";
import LateToday from "./Pages/LateToday.js";
import { default as DiagnostiCreate, default as LeaveApplication } from "./Pages/LeaveApplication.js";
import LeaveApproval from "./Pages/LeaveApproval";
import Leaves from "./Pages/Leaves.js";
import LeavesList from "./Pages/LeavesList.js";
import LogoList from "./Pages/LogoList.js";
import ManageProjects from "./Pages/ManageProject.js";
import MessagesTable from "./Pages/Message.js";
import MissingAttendance from "./Pages/MissingAttendance.js";
import MonthlyAttendance from "./Pages/MonthlyAttendance.js";
import MyAttendance from "./Pages/MyAttendance.js";
import NoticeList from "./Pages/Noticelist.js";
import OrdersList from "./Pages/OrdersList.js";
import PendingAttendance from "./Pages/PendingAttendance.js";
import PendingBookingList from "./Pages/PendingBookingList.js";
import PlanList from "./Pages/PlanList.js";
import PosterList from "./Pages/PosterList.js";
import PrivacyPolicyForm from "./Pages/PrivacyPolicyForm.js";
import PrivacyPolicyPage from "./Pages/PrivacyPolicyPage.js";
import ProductList from "./Pages/ProductList.js";
import ProjectsTable from "./Pages/ProjectsTable.js";
import ProjectTasksTable from "./Pages/ProjectTasksTable.js";
import ReceivedPayments from "./Pages/ReceivedPayments.js";
import RedeemedCouponsList from "./Pages/RedeemedCouponsList.js";
import RejectedAppointmentsList from "./Pages/RejectedAppointmentsList.js";
import SentMessagesTable from "./Pages/Sent.js";
// import Settings from "./Pages/Setting";
import SetupRulesTable from "./Pages/Setup.js";
import StaffDetailsForm from "./Pages/StaffDetailsForm.js";
import StaffHistory from "./Pages/StaffHistory.js";
import StaffList from "./Pages/StaffList.js";
import TodayAttendance from "./Pages/TodayAttendance.js";
import UploadDocuments from "./Pages/UploadDocuments.js";
import AllUserCoupons from "./Pages/userCoupons.js";
import UserList from "./Pages/UserList.js";
import UserDetail from "./Pages/UserProfile.js";
import UsersPlansList from "./Pages/UsersPlansList.js";
import VendorDocumentList from "./Pages/VendorDocumentList.js";
import VendorInvoiceList from "./Pages/VendorInvoiceList.js";
import VendorList from "./Pages/VendorList.js";
import VendorDetail from "./Pages/VendorProfile.js";
import WeeklyHoliday from "./Pages/WeeklyHoliday.js";
import EmployeeDetailsModal from "./Components/EmployeeDetailsModel.js";
import TimelyNavbar from "./Components/TimelyNavbar.js";
import CandidateLayout from "./Layout/CandidateLayout.jsx";
import EmployeeLayout from "./Layout/EmployeeLayout.jsx";
import AboutPage from "./Pages/AboutPage.js";
import AdminEmployeeLocations from "./Pages/AdminEmployeeLocations.js";
import AdminNotifications from "./Pages/AdminNotifications.js";
import AssignLocation from "./Pages/AssignLocation.js";
import AttendanceSummary from "./Pages/AttendanceSummary.js";
import ContactPage from "./Pages/ContactPage.js";
import DepartmentDashboard from "./Pages/DepartmentDashboard.js";
import EmployeeLocation from "./Pages/EmployeeLocation.js";
import EmployeeSalary from "./Pages/EmployeeSalary.js";
import HomePage from "./Pages/HomePage.js";
import LeavesReport from "./Pages/LeavesReport.js";
import AddLocationPage from "./Pages/Location.js";
import LocationListPage from "./Pages/LocationListPage.js";
import MyPermission from "./Pages/MyPermission.js";
import MyShift from "./Pages/MyShift.js";
import PayRoll from "./Pages/PayRoll.js";
import { Permissions } from "./Pages/Permissions.js";
import RoleDashboard from "./Pages/RoleDashboard.js";
import ServicesPage from "./Pages/ServicesPage.js";
import ShiftList from "./Pages/ShiftList.js";
import ShiftManagement from "./Pages/ShiftManagement.js";
import SuperAdminMedicalMonitor from "./Pages/SuperAdminMedicalMonitor.js";
import TimelyFooter from "./Pages/TimelyFooter.js";
import UserAccessManagement from "./Pages/UserAccessManagement.js";
import UserActivity from "./Pages/UserActivity.js";
import WhoWeServePage from "./Pages/WhoWeServePage.js";

import CandidateDashboard from "./Pages/CandidateDashboard.jsx";
import JobApplicants from "./Pages/JobApplicants.jsx";
import JobDetails from "./Pages/JobDetails.jsx";
import JobPost from "./Pages/JobPost.jsx";
import PersonalDocuments from "./Pages/PersonalDocuments.jsx";
import Score from "./Pages/Score.jsx";
import SendOffer from "./Pages/SendOffer.jsx";

import AssessmentManager from "./Pages/AssessmentManager.jsx";
import CandidateLogin from "./Pages/CandidateLogin.jsx";
import CandidateRegister from "./Pages/CandidateRegister.jsx";

import Medical from "./Pages/Medical.jsx";
import AllJobs from "./Pages/AllJobs.jsx";
import AppliedJobs from "./Pages/AppliedJobs.jsx";
import CandidateDocuments from "./Pages/CandidateDocuments.jsx";
import CandidatePersonalDocuments from "./Pages/CandidatePersonalDocuments.jsx";
import EmployeeJourney from "./Pages/EmployeeJourney.jsx";
import EmployeeLetters from "./Pages/EmployeeLetters.jsx";
import EmployeePersonalDocuments from "./Pages/EmployeePersonalDocuments.jsx";
import EmployeeResignation from "./Pages/EmployeeResignation.jsx";
import Interview from "./Pages/Interview.jsx";
import Letters from "./Pages/Letters.jsx";
import MyJobs from "./Pages/MyJobs.jsx";
import RecruitmentDashboard from "./Pages/RecruitmentDashboard.jsx";
import AllExpensives from "./Pages/AllExpensives.jsx";
import ExpenseManagement from "./Pages/ExpenseManagement.jsx";

import Documents from "./Pages/Documents.jsx";
import AllMedicalCertificate from "./Pages/AllMedicalCertificate.jsx";
import ApplyingJob from "./Pages/ApplyingJob.jsx";
import ApprovedLeaves from "./Pages/ApprovedLeaves.jsx";
import MedicalCertificate from "./Pages/MedicalCertificate.jsx";
import MyMedicalCertificate from "./Pages/MyMedicalCertificate.jsx";
import Occasions from "./Pages/Occasions.jsx";
import PendingLeaves from "./Pages/PendingLeaves.jsx";
import Regularization from "./Pages/Regularization.jsx";
import RejectedLeaves from "./Pages/RejectedLeaves.jsx";
import TakeAssessment from "./Pages/TakeAssessment.jsx";
import HolidayList from "./Pages/Holiday.js";
import HolidaysCalendar from "./Pages/HolidaysCalendar.jsx";
import ProductSelectionPage from "./Pages/ProductSelectionPage.jsx";
import BankReports from "./Pages/BankReports.js";
import ApprovedResignations from "./Pages/ApprovedResignations.jsx";
import RejectedResignations from "./Pages/RejectedResignations.jsx";
import PendingResignations from "./Pages/PendingResignations.jsx";
import Events from "./Pages/Events.jsx";
import EmployeeProfileCombined from "./Pages/EmployeeProfileCombined.jsx";
import OverTime from "./Pages/OverTime.jsx";
import CompOffSettings from "./Pages/CompOffSettings.js";
import IssueManagement from "./Pages/IssueManagement.js";
import AdminIssueManagement from "./Pages/AdminIssueManagement.js";
import ClaimedOTManagement from "./Pages/ClaimedOTManagement.js";
import AdminCompOffRequests from "./Pages/AdminCompOffRequests.js";
import MyProducts from "./Pages/MyProducts.js";
import CompanyIPManagement from "./Pages/CompanyIPManagement.js";
import QRScanner from "./Pages/QRScanner.js";
import EmployeeLocations from "./Pages/EmployeeLocations.js";

import EmployeeVisitsData from "./Pages/EmployeeVisitsData.jsx";
import RejectedVisits from "./Pages/RejectedVisits.js";

import VisitsData from "./Pages/VisitsData.js";
import TotalVisits from "./Pages/TotalVisits.js";
import PendingVisits from "./Pages/PendingVisits.js";
import Leads from "./Pages/Leads.js";
import RelievingLetters from "./Pages/RelievingLetters.jsx";
import LettersSection from "./Pages/LettersSection.jsx";
import PartnersPage from "./Pages/PartnersPage.js";
import MembershipPage from "./Pages/MembershipPage.js";
import Plans from "./Pages/Plans.js";
import Products from './Pages/Products.js';
import Recruitment from './Pages/Recruitment.js';
import Appointment from './Pages/Appointment.js';
import AppointmentSlots from "./Pages/AppointmentSlots.js";
import Bookings from './Pages/Bookings.js';
import OpManagement from './Pages/OpManagement.js';
import OpDashboard from './Pages/OpDashboard.js';
import Services from "./Pages/Services.js";
import DoctorManagement from "./Pages/DoctorManagement.js";
import LetterHeadDesigner from "./Pages/LetterHeadDesigner.js";
import PayrollDashboard from "./Pages/PayrollDashboard.js";
import EmployeeEvents from "./Pages/EmployeeEvents.js";
import EmployeeReferral from "./Pages/EmployeeReferral.js";
import ReferredOP from "./Pages/ReferredOP.js";
import CustomerReferralManagement from "./Pages/CustomerReferralManagement.js";
import DoctorReferralManagement from "./Pages/DoctorReferralManagement.js";
import DoctorReferralOP from "./Pages/DoctorReferralOP.js";
import CustomerReferralOP from "./Pages/CustomerReferralOP.js";
import InactivePatients from "./Pages/InactivePatients.js";
import PatientLogin from "./Pages/PatientLogin.jsx";
import PatientDashboard from "./Pages/PatientDashboard.js";
import WeekOff from "./Pages/WeekOff.js";
import Rosters from "./Pages/Rosters.js";
import DigitalLeads from "./Pages/DigitalLeads.js";
import TimelyPlanBookings from './Pages/TimelyPlanBookings.js';
import TimelyClients from "./Pages/TimelyClients.js";
import TimelyPlans from "./Pages/TimelyPlans.js";
import PrivacyPolicy from "./Pages/PrivacyPolicy.js";
import RevenueAnalytics from "./Pages/RevenueAnalytics";
import Sheets from "./Pages/Sheets.js";
import RetailPharmacyAnalytics from "./Pages/RetailPharmacyAnalytics.js";
import TimelyOnePrivacyPolicy from "./Pages/TimelyOnePrivacyPolicy.js";

import OtherExpenseAdmin from "./Pages/OtherExpenseAdmin.js";
import OtherExpenseEmployee from "./Pages/OtherExpenseEmployee.js";
import ClinicDetailsPage from "./Pages/ClinicDetailsPage.jsx";
import FinalRetailPharmacySummary from "./Pages/FinalRetailPharmacySummary.js";
import TimelyUser from "./Pages/TimelyUser.js";
import TimelyDoctors from "./Pages/TimelyDoctors.js";
import TimelySecondOpinion from "./Pages/TimelySecondOpinion.js";
import Dental from "./Pages/Dental.js";
import Physio from "./Pages/Physio.js";
import Gynaecology from "./Pages/Gynaecology.js";
import Surgery from "./Pages/Surgery.js";
import Hair from "./Pages/Hair.js";
import Skin from "./Pages/Skin.js";
import Ayurveda from "./Pages/Ayurveda.js";
import Homeopathy from "./Pages/Homeopathy.js";
import ClientDetails from "./Pages/ClinetDeatils.js";
import ClientRegister from "./Pages/ClientRegister.js";
import Clients from "./Pages/Clients.js";
import Prescription from "./Components/Prescription.jsx"
import Bill from "./Components/Bill.jsx"
import Settings from "./Pages/Settings.js"
import MyPlans from "./Pages/MyPlans.js";
import TimelySuitePricing from "./Pages/TimelySuitePricing.js"
import Camp from "./Pages/Camp.js"

// 🔥 NEW: Global Session Guard Component with Activity Monitoring
const SessionGuard = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const timerRef = useRef(null);

  // Function to handle logout
  const handleLogout = useCallback(() => {
    console.warn("⚠️ Session Expired due to Inactivity! Logging out...");
    localStorage.clear();
    sessionStorage.clear();
    navigate('/login', { 
      replace: true, 
      state: { message: "Session expired due to inactivity. Please login again." } 
    });
  }, [navigate]);

  // Function to reset the timer
  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    
    // Set timer for 10 Minutes (600,000 ms)
    timerRef.current = setTimeout(handleLogout, 10 * 60 * 1000);
  }, [handleLogout]);

  useEffect(() => {
    const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
    const role = localStorage.getItem('userRole');

    // Only activate guard if user is logged in
    if (token || role) {
      console.log("🔒 Session Guard Active: Monitoring Activity (10min Timeout)");

      // Start timer initially
      resetTimer();

      // List of events that count as "Activity"
      const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'];

      // Attach listeners to the whole window
      events.forEach(event => {
        window.addEventListener(event, resetTimer);
      });

      // Cleanup: Remove listeners and clear timer when component unmounts or user logs out
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        events.forEach(event => {
          window.removeEventListener(event, resetTimer);
        });
      };
    }
  }, [location.pathname, resetTimer]); // Re-bind if route changes, but keep timer logic consistent

  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />}></Route>
      <Route path="/clinic/svv-clinic" element={<ClinicDetailsPage />} />
      <Route path="/svv-clinic" element={<ClinicDetailsPage />} />
      <Route path="/clinic/:slug" element={<ClinicDetailsPage />} />
      <Route path="/register" element={<Register />} />
      <Route path="/productlist" element={<ProductList />} />
      <Route path="/productselection" element={<ProductSelectionPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/patientlogin" element={<PatientLogin />} />
      <Route path="/patient/dashboard" element={<PatientDashboard />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/admin-login" element={<Login />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/employee-login" element={<Login />} />
      <Route path="/candidate-login" element={<CandidateLogin />} />
      <Route path="/candidate-register" element={<CandidateRegister />} />
      <Route path="/timelyone-privacypolicy" element={<TimelyOnePrivacyPolicy />} />
      <Route path ="/timely-user" element={<TimelyUser />} ></Route>
      <Route path ="/timely-doctors" element={<TimelyDoctors />}></Route>
      <Route path ="/timely-second-opinion" element={<TimelySecondOpinion />}></Route>
      <Route path ="/timely-dental" element={<Dental />}></Route>
      <Route path ="/timely-physio" element={<Physio />}></Route>
      <Route path ="/timely-gynaecology" element={<Gynaecology />}></Route>
      <Route path ="/timely-surgery" element={<Surgery />}></Route>
      <Route path ="/timely-hair" element={<Hair />}></Route>
      <Route path ="/timely-skin" element={<Skin />}></Route>
      <Route path ="/timely-ayurveda" element={<Ayurveda />}></Route>
      <Route path ="/timely-homeopathy" element={<Homeopathy />}></Route>
      <Route path ="/clinet-deatils" element={<ClientDetails/>}></Route>
      <Route path ="/pricing" element={<TimelySuitePricing />}></Route>

      {/* ===== EMPLOYEE LAYOUT ROUTES (Wrapped with SessionGuard) ===== */}
      <Route path="/employeedashboard" element={<SessionGuard><EmployeeLayout><EmployeeDashboard /></EmployeeLayout></SessionGuard>} />
      <Route path="/leave-application" element={<SessionGuard><EmployeeLayout><LeaveApplication /></EmployeeLayout></SessionGuard>} />
      <Route path="/myleaves" element={<SessionGuard><EmployeeLayout><EmployeeLeaves /></EmployeeLayout></SessionGuard>} />
      <Route path="/attendance-capture" element={<SessionGuard><EmployeeLayout><AttendanceCapture /></EmployeeLayout></SessionGuard>} />
      <Route path="/myattendance" element={<SessionGuard><EmployeeLayout><MyAttendance /></EmployeeLayout></SessionGuard>} />
      <Route path="/issue-management" element={<SessionGuard><EmployeeLayout><IssueManagement /></EmployeeLayout></SessionGuard>} />
      <Route path="/my-shift" element={<SessionGuard><EmployeeLayout><MyShift /></EmployeeLayout></SessionGuard>} />
      <Route path="/mypermissions" element={<SessionGuard><EmployeeLayout><MyPermission /></EmployeeLayout></SessionGuard>} />
      <Route path="/expense-management" element={<SessionGuard><EmployeeLayout><ExpenseManagement /></EmployeeLayout></SessionGuard>} />
      <Route  path="/other-expense"  element={<SessionGuard><EmployeeLayout><OtherExpenseEmployee /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-profile" element={<SessionGuard><EmployeeLayout><EmployeeProfileCombined /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-my-jobs" element={<SessionGuard><EmployeeLayout><MyJobs /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-personal-documents" element={<SessionGuard><EmployeeLayout><EmployeePersonalDocuments /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-letters" element={<SessionGuard><EmployeeLayout><EmployeeLetters /></EmployeeLayout></SessionGuard>} />
      <Route path="/mylocation" element={<SessionGuard><EmployeeLayout><EmployeeLocation /></EmployeeLayout></SessionGuard>} />
      <Route path="/myreferral" element={<SessionGuard><EmployeeLayout><EmployeeReferral /></EmployeeLayout></SessionGuard>} />
      <Route path="/mysalary" element={<SessionGuard><EmployeeLayout><EmployeeSalary /></EmployeeLayout></SessionGuard>} />
      <Route path="/HolidayList" element={<SessionGuard><EmployeeLayout><HolidayList /></EmployeeLayout></SessionGuard>} />

      {/* 🔥 OP MANAGEMENT - EMPLOYEE LAYOUT (WITH /employee/ PREFIX) */}
      <Route path="/employee/op-dashboard" element={<SessionGuard><EmployeeLayout><OpDashboard /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/doctor-management" element={<SessionGuard><EmployeeLayout><DoctorManagement /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/op-management" element={<SessionGuard><EmployeeLayout><OpManagement /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/appointment-slots" element={<SessionGuard><EmployeeLayout><AppointmentSlots /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/services" element={<SessionGuard><EmployeeLayout><Services /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/bookings" element={<SessionGuard><EmployeeLayout><Bookings /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/letterhead" element={<SessionGuard><EmployeeLayout><LetterHeadDesigner /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/inactive-patients" element={<SessionGuard><EmployeeLayout><InactivePatients /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/referral-management" element={<SessionGuard><EmployeeLayout><DoctorReferralManagement /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/referral-bookings" element={<SessionGuard><EmployeeLayout><DoctorReferralOP /></EmployeeLayout></SessionGuard>} />
      <Route path="/Rosters" element={<SessionGuard><EmployeeLayout><Rosters /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/retailpharmacy" element={<SessionGuard><EmployeeLayout><RetailPharmacyAnalytics /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee/final-retail-pharmacy-summary" element={<SessionGuard><EmployeeLayout><FinalRetailPharmacySummary /></EmployeeLayout></SessionGuard>} />


      {/* 🔥 OP MANAGEMENT - ADMIN LAYOUT (WITHOUT /employee/ PREFIX) */}
      <Route path="/op-dashboard" element={<SessionGuard><AdminLayout><OpDashboard /></AdminLayout></SessionGuard>} />
      <Route path="/doctor-management" element={<SessionGuard><AdminLayout><DoctorManagement /></AdminLayout></SessionGuard>} />
      <Route path="/customer-referrals" element={<SessionGuard><AdminLayout><CustomerReferralManagement /></AdminLayout></SessionGuard>} />
      <Route path="/referral-management" element={<SessionGuard><AdminLayout><DoctorReferralManagement /></AdminLayout></SessionGuard>} />
      <Route path="/referredop" element={<SessionGuard><AdminLayout><ReferredOP /></AdminLayout></SessionGuard>} />
      <Route path="/referral-bookings" element={<SessionGuard><AdminLayout><DoctorReferralOP /></AdminLayout></SessionGuard>} />
      <Route path="/customerreffredop" element={<SessionGuard><AdminLayout><CustomerReferralOP /></AdminLayout></SessionGuard>} />
      <Route path="/op-management" element={<SessionGuard><AdminLayout><OpManagement /></AdminLayout></SessionGuard>} />
      <Route path="/inactive-patients" element={<SessionGuard><AdminLayout><InactivePatients /></AdminLayout></SessionGuard>} />
      <Route path="/appointment-slots" element={<SessionGuard><AdminLayout><AppointmentSlots /></AdminLayout></SessionGuard>} />
      <Route path="/services" element={<SessionGuard><AdminLayout><Services /></AdminLayout></SessionGuard>} />
      <Route path="/bookings" element={<SessionGuard><AdminLayout><Bookings /></AdminLayout></SessionGuard>} />
      <Route path="/letterhead" element={<SessionGuard><AdminLayout><LetterHeadDesigner /></AdminLayout></SessionGuard>} />

      {/* Employee Shared Admin Features */}
      <Route path="/emp-employees" element={<SessionGuard><EmployeeLayout><EmployeeList /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-attendance-summary" element={<SessionGuard><EmployeeLayout><AttendanceSummary /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-attendance-records" element={<SessionGuard><EmployeeLayout><AttendanceList /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-today-attendance" element={<SessionGuard><EmployeeLayout><TodayAttendance /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-absent-today" element={<SessionGuard><EmployeeLayout><AbsentToday /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-leaves" element={<SessionGuard><EmployeeLayout><LeavesList /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-pending-leaves" element={<SessionGuard><EmployeeLayout><PendingLeaves /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-approved-leaves" element={<SessionGuard><EmployeeLayout><ApprovedLeaves /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-rejected-leaves" element={<SessionGuard><EmployeeLayout><RejectedLeaves /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-add-holiday" element={<SessionGuard><EmployeeLayout><HolidaysCalendar /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-payroll" element={<SessionGuard><EmployeeLayout><PayRoll /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-reports" element={<SessionGuard><EmployeeLayout><LeavesReport /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-locations" element={<SessionGuard><EmployeeLayout><LocationListPage /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-shifts" element={<SessionGuard><EmployeeLayout><ShiftManagement /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-user-activity" element={<SessionGuard><EmployeeLayout><UserActivity /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-add-employee" element={<SessionGuard><EmployeeLayout><AddEmployeePage /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-admin-dashboard" element={<SessionGuard><EmployeeLayout><Dashboard /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-user-access" element={<SessionGuard><EmployeeLayout><UserAccessManagement /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-add-location" element={<SessionGuard><EmployeeLayout><AddLocationPage /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-notifications" element={<SessionGuard><EmployeeLayout><EmployeeNotifications /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-job-posts" element={<SessionGuard><EmployeeLayout><JobPost /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-job-applicants" element={<SessionGuard><EmployeeLayout><JobApplicants /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-score-board" element={<SessionGuard><EmployeeLayout><Score /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-assessments" element={<SessionGuard><EmployeeLayout><AssessmentManager /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-documents" element={<SessionGuard><EmployeeLayout><Documents /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-permissions" element={<SessionGuard><EmployeeLayout><Permissions /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-holidays-calendar" element={<SessionGuard><EmployeeLayout><HolidaysCalendar /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-all-expensives-management" element={<SessionGuard><EmployeeLayout><AllExpensives /></EmployeeLayout></SessionGuard>} />
      <Route path="/my-medical-certificate" element={<SessionGuard><EmployeeLayout><MyMedicalCertificate /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-events" element={<SessionGuard><EmployeeLayout><Events /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-my-events" element={<SessionGuard><EmployeeLayout><EmployeeEvents /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-claimed-ot-management" element={<SessionGuard><EmployeeLayout><ClaimedOTManagement /></EmployeeLayout></SessionGuard>} />
      <Route path="/emp-issues" element={<SessionGuard><EmployeeLayout><IssueManagement /></EmployeeLayout></SessionGuard>} />
      <Route path="/employee-visits-data" element={<SessionGuard><EmployeeLayout><EmployeeVisitsData /></EmployeeLayout></SessionGuard>} />
      <Route path="/relieving-letters" element={<SessionGuard><EmployeeLayout><RelievingLetters /></EmployeeLayout></SessionGuard>} />

      {/* Candidate Portal Routes */}
      <Route element={<CandidateLayout />}>
        <Route path="/candidate-dashboard" element={<CandidateDashboard />} />
        <Route path="/medical-certificate" element={<MedicalCertificate />} />
        <Route path="/all-jobs" element={<AllJobs />} />
        <Route path="/applied-jobs" element={<AppliedJobs />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/letters" element={<Letters />} />
        <Route path="/candidate-documents" element={<CandidateDocuments />} />
        <Route path="/candidate-personal-documents" element={<CandidatePersonalDocuments />} />
        <Route path="/my-jobs" element={<MyJobs />} />
      </Route>

      {/* Public Routes */}
      <Route path="/superadmin" element={<SuperAdminMedicalMonitor />} />
      <Route path="/timelynavbar" element={<TimelyNavbar />}></Route>
      <Route path="timelyfooter" element={<TimelyFooter />}></Route>
      <Route path="/about" element={<AboutPage />}></Route>
      <Route path="/service" element={<ServicesPage />}></Route>
      <Route path="/whoweserve" element={<WhoWeServePage />}></Route>
      <Route path="/contact" element={<ContactPage />}></Route>
      <Route path="/appointment" element={<Appointment />} />
      <Route path="/partners" element={<PartnersPage />}></Route>
      <Route path="/membership" element={<MembershipPage />}></Route>
      <Route path="/plans" element={<Plans />}></Route>
      <Route path="/products" element={<Products />}></Route>
      <Route path="/recruitment" element={<Recruitment />}></Route>
      <Route path ="/client-register" element={<ClientRegister/>}></Route>
      <Route path ="/clients" element={<Clients/>}></Route>

      {/* Admin Layout Routes (Wrapped with SessionGuard) */}
      <Route
        path="/*"
        element={
          <SessionGuard>
            <AdminLayout>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/department" element={<DepartmentList />} />
                <Route path="/subdepartment" element={<SubDepartmentList />} />
                <Route path="/attendanceform" element={<AttendanceForm />} />
                <Route path="/monthlyattendance" element={<MonthlyAttendance />} />
                <Route path="/missingattendance" element={<MissingAttendance />} />
                <Route path="/weeklyholiday" element={<WeeklyHoliday />} />
                <Route path="/holiday" element={<Holiday />} />
                <Route path="/create-diagnostic" element={<DiagnostiCreate />} />
                <Route path="/leaves" element={<Leaves />} />
                <Route path="/leaveapproval" element={<LeaveApproval />} />
                <Route path="/recruitment" element={<Recruitment />} />
                <Route path="/setting" element={<Settings />} />
                <Route path="/languagesetup" element={<LanguageSetup />} />
                <Route path="/backupreset" element={<BackupReset />} />
                <Route path="/diagnosticlist" element={<DiagnosticList />} />
                <Route path="/message" element={<MessagesTable />} />
                <Route path="/noticelist" element={<NoticeList />} />
                <Route path="/sentlist" element={<SentMessagesTable />} />
                <Route path="/setuplist" element={<SetupRulesTable />} />
                <Route path="/candidate-shortlist" element={<CandidateShortlist />} />
                <Route path="/interviewlist" element={<InterviewList />} />
                <Route path="/selectedcandidates" element={<CandidateSelection />} />
                <Route path="/clients" element={<ClientsTable />} />
                <Route path="/projects" element={<ProjectsTable />} />
                <Route path="/task" element={<ProjectTasksTable />} />
                <Route path="/manage-project" element={<ManageProjects />} />
                <Route path="/company-register" element={<CompanyDetailsForm />} />
                <Route path="/companylist" element={<CompanyList />} />
                <Route path="/create-doctor" element={<DoctorDetailsForm />} />
                <Route path="/doctorlist" element={<DoctorList />} />
                <Route path="/staff-register" element={<StaffDetailsForm />} />
                <Route path="/stafflist" element={<StaffList />} />
                <Route path="/diagnosticslist" element={<DiagnosticsBookingList />} />
                <Route path="/diagnosticsacceptedlist" element={<DiagnosticsAcceptedBooking />} />
                <Route path="/diagnosticsrejectedlist" element={<DiagnosticsRejectedBooking />} />
                <Route path="/doctoracceptedlist" element={<AcceptedAppointmentsList />} />
                <Route path="/doctorrejectedlist" element={<RejectedAppointmentsList />} />
                <Route path="/appintmentlist" element={<DoctorAppointmentList />} />
                <Route path="/appintmentbooking" element={<AppointmentBookingForm />} />
                <Route path="/diagnostic-center/:id" element={<DiagnosticDetail />} />
                <Route path="/diagnosticpending" element={<DiagnosticsPendingBooking />} />
                <Route path="/doctorpendingbookings" element={<DoctorAppointmentListPending />} />
                <Route path="/categoryform" element={<CategoryForm />} />
                <Route path="/categorylist" element={<CategoryList />} />
                <Route path="/add-product" element={<CreateProductForm />} />
                <Route path="/productlist" element={<ProductList />} />
                <Route path="/allorders" element={<BookingList />} />
                <Route path="/pendingorders" element={<PendingBookingList />} />
                <Route path="/completedorders" element={<CompletedBookingList />} />
                <Route path="/cancelledorders" element={<CancelledBookingList />} />
                <Route path="/companysidebar" element={<CompanySidebar />} />
                <Route path="/staff-history/:staffId" element={<StaffHistory />} />
                <Route path="/book-diagnostic" element={<DiagnosticBookingForm />} />
                <Route path="/coupons" element={<CouponsPage />} />
                <Route path="/couponshistory" element={<CouponHistoryTable />} />
                <Route path="/create-coupon" element={<CreateCoupon />} />
                <Route path="/upload-docs" element={<UploadDocuments />} />
                <Route path="/docs" element={<DocumentTable />} />
                <Route path="/user-coupons" element={<AllUserCoupons />} />
                <Route path="/create-category" element={<CreateCategory />} />
                <Route path="/categorylist" element={<CategoryList />} />
                <Route path="/create-poster" element={<CreatePoster />} />
                <Route path="/posterlist" element={<PosterList />} />
                <Route path="/create-logo" element={<CreateLogo />} />
                <Route path="/logolist" element={<LogoList />} />
                <Route path="/create-businesscard" element={<CreateBusinessCard />} />
                <Route path="/create-plan" element={<CreatePlan />} />
                <Route path="/planlist" element={<PlanList />} />
                <Route path="/userplanlist" element={<UsersPlansList />} />
                <Route path="/orderlist" element={<OrdersList />} />
                <Route path="/create-privacy" element={<PrivacyPolicyForm />} />
                <Route path="/get-policy" element={<PrivacyPolicyPage />} />
                <Route path="/aboutus" element={<AboutUsFormPage />} />
                <Route path="/getaboutus" element={<GetAboutUsPage />} />
                <Route path="/contactus" element={<ContactUsPage />} />
                <Route path="/getcontactus" element={<GetContactUsPage />} />
                <Route path="/create-vendor" element={<CreateVendor />} />
                <Route path="/vendorlist" element={<VendorList />} />
                <Route path="/vendordocumentlist" element={<VendorDocumentList />} />
                <Route path="/redeemed-coupons" element={<RedeemedCouponsList />} />
                <Route path="/payment" element={<VendorInvoiceList />} />
                <Route path="/rcvdpayment" element={<ReceivedPayments />} />
                <Route path="/allpayments" element={<AllPayments />} />
                <Route path="/vendor/:id" element={<VendorDetail />} />
                <Route path="/users" element={<UserList />} />
                <Route path="/users/:userId" element={<UserDetail />} />
                <Route path="/add-bulk-quiz" element={<BulkQuizUploader />} />
                <Route path="/quizzes" element={<AllQuizzesTable />} />
                <Route path="/add-bulk-funfacts" element={<BulkFunFactUploader />} />
                <Route path="/allfanfacts" element={<AllFunFactsTable />} />
                <Route path="/addemployee" element={<AddEmployeePage />} />
                <Route path="/employeelist" element={<EmployeeList />} />
                <Route path="/attendancelist" element={<AttendanceList />} />
                <Route path="/leavelist" element={<LeavesList />} />
                <Route path="/permissions" element={<Permissions />} />
                <Route path="/today-attendance" element={<TodayAttendance />} />
                <Route path="/pendings-attendance" element={<PendingAttendance />} />
                <Route path="/absent-today" element={<AbsentToday />} />
                <Route path="/late-today" element={<LateToday />} />
                <Route path="/leaves-report" element={<LeavesReport />} />
                <Route path="/shift" element={<ShiftManagement />} />
                <Route path="/shiftlist" element={<ShiftList />} />
                <Route path="/assignlocation" element={<AssignLocation />} />
                <Route path="/admin-employee-locations" element={<AdminEmployeeLocations />} />
                <Route path="/addlocation" element={<AddLocationPage />} />
                <Route path="/locationlist" element={<LocationListPage />} />
                <Route path="attedancesummary" element={<AttendanceSummary />} />
                <Route path="/payroll-dashboard" element={<PayrollDashboard />} />
                <Route path="/payroll" element={<PayRoll />} />
                <Route path="/useractivity" element={<UserActivity />} />
                <Route path="/departmentdashboard" element={<DepartmentDashboard />} />
                <Route path="/roledashboard" element={<RoleDashboard />} />
                <Route path="/employeedetailsmodel" element={<EmployeeDetailsModal />} />
                <Route path="/useraccess" element={<UserAccessManagement />} />
                <Route path="/client-requests" element={<ClientRequests />} />
                <Route path="/jobpost" element={<JobPost />} />
                <Route path="/score" element={<Score />} />
                <Route path="/sendoffer" element={<SendOffer />} />
                <Route path="/job-applicants" element={<JobApplicants />} />
                <Route path="/assessment-manager" element={<AssessmentManager />} />
                <Route path="/admin-notifications" element={<AdminNotifications />} />
                <Route path="/medical" element={<Medical />} />
                <Route path="/personaldocuments" element={<PersonalDocuments />} />
                <Route path="/employee-resignation" element={<EmployeeResignation />} />
                <Route path="/recruitment-dashboard" element={<RecruitmentDashboard />} />
                <Route path="/all-jobs" element={<AllJobs />} />
                <Route path="/applied-jobs" element={<AppliedJobs />} />
                <Route path="/interview" element={<Interview />} />
                <Route path="/letters" element={<Letters />} />
                <Route path="/candidate-documents" element={<CandidateDocuments />} />
                <Route path="/candidate-personal-documents" element={<CandidatePersonalDocuments />} />
                <Route path="/employee-journey" element={<EmployeeJourney />} />
                <Route path="/all-expensives" element={<AllExpensives />} />
                <Route path="/all-other-expensives"  element={<OtherExpenseAdmin/>} />
                <Route path="/occasions" element={<Occasions />} />
                <Route path="/pending-leaves" element={<PendingLeaves />} />
                <Route path="/approved-leaves" element={<ApprovedLeaves />} />
                <Route path="/rejected-leaves" element={<RejectedLeaves />} />
                <Route path="/regularization" element={<Regularization />} />
                <Route path="/all-medical-certificates" element={<AllMedicalCertificate />} />
                <Route path="/holidays-calendar" element={<HolidaysCalendar/>}/>
                <Route path="/bank-reports" element={<BankReports />} />
                <Route path="/employee-resignation" element={<EmployeeResignation />} />
                <Route path="/approved-resignations" element={<ApprovedResignations />} />
                <Route path="/rejected-resignations" element={<RejectedResignations />} />
                <Route path="/pending-resignations" element={<PendingResignations />} />
                <Route path="/events" element={<Events />} />
                <Route path="/over-time" element={<OverTime />} />
                <Route path="/comp-off-settings" element={<CompOffSettings />} />
                <Route path="/admin-issue-management" element={<AdminIssueManagement />} />
                <Route path="/comp-off-requests" element={<AdminCompOffRequests />} />
                <Route path="/ot-claims" element={<ClaimedOTManagement />} />
                <Route path="/employeesissues" element={<AdminIssueManagement />} />
                <Route path="/my-products" element={<MyProducts />} />
                <Route path="/company-ip" element={<CompanyIPManagement />} />
                <Route path="/qrcode" element={<QRScanner />} />
                <Route path="/employee-locations" element={<EmployeeLocations />} />
                <Route path="/visits-data" element={<VisitsData />} />
                <Route path="/total-visits" element={<TotalVisits />} />
                <Route path="/pending-visits" element={<PendingVisits />} />
                <Route path="/leads" element={<Leads />} />
                <Route path="/rejected-visits" element={<RejectedVisits />} />
                <Route path="/letters-section" element={<LettersSection />} />
                <Route path="/employee-events" element={<EmployeeEvents />} />
                <Route path="/week-off" element={<WeekOff />} />
                <Route path="/digital-leads" element={<DigitalLeads />} />
                <Route path="/timely-plan-bookings" element={<TimelyPlanBookings />} />
                <Route path="/timely-clients" element={<TimelyClients />} />
                <Route path="/timely-plans" element={<TimelyPlans />} />
                <Route path="/revenue-analytics" element={<RevenueAnalytics />} />
                <Route path ="/sheets" element={<Sheets />} />
                <Route path ="/retailpharmacy" element={<RetailPharmacyAnalytics />} />
               <Route path ="/finalretailpharmacysummary" element={<FinalRetailPharmacySummary />} />
               <Route path ="/op-settings" element={<Settings/>} />
               <Route path="/my-plans" element={<MyPlans />} />
               <Route path="/camp" element={<Camp />} />
              </Routes>
            </AdminLayout>
          </SessionGuard>
        }
      />
    </Routes>
  );
}

export default App;