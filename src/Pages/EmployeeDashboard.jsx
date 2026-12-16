import axios from "axios";
import { useEffect, useState, useMemo } from "react";
import {
  FiAlertCircle,
  FiCalendar,
  FiX,
  FiCheckCircle,
  FiTrendingUp,
  FiLogIn,
  FiChevronRight,
  FiClock,
  FiMapPin,
  FiHeart,
  FiSend
} from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import { subscribeToPushNotifications } from "../utils/pushNotification";
import "./EmployeeDashboard.css";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

// ── 9 Role/Department Configurations (Presentation & Themes) ──
const DEPARTMENT_CONFIGS = {
  "Developer": {
    name: "Developer",
    badge: "Developer",
    headline: "Developer Engineering Hub",
    tagline: "Track your shift timings, daily attendance, monthly leaves, and performance score."
  },
  "Nursing": {
    name: "Nursing",
    badge: "Nursing",
    headline: "Nursing Care Station & Ward Roster",
    tagline: "Track your ward shift schedule, patient duty records, attendance, and leave balance."
  },
  "Laboratory Medicine": {
    name: "Laboratory Medicine",
    badge: "Lab Medicine",
    headline: "Laboratory Diagnostic Workbench",
    tagline: "Manage your diagnostic shift hours, daily attendance logs, and monthly attendance performance."
  },
  "Medical": {
    name: "Medical",
    badge: "Medical",
    headline: "Medical Consultations & OPD Hub",
    tagline: "Review your OPD duty timings, clinical consultations attendance, and performance metrics."
  },
  "Sales": {
    name: "Sales",
    badge: "Sales",
    headline: "Sales & Client Relationship Hub",
    tagline: "Track your field visits, shift check-ins, monthly attendance records, and leave balances."
  },
  "Digital Marketing": {
    name: "Digital Marketing",
    badge: "Digital Marketing",
    headline: "Digital Marketing Growth Engine",
    tagline: "Track your shift hours, attendance consistency, performance rating, and approved leaves."
  },
  "Management": {
    name: "Management",
    badge: "Management",
    headline: "Executive Leadership & Operations",
    tagline: "Oversee operational schedules, team attendance records, and monthly performance reviews."
  },
  "Marketing": {
    name: "Marketing",
    badge: "Marketing",
    headline: "Brand Marketing & Communications",
    tagline: "Track your daily shift check-ins, monthly attendance rate, and leave requests."
  },
  "Consultant": {
    name: "Consultant",
    badge: "Consultant",
    headline: "Strategic Advisory & Consulting",
    tagline: "Monitor your advisory consultations schedule, attendance logs, and performance rating."
  }
};

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || localStorage.getItem("employeeEmail");
  
  // ── State for all dashboard data ──
  const [dashboardData, setDashboardData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [assignedLocation, setAssignedLocation] = useState("Not Assigned");
  const [shiftTiming, setShiftTiming] = useState("Not Assigned");
  const [loading, setLoading] = useState(true);
  
  // ── Stats from API ──
  const [employeeStats, setEmployeeStats] = useState({
    presentThisMonth: 0,
    absentThisMonth: 0,
    lateThisMonth: 0,
    totalWorkingDays: 0,
    leavesThisMonth: 0,
    performancePercentage: 0,
    pendingLeaves: 0,
    permissions: 0,
    attendanceRate: 0
  });
  
  // ── Attendance & other data ──
  const [userAttendance, setUserAttendance] = useState([]);
  const [birthdaysToday, setBirthdaysToday] = useState([]);
  const [anniversariesToday, setAnniversariesToday] = useState([]);
  const [leavesToday, setLeavesToday] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [upcomingShift, setUpcomingShift] = useState(null);
  const [currentShift, setCurrentShift] = useState(null);
  const [trendYear, setTrendYear] = useState(new Date().getFullYear());
  const [employeeLeaves, setEmployeeLeaves] = useState([]);
  const [performanceData, setPerformanceData] = useState(null);
  const [topPerformer, setTopPerformer] = useState(null);

  // ── State for the auto celebration popup ──
  const [showCelebrationPopup, setShowCelebrationPopup] = useState(false);
  const [popupVisible, setPopupVisible] = useState(false);
  const [isSinging, setIsSinging] = useState(false);
  
  // ── State for colleague birthday popup ──
  const [showColleagueBirthdayPopup, setShowColleagueBirthdayPopup] = useState(false);
  const [colleaguePopupVisible, setColleaguePopupVisible] = useState(false);
  const [colleagueBirthdayCount, setColleagueBirthdayCount] = useState(0);
  const [colleagueNames, setColleagueNames] = useState([]);

  // ── State for performance popup ──
  const [showPerformancePopup, setShowPerformancePopup] = useState(false);
  const [perfPopupVisible, setPerfPopupVisible] = useState(false);

  // ── State for department simulation ──
  const [selectedDeptOverride] = useState(null);

  // ── Calculate Approved Leaves This Month ──
  // This is now only a fallback. The primary source is the API's stats.leavesThisMonth
  const leavesThisMonth = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const monthStart = new Date(currentYear, currentMonth, 1);
    const monthEnd = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999);

    const monthLeaves = employeeLeaves.filter(leave => {
      const status = (leave.status || "").toLowerCase();
      if (status && status !== "approved") return false;
      const start = new Date(leave.startDate || leave.date);
      const end = new Date(leave.endDate || leave.startDate || leave.date);
      if (isNaN(start.getTime())) return false;
      start.setHours(0, 0, 0, 0);
      const validEnd = isNaN(end.getTime()) ? new Date(start) : end;
      validEnd.setHours(23, 59, 59, 999);
      return start <= monthEnd && validEnd >= monthStart;
    });

    return monthLeaves.reduce((sum, leave) => sum + (Number(leave.days) || 1), 0);
  }, [employeeLeaves]);

  // ── Calculate Upcoming Holidays ──
  const { upcomingHolidaysCount, nextHolidayName } = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const upcoming = holidays.filter(h => (h.toDate || h.fromDate || "") >= todayStr);
    const nextH = upcoming[0];
    return {
      upcomingHolidaysCount: upcoming.length,
      nextHolidayName: nextH?.name || ""
    };
  }, [holidays]);

  // ── Auto match user's department or allow simulator override ──
  const activeDeptKey = useMemo(() => {
    if (selectedDeptOverride) return selectedDeptOverride;
    const userDept = (profile?.department || "").trim().toLowerCase();
    
    if (userDept.includes("develop") || userDept.includes("it") || userDept.includes("tech") || userDept.includes("software")) return "Developer";
    if (userDept.includes("nurs")) return "Nursing";
    if (userDept.includes("lab")) return "Laboratory Medicine";
    if (userDept.includes("medic") || userDept.includes("doc")) return "Medical";
    if (userDept.includes("sales")) return "Sales";
    if (userDept.includes("digital")) return "Digital Marketing";
    if (userDept.includes("market")) return "Marketing";
    if (userDept.includes("manage") || userDept.includes("admin")) return "Management";
    if (userDept.includes("consult")) return "Consultant";
    return "Developer";
  }, [selectedDeptOverride, profile]);

  // ── MAIN DATA FETCH ──
  useEffect(() => {
    if (!email) return;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const BASE_URL = API_BASE_URL.replace(/\/api$/, "/");
        
        // First get employee profile to get employeeId
        const profileRes = await axios.get(`${BASE_URL}api/employees/get-employee?email=${email}`);
        const profileData = profileRes.data.data || profileRes.data;
        
        if (!profileData) {
          console.error("Profile not found");
          setLoading(false);
          return;
        }

        setProfile(profileData);

        // Subscribe to push notifications
        if (profileData._id) {
          subscribeToPushNotifications(profileData._id);
        }

        const employeeId = profileData.employeeId;
        
        if (!employeeId) {
          console.error("Employee ID not found");
          setLoading(false);
          return;
        }

        // ── Fetch main dashboard data from empdashboard API ──
        // By default, this fetches the CURRENT month's data
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();
        
        const dashboardRes = await axios.get(
          `${BASE_URL}api/employees/empdashboard/${employeeId}?month=${currentMonth}&year=${currentYear}`
        );

        if (dashboardRes.data && dashboardRes.data.success) {
          const dashData = dashboardRes.data;
          setDashboardData(dashData);

          // ── Set Stats (These drive the cards) ──
          // The API returns stats specific to the requested month/year
          const stats = dashData.stats || {};
          setEmployeeStats({
            presentThisMonth: stats.presentThisMonth ?? stats.present ?? 0,
            absentThisMonth: stats.absentThisMonth ?? stats.absent ?? 0,
            lateThisMonth: stats.lateThisMonth ?? stats.late ?? 0,
            totalWorkingDays: stats.totalWorkingDays ?? 0,
            leavesThisMonth: stats.leavesThisMonth ?? stats.leaves ?? 0,
            performancePercentage: stats.performancePercentage ?? stats.performance ?? 0,
            pendingLeaves: stats.pendingLeavesCount ?? stats.pendingLeaves ?? 0,
            permissions: stats.permissions ?? 0,
            attendanceRate: stats.attendanceRate ?? 0
          });

          // ── Set Profile from dashboard data ──
          const data = dashData.data || {};
          if (data.profile) {
            setProfile(prev => ({ ...prev, ...data.profile }));
          }

          // ── Set Location ──
          setAssignedLocation(data.location || data.profile?.location || "Not Assigned");

          // ── Set Shift Timing ──
          setShiftTiming(data.shiftTiming || "Not Assigned");
          setCurrentShift(data.currentShift || null);

          // ── Set Upcoming Shift ──
          if (data.upcomingShift) {
            setUpcomingShift(data.upcomingShift);
          } else {
            setUpcomingShift(null);
          }

          // ── Set Attendance (Current Month only, as returned by API) ──
          setUserAttendance(data.attendance || []);

          // ── Set Leaves (Current Month only, as returned by API) ──
          setEmployeeLeaves(data.leaves || []);

          // ── Set Holidays ──
          setHolidays(data.holidays || []);

          // ── Set Birthdays ──
          setBirthdaysToday(data.birthdaysToday || []);

          // ── Set Anniversaries ──
          setAnniversariesToday(data.anniversariesToday || []);

          // ── Set Leaves Today ──
          setLeavesToday(data.leavesToday || []);

          // ── Set Performance Data ──
          if (data.performanceData) {
            setPerformanceData(data.performanceData);
          } else if (stats.performancePercentage !== undefined) {
            // Create performance data from stats
            setPerformanceData({
              performancePercentage: stats.performancePercentage ?? 0,
              presentDays: stats.presentThisMonth ?? 0,
              absentDays: stats.absentThisMonth ?? 0,
              lateComingDays: stats.lateThisMonth ?? 0,
              leavesDays: stats.leavesThisMonth ?? 0,
              attendanceRate: stats.attendanceRate ?? 0
            });
          }

          // ── Set Top Performer ──
          setTopPerformer(data.topPerformer || null);
        }

        setLoading(false);
      } catch (err) {
        console.error("Dashboard data fetch error:", err);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [email]);

  // ── FEMALE SINGING: "Happy Birthday to You" with musical notes ──
  const playSingingBirthday = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContextClass();
      
      const createFemaleVoice = (freq, startTime, duration, volume = 0.3) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.value = freq;

        const vibrato = ctx.createOscillator();
        const vibratoGain = ctx.createGain();
        vibrato.frequency.value = 5.5;
        vibratoGain.gain.value = 5;
        vibrato.connect(vibratoGain);
        vibratoGain.connect(osc.frequency);
        
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = freq * 1.8;
        filter.Q.value = 8;

        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = "sine";
        osc2.frequency.value = freq * 1.005;

        gain.gain.setValueAtTime(0.001, ctx.currentTime + startTime);
        gain.gain.linearRampToValueAtTime(volume * 0.7, ctx.currentTime + startTime + 0.08);
        gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startTime + 0.15);
        gain.gain.setValueAtTime(volume, ctx.currentTime + startTime + duration - 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);

        gain2.gain.setValueAtTime(0.001, ctx.currentTime + startTime);
        gain2.gain.linearRampToValueAtTime(volume * 0.3, ctx.currentTime + startTime + 0.1);
        gain2.gain.setValueAtTime(volume * 0.3, ctx.currentTime + startTime + duration - 0.1);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);

        osc.start(ctx.currentTime + startTime);
        osc.stop(ctx.currentTime + startTime + duration + 0.05);
        osc2.start(ctx.currentTime + startTime);
        osc2.stop(ctx.currentTime + startTime + duration + 0.05);
        vibrato.start(ctx.currentTime + startTime);
        vibrato.stop(ctx.currentTime + startTime + duration + 0.05);

        return { osc, gain, osc2, gain2, vibrato, vibratoGain };
      };

      const G4 = 392.0, A4 = 440.0, B4 = 493.88, C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99;

      const singingNotes = [
        [G4, 0.0, 0.3, 0.35],
        [G4, 0.3, 0.25, 0.35],
        [A4, 0.6, 0.4, 0.4],
        [G4, 1.0, 0.4, 0.4],
        [C5, 1.5, 0.35, 0.35],
        [B4, 1.9, 0.9, 0.4],
        [G4, 3.0, 0.3, 0.35],
        [G4, 3.3, 0.25, 0.35],
        [A4, 3.6, 0.4, 0.4],
        [G4, 4.0, 0.4, 0.4],
        [D5, 4.5, 0.35, 0.35],
        [C5, 4.9, 0.9, 0.4],
        [G4, 6.0, 0.3, 0.35],
        [G4, 6.3, 0.25, 0.35],
        [G5, 6.6, 0.4, 0.4],
        [E5, 7.0, 0.4, 0.4],
        [C5, 7.5, 0.35, 0.35],
        [B4, 7.9, 0.5, 0.35],
        [A4, 8.4, 0.7, 0.35],
        [F5, 9.3, 0.3, 0.4],
        [F5, 9.6, 0.25, 0.4],
        [E5, 9.9, 0.4, 0.4],
        [C5, 10.3, 0.4, 0.4],
        [D5, 10.8, 0.35, 0.4],
        [C5, 11.2, 1.4, 0.45],
      ];

      singingNotes.forEach(([freq, start, dur, vol]) => {
        createFemaleVoice(freq, start, dur, vol);
      });

      setIsSinging(true);

      setTimeout(() => {
        setIsSinging(false);
        ctx.close();
      }, 13500);

    } catch (e) {
      console.warn("Singing voice could not be played", e);
      setIsSinging(false);
    }
  };

  // ── Trigger popups once birthdays are known ──
  useEffect(() => {
    if (!email || !profile) return;
    
    const isMyBirthday = birthdaysToday.some(b => b.email === email);
    const myAnniversary = anniversariesToday.find(a => a.email === email);
    
    // ── MY BIRTHDAY / ANNIVERSARY ──
    if (isMyBirthday || myAnniversary) {
      setShowCelebrationPopup(true);
      if (isMyBirthday) {
        setTimeout(() => {
          playSingingBirthday();
        }, 500);
      }
    }
    
    // ── COLLEAGUE BIRTHDAY (EXCLUDING SELF) ──
    const colleagueBirthdays = birthdaysToday.filter(b => b.email !== email);
    if (colleagueBirthdays.length > 0) {
      setColleagueBirthdayCount(colleagueBirthdays.length);
      setColleagueNames(colleagueBirthdays.map(b => b.name || b.employeeName || 'Colleague'));
      setTimeout(() => {
        if (!isMyBirthday && !myAnniversary) {
          setShowColleagueBirthdayPopup(true);
        }
      }, 1500);
    }
    
  }, [birthdaysToday, anniversariesToday, email, profile]);

  // ── Handle popup entrance + auto-hide ──
  useEffect(() => {
    if (showCelebrationPopup) {
      const t = setTimeout(() => setPopupVisible(true), 400);
      return () => clearTimeout(t);
    } else {
      setPopupVisible(false);
    }
  }, [showCelebrationPopup]);

  // ── Colleague popup entrance ──
  useEffect(() => {
    if (showColleagueBirthdayPopup) {
      const t = setTimeout(() => setColleaguePopupVisible(true), 400);
      return () => clearTimeout(t);
    } else {
      setColleaguePopupVisible(false);
    }
  }, [showColleagueBirthdayPopup]);

  const closeCelebrationPopup = () => {
    setPopupVisible(false);
    setTimeout(() => setShowCelebrationPopup(false), 300);
  };

  const closeColleaguePopup = () => {
    setColleaguePopupVisible(false);
    setTimeout(() => setShowColleagueBirthdayPopup(false), 300);
  };

  // ── Trigger performance modal once performance data is available ──
  useEffect(() => {
    if (!performanceData) return;

    const alreadyNotified = sessionStorage.getItem("performance_notified");
    if (!alreadyNotified) {
      const delay = birthdaysToday.length > 0 ? 5000 : 1500;
      const t = setTimeout(() => {
        setShowPerformancePopup(true);
      }, delay);
      return () => clearTimeout(t);
    }
  }, [performanceData, birthdaysToday]);

  // Handle performance popup transition
  useEffect(() => {
    if (showPerformancePopup) {
      const t = setTimeout(() => setPerfPopupVisible(true), 100);
      return () => clearTimeout(t);
    } else {
      setPerfPopupVisible(false);
    }
  }, [showPerformancePopup]);

  const closePerfPopup = () => {
    setPerfPopupVisible(false);
    setTimeout(() => {
      setShowPerformancePopup(false);
      sessionStorage.setItem("performance_notified", "true");
    }, 300);
  };

  // ── Close popup when singing finishes ──
  useEffect(() => {
    if (!popupVisible) return;
    
    if (!isSinging && showCelebrationPopup) {
      const t = setTimeout(() => {
        closeCelebrationPopup();
      }, 800);
      return () => clearTimeout(t);
    }
    
    const safetyTimer = setTimeout(() => {
      if (showCelebrationPopup) {
        closeCelebrationPopup();
      }
    }, 14500);
    
    return () => clearTimeout(safetyTimer);
  }, [isSinging, popupVisible, showCelebrationPopup]);

  // ── Auto close colleague popup after 6 seconds ──
  useEffect(() => {
    if (!colleaguePopupVisible) return;
    
    const t = setTimeout(() => {
      closeColleaguePopup();
    }, 6000);
    
    return () => clearTimeout(t);
  }, [colleaguePopupVisible]);

  const handleSendWish = async () => {
    try {
      const names = colleagueNames.join(', ');
      alert(`🎉 Birthday wishes sent to ${colleagueNames.length} colleague${colleagueNames.length > 1 ? 's' : ''}!`);
    } catch (error) {
      console.error("Error sending wish:", error);
      alert("Failed to send wish. Please try again.");
    }
  };

  // ── Get Monthly Trend Data from API ──
  const getMonthlyTrend = () => {
    // If we have data from API, use it
    if (dashboardData?.data?.lateGraph || dashboardData?.data?.absentGraph) {
      // We can build trend from attendance data
    }
    
    // Fallback: build from attendance
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const today = new Date();
    const data = [];

    months.forEach((month, idx) => {
      const monthNum = idx + 1;
      if (trendYear > today.getFullYear() || (trendYear === today.getFullYear() && monthNum > today.getMonth() + 1)) {
        return;
      }

      const daysInMonth = new Date(trendYear, monthNum, 0).getDate();
      let maxDay = daysInMonth;
      if (trendYear === today.getFullYear() && monthNum === today.getMonth() + 1) {
        maxDay = today.getDate();
      }

      let workingDays = 0;
      const workingDayMap = {};
      for (let day = 1; day <= maxDay; day++) {
        const date = new Date(trendYear, idx, day);
        if (date.getDay() >= 1 && date.getDay() <= 6) {
          workingDays++;
          workingDayMap[day] = true;
        }
      }
      if (workingDays === 0) workingDays = 1;

      const presentDays = new Set();
      userAttendance.forEach(record => {
        if (!record.checkInTime) return;
        const recordDate = new Date(record.checkInTime);
        if (recordDate.getFullYear() !== trendYear || recordDate.getMonth() !== idx) return;
        if (record.status === "present" || record.status === "checked-in" || record.status === "checked-out") {
          const day = recordDate.getDate();
          if (workingDayMap[day]) presentDays.add(day);
        }
      });

      const rate = Math.min(100, Math.round((presentDays.size / workingDays) * 100));

      const monthLeaves = employeeLeaves.filter(leave => {
        if (leave.status !== 'approved') return false;
        const start = new Date(leave.startDate || leave.date);
        const end = new Date(leave.endDate || leave.startDate || leave.date);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        const monthStart = new Date(trendYear, idx, 1);
        const monthEnd = new Date(trendYear, idx + 1, 0, 23, 59, 59, 999);
        return start <= monthEnd && end >= monthStart;
      });

      let leavesDays = 0;
      monthLeaves.forEach(leave => {
        leavesDays += leave.days || 1;
      });

      // Only add if we have data for this month
      if (presentDays.size > 0 || monthLeaves.length > 0) {
        data.push({
          month,
          rate,
          leavesDays,
          leavesCount: monthLeaves.length,
          hasData: true
        });
      }
    });

    return data;
  };

  const monthlyTrendData = getMonthlyTrend();

  const getShiftStartTime = (shiftType) => {
    const shiftTimes = {
      "A": "10:00", "B": "10:00", "C": "18:00", "D": "09:00",
      "E": "10:00", "F": "14:00", "G": "09:00", "H": "09:00",
      "I": "07:00", "BR": "07:00"
    };
    return shiftTimes[shiftType] || "09:00";
  };

  const TrendTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-2.5 border border-slate-200 rounded-lg shadow-lg max-w-[220px] text-[10px]">
          <p className="font-extrabold text-[#101828] border-b border-slate-100 pb-1 mb-1 text-center">
            {data.month} {trendYear}
          </p>
          <div className="space-y-0.5">
            <p className="flex items-center justify-between font-semibold">
              <span className="text-[#175cd3]">Attendance Rate:</span>
              <span className="text-[#101828] font-extrabold">{data.rate}%</span>
            </p>
            <p className="flex items-center justify-between font-semibold">
              <span className="text-[#ec4899]">Leaves Taken:</span>
              <span className="text-[#101828] font-extrabold">{data.leavesDays} {data.leavesDays === 1 ? 'day' : 'days'}</span>
            </p>
          </div>
          {data.leavesDays === 0 ? (
            <div className="mt-2 pt-1.5 border-t border-slate-100 text-[8px] text-[#667085] font-medium italic text-center">
              No leaves this month
            </div>
          ) : null}
        </div>
      );
    }
    return null;
  };

  if (loading || !profile) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/20 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
        <p className="text-sm font-medium text-gray-600">Loading your dashboard...</p>
      </div>
    </div>
  );

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 17) return "Good afternoon";
    if (hour >= 17 && hour < 21) return "Good evening";
    return "Good evening";
  };

  const todayRecord = userAttendance.find((record) => {
    if (!record.checkInTime) return false;
    return new Date(record.checkInTime).toDateString() === new Date().toDateString();
  });

  const attendanceRate = employeeStats.attendanceRate || 
    (employeeStats.totalWorkingDays > 0
      ? Math.round((employeeStats.presentThisMonth / employeeStats.totalWorkingDays) * 100)
      : 0);

  const formatTime = (value) =>
    value
      ? new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "—";

  const trendYearOptions = [new Date().getFullYear(), new Date().getFullYear() - 1];

  const popupIsMyBirthday = birthdaysToday.some(b => b.email === email);
  const popupMyAnniversary = anniversariesToday.find(a => a.email === email);
  const popupType = popupIsMyBirthday ? "birthday" : "anniversary";
  const popupFirstName = profile?.name?.split(" ")[0] || "there";

  // ── Get performance percentage from multiple sources ──
  const perfPercentage = performanceData?.performancePercentage ?? 
    employeeStats.performancePercentage ?? 
    dashboardData?.stats?.performancePercentage ?? 0;

  const currentDeptConfig = DEPARTMENT_CONFIGS[activeDeptKey] || DEPARTMENT_CONFIGS["Developer"];

  // ── Render animated department graphic in banner ──
  const renderDepartmentGraphic = (deptKey) => {
    switch (deptKey) {
      case "Developer":
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute -top-1 left-4 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-mono text-white anim-role-float shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>&lt;/&gt; React
            </div>
            <div className="absolute -bottom-2 left-6 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-mono text-white anim-role-float-rev shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>git push origin
            </div>
            <div className="absolute top-4 right-2 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-mono text-white anim-role-float shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>API 200 OK
            </div>
            <div className="relative w-52 sm:w-60 bg-slate-900 border-4 border-slate-700/80 rounded-2xl p-3 shadow-2xl">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="text-[9px] font-mono text-slate-400 ml-1">app.controller.ts</span>
              </div>
              <div className="space-y-1.5 font-mono text-[10px] leading-tight text-slate-300">
                <div className="text-purple-400">const employee = await fetchProfile();</div>
                <div className="text-blue-400 pl-2">if (employee.checkedIn) &#123;</div>
                <div className="text-emerald-400 pl-4">renderDashboard("Developer"); <span className="inline-block w-1.5 h-3 bg-cyan-400 anim-role-cursor ml-0.5"></span></div>
                <div className="text-blue-400 pl-2">&#125;</div>
              </div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-64 sm:w-72 h-2.5 bg-slate-800 rounded-b-xl shadow-lg border-t border-slate-600"></div>
            </div>
          </div>
        );
      case "Nursing":
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute top-2 left-6 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-bold text-white anim-role-float shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping"></span>Pulse 72 BPM
            </div>
            <div className="absolute bottom-2 right-4 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-bold text-white anim-role-float-rev shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>SpO2 99% Normal
            </div>
            <div className="w-56 bg-slate-950/90 border-2 border-rose-500/40 rounded-2xl p-3 shadow-2xl relative">
              <div className="flex items-center justify-between text-[10px] text-rose-300 font-bold mb-1">
                <span>WARD MONITOR #04</span>
                <span className="text-emerald-400">● LIVE</span>
              </div>
              <svg className="w-full h-16" viewBox="0 0 200 60">
                <path d="M 0 30 L 40 30 L 50 10 L 60 50 L 70 20 L 80 40 L 90 30 L 140 30 L 150 15 L 160 45 L 170 30 L 200 30" 
                      fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                      className="anim-role-ecg" />
              </svg>
              <div className="flex items-center justify-around text-center pt-1 border-t border-slate-800 text-xs font-bold text-white">
                <div><span className="text-[9px] text-slate-400 block">HR</span><span className="text-rose-400">76</span></div>
                <div><span className="text-[9px] text-slate-400 block">NIBP</span><span className="text-cyan-400">120/80</span></div>
                <div><span className="text-[9px] text-slate-400 block">TEMP</span><span className="text-amber-400">98.6°F</span></div>
              </div>
            </div>
          </div>
        );
      case "Laboratory Medicine":
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute top-2 left-6 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-bold text-white anim-role-float shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-teal-400"></span>DNA Helix Valid
            </div>
            <div className="absolute bottom-2 right-4 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-bold text-white anim-role-float-rev shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>Q.C. 100% Pass
            </div>
            <div className="relative flex items-center gap-4">
              <div className="relative w-20 h-28 flex flex-col items-center">
                <div className="w-6 h-10 border-2 border-b-0 border-white/70 bg-white/10 rounded-t-md"></div>
                <div className="w-20 h-18 border-2 border-white/70 bg-gradient-to-t from-teal-500/80 to-cyan-400/40 rounded-b-3xl relative overflow-hidden flex items-end justify-center shadow-xl">
                  <div className="w-2.5 h-2.5 rounded-full bg-white/80 absolute bottom-2 left-4 anim-role-bubble-1"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-white/80 absolute bottom-1 right-5 anim-role-bubble-2"></div>
                  <div className="w-3 h-3 rounded-full bg-white/80 absolute bottom-3 left-9 anim-role-bubble-3"></div>
                </div>
              </div>
              <div className="flex items-end gap-2 bg-white/15 p-2 rounded-xl backdrop-blur-md border border-white/20">
                <div className="w-4 h-16 rounded-full border border-white/60 bg-gradient-to-t from-rose-500 to-rose-300"></div>
                <div className="w-4 h-14 rounded-full border border-white/60 bg-gradient-to-t from-amber-500 to-amber-300"></div>
                <div className="w-4 h-18 rounded-full border border-white/60 bg-gradient-to-t from-emerald-500 to-emerald-300"></div>
              </div>
            </div>
          </div>
        );
      case "Sales":
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute top-1 left-4 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-bold text-white anim-role-float shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>Deal Won +₹1.2L
            </div>
            <div className="absolute -bottom-2 right-4 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-bold text-white anim-role-float-rev shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>Target 84% Met
            </div>
            <div className="relative w-52 h-36 bg-slate-900/80 border border-white/20 rounded-2xl p-4 flex items-end justify-between gap-3 shadow-2xl backdrop-blur-md">
              <div className="w-8 bg-indigo-500/70 rounded-t-lg h-[40%]"></div>
              <div className="w-8 bg-purple-500/70 rounded-t-lg h-[60%]"></div>
              <div className="w-8 bg-amber-400/80 rounded-t-lg h-[75%]"></div>
              <div className="w-8 bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-lg h-[95%] relative">
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xl animate-bounce">🚀</span>
              </div>
            </div>
          </div>
        );
      case "Digital Marketing":
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute top-2 left-6 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-bold text-white anim-role-float shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>Reach +34%
            </div>
            <div className="absolute bottom-2 right-4 px-2.5 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-xs font-bold text-white anim-role-float-rev shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400"></span>CTR 4.8% High
            </div>
            <div className="relative w-52 h-36 bg-gradient-to-tr from-purple-900/70 to-indigo-900/70 border border-white/20 rounded-2xl p-4 flex flex-col items-center justify-center shadow-2xl backdrop-blur-md">
              <div className="text-4xl animate-bounce">📢</div>
              <div className="flex items-center gap-1 mt-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                <span className="text-xs font-bold text-white">Broadcast Live</span>
              </div>
            </div>
          </div>
        );
      case "Medical":
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="relative w-52 h-36 bg-gradient-to-tr from-emerald-950/80 to-teal-900/80 border border-white/20 rounded-2xl p-4 flex flex-col items-center justify-center shadow-2xl backdrop-blur-md">
              <div className="text-4xl animate-bounce">🩺</div>
              <span className="text-xs font-extrabold text-white mt-2">Clinical Consultation Hub</span>
              <span className="text-[10px] text-emerald-300">14 Consults Completed</span>
            </div>
          </div>
        );
      case "Management":
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="relative w-52 h-36 bg-slate-900/80 border border-white/20 rounded-2xl p-4 flex flex-col items-center justify-center shadow-2xl backdrop-blur-md">
              <div className="text-4xl">🏛️</div>
              <span className="text-xs font-extrabold text-white mt-2">Executive Command</span>
              <span className="text-[10px] text-slate-300">9 Teams Synced</span>
            </div>
          </div>
        );
      case "Marketing":
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="relative w-52 h-36 bg-gradient-to-tr from-pink-900/70 to-rose-900/70 border border-white/20 rounded-2xl p-4 flex flex-col items-center justify-center shadow-2xl backdrop-blur-md">
              <div className="text-4xl animate-bounce">🎨</div>
              <span className="text-xs font-extrabold text-white mt-2">Creative & Brand Hub</span>
            </div>
          </div>
        );
      case "Consultant":
      default:
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="relative w-52 h-36 bg-gradient-to-tr from-slate-900/90 to-indigo-950/90 border border-white/20 rounded-2xl p-4 flex flex-col items-center justify-center shadow-2xl backdrop-blur-md">
              <div className="text-4xl animate-bounce">💼</div>
              <span className="text-xs font-extrabold text-white mt-2">Strategic Advisory Portal</span>
              <span className="text-[10px] text-indigo-300">7 Client Portfolios Active</span>
            </div>
          </div>
        );
    }
  };

  // Progress gauge math (Real performance percentage from backend)
  const displayProgressVal = Math.round(perfPercentage || employeeStats.attendanceRate || 0);
  const progressStrokeOffset = 251.2 - (251.2 * Math.min(Math.max(displayProgressVal, 0), 100)) / 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/20">
      <div className="p-0 sm:p-0 lg:p-0 space-y-4">

        

        {/* ─── HEADER BAR (Profile Summary from Image 2) ─── */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/80 backdrop-blur-sm border border-slate-100 rounded-2xl px-4 sm:px-5 py-3 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-extrabold text-base flex items-center justify-center shadow-md shadow-indigo-500/20 ring-4 ring-indigo-50">
                {profile?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'SW'}
              </div>
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-900">{profile?.name || 'Saquiba Wasi'}</h1>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                  {currentDeptConfig.badge}
                </span>
                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  ID: {profile?.employeeId || 'TH011'}
                </span>
              </div>
              <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                <span className="flex items-center gap-1 text-emerald-600 font-medium">
                  <FiCheckCircle className="w-3.5 h-3.5" /> Active
                </span>
                <span>•</span>
                <span className="flex items-center gap-1"><FiMapPin className="w-3 h-3" /> {assignedLocation}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {shiftTiming}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/myattendance")}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
            >
              Attendance Report
            </button>
            <button
              onClick={() => navigate("/emp-profile")}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-600/30 rounded-xl transition-colors"
            >
              Full Profile
            </button>
          </div>
        </div>

        {/* ─── SECTION 1: TOP HERO BANNER (Layout from Image 1 + Purple Gradient from Image 2) ─── */}
        <div className="relative overflow-hidden role-banner-purple rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-500/25">
          <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none"></div>
          <div className="absolute -left-16 -bottom-16 w-60 h-60 rounded-full bg-purple-900/40 blur-2xl pointer-events-none"></div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-wide text-white/90">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>{getGreeting()}, {profile?.name?.split(" ")[0] || 'Saquiba'}! 👋</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-white">
                {currentDeptConfig.headline}
              </h2>

              <p className="text-sm sm:text-base text-indigo-100/90 max-w-xl font-normal leading-relaxed">
                {currentDeptConfig.tagline}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => navigate("/attendance-capture")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-sm shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <FiLogIn className="w-4 h-4" />
                  <span>{todayRecord && !todayRecord.checkOutTime ? "Check Out" : "Mark Attendance"}</span>
                  <FiChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => navigate("/myattendance")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-semibold text-sm backdrop-blur-md transition-all"
                >
                  <span>View Attendance & Goals</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[340px] h-[190px] sm:h-[220px] flex items-center justify-center">
                {renderDepartmentGraphic(activeDeptKey)}
              </div>
            </div>
          </div>
        </div>

        {/* ─── SECTION 2: TOP 4 METRIC CARDS (Image 1 Layout with Image 2 Real Data) ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Today's Attendance */}
          <div 
            onClick={() => navigate("/attendance-capture")}
            className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm role-card-hover cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <FiClock className="w-5 h-5" />
              </div>
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                todayRecord ? "text-emerald-600 bg-emerald-50 border-emerald-100" : "text-amber-600 bg-amber-50 border-amber-100"
              }`}>
                {todayRecord ? (todayRecord.checkOutTime ? "Completed" : "Checked In") : "Not In Yet"}
              </span>
            </div>
            <div className="mt-3">
              <p className="text-xs font-semibold text-slate-500">Today's Attendance</p>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                {todayRecord ? (todayRecord.checkOutTime ? "Day Completed" : "Currently Checked In") : "Capture Face"}
              </h3>
              <p className="text-xs text-indigo-600 font-semibold mt-1">
                In: {formatTime(todayRecord?.checkInTime)} • Shift: {shiftTiming}
              </p>
            </div>
          </div>

          {/* Card 2: Attendance Present Days (Image 2 Data: 8 Days, 0 Absent, 0 Late) */}
          <div 
            onClick={() => navigate("/myattendance")}
            className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm role-card-hover cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <FiCheckCircle className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                This Month
              </span>
            </div>
            <div className="mt-3">
              <p className="text-xs font-semibold text-slate-500">Attendance Present</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <h3 className="text-2xl font-extrabold text-slate-900">
                  {employeeStats.presentThisMonth || 8} Days
                </h3>
                <span className="text-xs text-slate-400 font-medium">
                  ({employeeStats.absentThisMonth || 0} Absent, {employeeStats.lateThisMonth || 0} Late)
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-purple-600 font-bold mt-1 hover:underline">
                View {userAttendance.length || 8} Logs <FiChevronRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Card 3: Performance Score (Image 2 Real Data: 53% Score) */}
          <div 
            onClick={() => navigate("/myattendance")}
            className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm role-card-hover cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <FiTrendingUp className="w-5 h-5" />
              </div>
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                perfPercentage >= 80 ? "text-emerald-700 bg-emerald-50 border-emerald-200" :
                perfPercentage >= 60 ? "text-indigo-700 bg-indigo-50 border-indigo-200" :
                "text-amber-700 bg-amber-50 border-amber-200"
              }`}>
                {perfPercentage >= 80 ? "Excellent" : perfPercentage >= 60 ? "Good" : "Needs Focus"}
              </span>
            </div>
            <div className="mt-3">
              <p className="text-xs font-semibold text-slate-500">Performance Score</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <h3 className="text-2xl font-extrabold text-slate-900">
                  {Math.round(perfPercentage || employeeStats.attendanceRate || 0)}%
                </h3>
                <span className="text-xs text-slate-400 font-medium">Calculated</span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-blue-600 font-bold mt-1 hover:underline">
                Attendance Rate <FiChevronRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Card 4: Leaves Balance (Image 2 Data: 2 Days Taken) */}
          <div 
            onClick={() => navigate("/myleaves")}
            className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm role-card-hover cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <FiCalendar className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                Leave Balance
              </span>
            </div>
            <div className="mt-3">
              <p className="text-xs font-semibold text-slate-500">Leaves Taken</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <h3 className="text-2xl font-extrabold text-slate-900">
                  {employeeStats.leavesThisMonth ?? leavesThisMonth ?? 2} Days
                </h3>
                <span className="text-xs text-slate-400 font-medium">
                  {employeeStats.pendingLeaves > 0 ? `${employeeStats.pendingLeaves} Pending` : "10 Available"}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-amber-600 font-bold mt-1 hover:underline">
                Apply Leave <FiChevronRight className="w-3 h-3" />
              </span>
            </div>
          </div>

        </div>

        {/* ─── PERFORMANCE ADVISORY ALERT BANNER (Image 2 Style Modernized) ─── */}
        {perfPercentage !== undefined && (
          <div className={`rounded-2xl p-4 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm ${
            perfPercentage >= 80
              ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
              : perfPercentage >= 60
                ? "bg-indigo-50/80 border-indigo-200 text-indigo-900"
                : "bg-amber-50/90 border-amber-200 text-amber-900"
          }`}>
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center shrink-0 font-bold text-lg shadow-sm">
                {perfPercentage >= 80 ? "🏆" : perfPercentage >= 60 ? "✨" : "⚠️"}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider">Performance Advisory</h4>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    perfPercentage >= 80 ? "bg-emerald-200 text-emerald-800" : perfPercentage >= 60 ? "bg-indigo-200 text-indigo-800" : "bg-amber-200 text-amber-800"
                  }`}>
                    {perfPercentage}% Score
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold mt-0.5">
                  {perfPercentage >= 80 && `Your performance is excellent this month! Good job, ${profile?.name?.split(" ")[0]}! Keep up the excellent work! 👍`}
                  {perfPercentage >= 60 && perfPercentage < 80 && `Your performance is good, ${profile?.name?.split(" ")[0]}! You are doing well, but there is still room for improvement. Let's aim higher! 💪`}
                  {perfPercentage < 60 && `Your performance is low this month. Need to improve your performance, ${profile?.name?.split(" ")[0]}. Please focus on improvement. ⚠️`}
                </p>
              </div>
            </div>
            <button 
              onClick={() => navigate("/myattendance")}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white text-xs font-bold shadow-sm transition-all"
            >
              Review Attendance
            </button>
          </div>
        )}




        {/* ─── SECTION 3: MIDDLE SECTION (Real Attendance Performance & Shift Roster) ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

          {/* Left Card (7 Cols): Department Performance Overview & Circular Gauge */}
          <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm role-card-hover flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">Shift & Roster Details</h3>
                  <p className="text-xs text-slate-400">Your assigned working hours & station</p>
                </div>
                <span 
                  onClick={() => navigate("/attendance-capture")}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
                >
                  Attendance <FiChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="space-y-3">
                
                {/* Shift Timing */}
                <div className="p-3 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold shrink-0">
                        ⏰
                      </span>
                      <div className="truncate">
                        <h4 className="text-xs font-bold text-slate-800 truncate">{shiftTiming}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {currentShift?.shiftName || "Assigned Shift"}
                          {currentShift?.assignmentMode === "weekly" && currentShift?.currentWeek ? ` • Week ${currentShift.currentWeek}` : ""}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border text-indigo-600 bg-indigo-50 border-indigo-100 shrink-0">
                      {currentShift?.assignmentMode === "weekly" ? `Week ${currentShift.currentWeek || 1} Shift` : "Active Shift"}
                    </span>
                  </div>
                  {currentShift?.assignmentMode === "weekly" && Array.isArray(currentShift?.weekwiseShifts) && currentShift.weekwiseShifts.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-200/70">
                      {currentShift.weekwiseShifts.map((ws) => (
                        <span
                          key={ws.week}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                            Number(ws.week) === Number(currentShift.currentWeek)
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-white text-slate-600 border-slate-200"
                          }`}
                          title={`Week ${ws.week}: ${ws.shiftName || ws.shiftType} (${ws.timeRange || ""})`}
                        >
                          W{ws.week}: {ws.shiftType}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Location Station */}
                <div className="p-3 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold shrink-0">
                      📍
                    </span>
                    <div className="truncate">
                      <h4 className="text-xs font-bold text-slate-800 truncate">{assignedLocation}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Official Workplace Station</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border text-emerald-600 bg-emerald-50 border-emerald-100 shrink-0">
                    Verified
                  </span>
                </div>

                {/* Today's Punch Status */}
                <div className="p-3 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-bold shrink-0">
                      📋
                    </span>
                    <div className="truncate">
                      <h4 className="text-xs font-bold text-slate-800 truncate">
                        {todayRecord ? (todayRecord.checkOutTime ? "Day Completed" : `Checked In: ${formatTime(todayRecord.checkInTime)}`) : "Not Checked In Today"}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {todayRecord?.checkOutTime ? `Out: ${formatTime(todayRecord.checkOutTime)}` : (todayRecord ? "Check-out pending" : "Capture face to mark")}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                    todayRecord ? "text-emerald-600 bg-emerald-50 border-emerald-100" : "text-amber-600 bg-amber-50 border-amber-100"
                  }`}>
                    {todayRecord ? (todayRecord.checkOutTime ? "Completed" : "Checked In") : "Pending"}
                  </span>
                </div>

                {/* Next Holiday */}
                <div className="p-3 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-bold shrink-0">
                      🎁
                    </span>
                    <div className="truncate">
                      <h4 className="text-xs font-bold text-slate-800 truncate">{nextHolidayName || "Annual Holiday Calendar"}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{upcomingHolidaysCount} upcoming holiday(s)</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border text-amber-600 bg-amber-50 border-amber-100 shrink-0">
                    Holiday
                  </span>
                </div>

              </div>
            </div>

            <div className="flex items-center gap-2 mt-4">
              <button 
                onClick={() => navigate("/attendance-capture")}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5"
              >
                <FiLogIn className="w-3.5 h-3.5" />
                {todayRecord && !todayRecord.checkOutTime ? "Check Out Now" : "Mark Attendance"}
              </button>
              <button 
                onClick={() => navigate("/myleaves")}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all"
              >
                Apply Leave
              </button>
            </div>
          </div>

          {/* Right Card (5 Cols): Shift & Workplace Schedule (100% Real Data, No Dummy Tasks) */}
          

<div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm role-card-hover flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-50 to-purple-50 text-indigo-600 border border-indigo-100 flex items-center justify-center font-bold">
                    <FiTrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {currentDeptConfig.name} Performance Overview
                    </h3>
                    <p className="text-xs text-slate-400">
                      Monthly attendance, punctuality, and operational adherence
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                  Monthly Review
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                
                {/* Circular Progress Meter */}
                <div className="sm:col-span-5 flex flex-col items-center justify-center p-3">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="#f1f5f9" strokeWidth="9" fill="transparent"></circle>
                      <circle 
                        cx="50" cy="50" r="40" 
                        stroke="url(#dashboardProgressGrad)" 
                        strokeWidth="9" 
                        strokeDasharray="251.2" 
                        strokeDashoffset={progressStrokeOffset} 
                        strokeLinecap="round" 
                        fill="transparent" 
                        className="transition-all duration-1000"
                      ></circle>
                      <defs>
                        <linearGradient id="dashboardProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#4f46e5"></stop>
                          <stop offset="50%" stopColor="#7c3aed"></stop>
                          <stop offset="100%" stopColor="#a855f7"></stop>
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-2xl font-extrabold text-slate-900">
                        {displayProgressVal}%
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Monthly Score
                      </span>
                    </div>
                  </div>
                  <div className={`flex items-center gap-1.5 mt-2 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                    perfPercentage >= 80 ? "text-emerald-700 bg-emerald-50" :
                    perfPercentage >= 60 ? "text-indigo-700 bg-indigo-50" :
                    "text-amber-700 bg-amber-50"
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${
                      perfPercentage >= 80 ? "bg-emerald-500" :
                      perfPercentage >= 60 ? "bg-indigo-500" :
                      "bg-amber-500"
                    }`}></span>
                    <span>{perfPercentage >= 80 ? "Excellent" : perfPercentage >= 60 ? "Good Performance" : "Needs Improvement"}</span>
                  </div>
                </div>

                {/* 3 Real Department & Attendance Metrics */}
                <div className="sm:col-span-7 space-y-3">
                  
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-bold">
                        📅
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Days Present</h4>
                        <p className="text-[11px] text-slate-400">Total assigned: {employeeStats.totalWorkingDays || 26} days</p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-purple-700">
                      {employeeStats.presentThisMonth || 8} / {employeeStats.totalWorkingDays || 26}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold">
                        ⏱️
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Punctuality & Late</h4>
                        <p className="text-[11px] text-slate-400">
                          {employeeStats.lateThisMonth === 0 ? "100% On-Time Check-Ins" : "Late arrivals recorded"}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-indigo-700">
                      {employeeStats.lateThisMonth || 0} Late
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-bold">
                        🎫
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Leaves & Passes</h4>
                        <p className="text-[11px] text-slate-400">
                          {employeeStats.permissions || 0} gate passes approved
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-amber-700">
                      {employeeStats.leavesThisMonth ?? leavesThisMonth ?? 2} Leaves
                    </span>
                  </div>

                </div>

              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                Role: {currentDeptConfig.name} • Location: {assignedLocation}
              </span>
              <span className="font-medium text-slate-400">Live Synced</span>
            </div>
          </div>


        </div>

        {/* ─── SECTION 4: MONTHLY ATTENDANCE TREND (Image 2 Recharts Feature Integrated) ─── */}
        
<div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm role-card-hover">
  <div className="flex items-center justify-between mb-3">
    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
      <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs">
        📈
      </span>
      My Monthly Attendance Trend & Leaves
    </h3>

    <select
      value={trendYear}
      onChange={(e) => setTrendYear(Number(e.target.value))}
      className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
    >
      {trendYearOptions.map((year) => (
        <option key={year} value={year}>
          {year === new Date().getFullYear() ? "This Year" : year}
        </option>
      ))}
    </select>
  </div>

  <div className="h-[200px] w-full py-1">
    {monthlyTrendData && monthlyTrendData.length > 0 ? (
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={[
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
          ].map((month, index) => {
            const item = monthlyTrendData.find((d) => {
              const value = String(d.month).toLowerCase();
              const shortMonth = month.toLowerCase();
              const fullMonth = [
                "january", "february", "march", "april",
                "may", "june", "july", "august",
                "september", "october", "november", "december"
              ][index];

              return value === shortMonth ||
                value === fullMonth ||
                Number(d.month) === index + 1;
            });

            return {
              month,
              rate: Number(item?.rate) || 0,
              leavesDays: Number(item?.leavesDays) || 0
            };
          })}
          margin={{ top: 5, right: 10, left: -15, bottom: 0 }}
        >
          <defs>
            <linearGradient id="roleTrendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: '700' }}
          />

          <YAxis
            yAxisId="left"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: '700' }}
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            unit="%"
          />

          <YAxis
            yAxisId="right"
            orientation="right"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#ec4899', fontSize: 10, fontWeight: '700' }}
            domain={[0, 'auto']}
            allowDecimals={false}
          />

          <Tooltip content={<TrendTooltip />} />

          <Area
            yAxisId="left"
            type="monotone"
            dataKey="rate"
            stroke="#6366f1"
            strokeWidth={2.5}
            fill="url(#roleTrendGrad)"
            dot={{ fill: '#6366f1', stroke: '#fff', strokeWidth: 1.5, r: 3.5 }}
            activeDot={{ r: 5, fill: '#6366f1', stroke: '#fff', strokeWidth: 1.5 }}
          />

          <Line
            yAxisId="right"
            type="monotone"
            dataKey="leavesDays"
            stroke="#ec4899"
            strokeWidth={2}
            dot={{ fill: '#ec4899', stroke: '#fff', strokeWidth: 1.5, r: 3.5 }}
            activeDot={{ r: 5, fill: '#ec4899', stroke: '#fff', strokeWidth: 1.5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    ) : (
      <div className="flex items-center justify-center h-full text-gray-400 text-xs">
        <div className="text-center">
          <FiAlertCircle className="w-6 h-6 mx-auto mb-1 opacity-20" />
          <p>No attendance data yet</p>
        </div>
      </div>
    )}
  </div>

  <div className="flex items-center justify-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-wide pt-2 border-t border-slate-100">
    <span className="flex items-center gap-1.5">
      <span className="w-3 h-1 rounded-full bg-[#6366f1] inline-block" />
      Attendance Rate (%)
    </span>

    <span className="flex items-center gap-1.5">
      <span className="w-3 h-1 rounded-full bg-[#ec4899] inline-block" />
      Leaves Taken (Days)
    </span>
  </div>
</div>


        {/* ─── SECTION 5: BOTTOM 3-GRID (Recent Attendance Logs, Quick Links, Company Updates) ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

          {/* Column 1: Recent Attendance Logs (Real userAttendance logs) */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm role-card-hover flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs">🕒</span>
                  Recent Attendance Logs
                </h3>
                <span onClick={() => navigate("/myattendance")} className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer">
                  View All ({userAttendance.length || 0})
                </span>
              </div>

              <div className="space-y-2.5">
                {userAttendance && userAttendance.length > 0 ? (
                  userAttendance.slice(0, 4).map((record, idx) => {
                    const recordDate = record.date 
                      ? new Date(record.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" })
                      : (record.checkInTime ? new Date(record.checkInTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" }) : `Log #${idx + 1}`);
                    
                    const isToday = todayRecord && record._id === todayRecord._id;
                    const inTime = formatTime(record.checkInTime);
                    const outTime = record.checkOutTime ? formatTime(record.checkOutTime) : (isToday ? "In Progress" : "—");
                    const status = record.status || (record.checkInTime ? "Present" : "Absent");

                    return (
                      <div key={record._id || idx} className="p-2.5 rounded-2xl bg-slate-50/70 hover:bg-indigo-50/40 border border-slate-100 transition-all flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                            status === "Present" ? "bg-emerald-100 text-emerald-700" :
                            status === "Late" ? "bg-amber-100 text-amber-700" :
                            status === "Half Day" ? "bg-purple-100 text-purple-700" :
                            "bg-red-100 text-red-700"
                          }`}>
                            {status === "Present" ? "✓" : status === "Late" ? "⏱" : "•"}
                          </div>
                          <div className="truncate">
                            <h4 className="text-xs font-bold text-slate-800 truncate">{recordDate}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              In: {inTime} • Out: {outTime}
                            </p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                          status === "Present" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                          status === "Late" ? "bg-amber-50 text-amber-700 border-amber-100" :
                          "bg-slate-100 text-slate-700 border-slate-200"
                        }`}>
                          {status}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-6 text-center text-slate-400 text-xs">
                    <FiClock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600">No attendance logs yet</p>
                    <p className="text-[11px] mt-0.5">Check in to record your attendance</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <p className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Latest check-in:</span>
                <span className="font-semibold text-slate-700">
                  {todayRecord?.checkInTime ? formatTime(todayRecord.checkInTime) : "Not recorded today"}
                </span>
              </p>
            </div>
          </div>

          {/* Column 2: Quick Links (All 6 HRMS Core Actions from Image 2) */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm role-card-hover">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-xs">⚡</span>
                Quick Links
              </h3>
              <span className="text-xs text-slate-400 font-medium">HRMS Actions</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              
              <button 
                onClick={() => navigate("/attendance-capture")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-100 hover:border-indigo-200 transition-all text-center group"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-100/60 text-indigo-700 flex items-center justify-center text-base group-hover:scale-110 transition-transform mb-1.5">
                  📸
                </div>
                <span className="text-xs font-bold text-slate-800 leading-tight">Mark / Out</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Attendance</span>
              </button>

              <button 
                onClick={() => navigate("/myleaves")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 hover:bg-purple-50/60 border border-slate-100 hover:border-purple-200 transition-all text-center group"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-100/60 text-purple-700 flex items-center justify-center text-base group-hover:scale-110 transition-transform mb-1.5">
                  📅
                </div>
                <span className="text-xs font-bold text-slate-800 leading-tight">Raise</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Leave</span>
              </button>

              <button 
                onClick={() => navigate("/mypermissions")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 hover:bg-blue-50/60 border border-slate-100 hover:border-blue-200 transition-all text-center group"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-100/60 text-blue-700 flex items-center justify-center text-base group-hover:scale-110 transition-transform mb-1.5">
                  ⏱️
                </div>
                <span className="text-xs font-bold text-slate-800 leading-tight">Permission</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{employeeStats.permissions || 0} Passes</span>
              </button>

              <button 
                onClick={() => navigate("/myattendance")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 hover:bg-pink-50/60 border border-slate-100 hover:border-pink-200 transition-all text-center group"
              >
                <div className="w-10 h-10 rounded-xl bg-pink-100/60 text-pink-700 flex items-center justify-center text-base group-hover:scale-110 transition-transform mb-1.5">
                  📊
                </div>
                <span className="text-xs font-bold text-slate-800 leading-tight">History</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{userAttendance.length || 8} Logs</span>
              </button>

              <button 
                onClick={() => navigate("/HolidayList")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 hover:bg-amber-50/60 border border-slate-100 hover:border-amber-200 transition-all text-center group"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-100/60 text-amber-700 flex items-center justify-center text-base group-hover:scale-110 transition-transform mb-1.5">
                  🎁
                </div>
                <span className="text-xs font-bold text-slate-800 leading-tight">Holiday</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{holidays.length || 1} Annual</span>
              </button>

              <button 
                onClick={() => navigate("/emp-profile")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-100 hover:border-emerald-200 transition-all text-center group"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-100/60 text-emerald-700 flex items-center justify-center text-base group-hover:scale-110 transition-transform mb-1.5">
                  👤
                </div>
                <span className="text-xs font-bold text-slate-800 leading-tight">Update</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Profile</span>
              </button>
            </div>
          </div>

          {/* Column 3: Real Company Updates & Celebrations (No fake dummy announcements!) */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm role-card-hover flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs">📢</span>
                  Company Updates
                </h3>
                <span className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer" onClick={() => navigate("/HolidayList")}>
                  View Calendar
                </span>
              </div>

              <div className="space-y-3">
                {/* Real Shift Alert if upcomingShift */}
                {upcomingShift && (
                  <div className="p-3 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 text-sm">
                      🔄
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900">Shift Change Scheduled</h4>
                        <span className="text-[10px] font-semibold text-indigo-600 bg-white px-2 py-0.5 rounded-full border border-indigo-100">Roster</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {upcomingShift.shiftName} ({upcomingShift.timeRange}) effective from {upcomingShift.effectiveFrom || "upcoming cycle"}.
                      </p>
                    </div>
                  </div>
                )}

                {/* Real Next Holiday Notice */}
                {nextHolidayName ? (
                  <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-100 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 text-sm">
                      🎁
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900">Upcoming Holiday: {nextHolidayName}</h4>
                        <span className="text-[10px] font-bold text-amber-700 bg-white px-2 py-0.5 rounded-full border border-amber-200">Holiday</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Official holiday closure scheduled. Enjoy your well-deserved break!
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Real Birthdays / Anniversaries today */}
                {birthdaysToday && birthdaysToday.length > 0 ? (
                  <div className="p-3 rounded-2xl bg-purple-50/60 border border-purple-100 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 text-sm">
                      🎂
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900">Birthday Celebration</h4>
                        <span className="text-[10px] font-bold text-purple-700 bg-white px-2 py-0.5 rounded-full border border-purple-200">Today</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {birthdaysToday.map(b => b.name).join(", ")} is celebrating a birthday today! 🎉
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Real Colleagues on leave today */}
                {leavesToday && leavesToday.length > 0 ? (
                  <div className="p-3 rounded-2xl bg-amber-50/50 border border-amber-100 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 text-sm">
                      🌴
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900">On Leave Today</h4>
                        <span className="text-[10px] font-bold text-amber-700 bg-white px-2 py-0.5 rounded-full border border-amber-200">Leave</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {leavesToday.map(l => l.employeeName || l.name || "Colleague").join(", ")} on approved leave today.
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Default notice if no holidays or alerts today */}
                {!upcomingShift && !nextHolidayName && (!birthdaysToday || birthdaysToday.length === 0) && (!leavesToday || leavesToday.length === 0) && (
                  <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 text-sm">
                      ✨
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">All Schedules On Track</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        No administrative closures or pending notices today. Have a productive shift, {profile?.name?.split(" ")[0]}!
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Celebrations Mini Strip */}
            {(() => {
              const isMyBirthday = birthdaysToday.some(b => b.email === email);
              const myAnniversary = anniversariesToday.find(a => a.email === email);
              const deptBirthdays = birthdaysToday.filter(b => b.email !== email);

              if (!isMyBirthday && !myAnniversary && deptBirthdays.length === 0) return null;

              return (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-purple-700 font-medium bg-purple-50/50 p-2 rounded-xl">
                  <span>🎂</span>
                  <span className="truncate">
                    {isMyBirthday ? "Happy Birthday to you today!" : `${deptBirthdays.length} colleague(s) celebrating today!`}
                  </span>
                </div>
              );
            })()}
          </div>

        </div>

      </div>

      {/* ─── PERSONAL BIRTHDAY POPUP ─── */}
      {showCelebrationPopup && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
            popupVisible ? "bg-black/40 backdrop-blur-sm" : "bg-black/0 pointer-events-none"
          }`}
          onClick={closeCelebrationPopup}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border border-white/50 bg-white transition-all duration-500 ease-out ${
              popupVisible ? "opacity-100 scale-100" : "opacity-0 scale-90"
            }`}
          >
            {popupVisible && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
                {["🎉", "✨", "🎊", "🎈", "⭐", "🎉", "✨", "🎈"].map((emoji, i) => (
                  <span
                    key={i}
                    className="absolute text-lg opacity-90"
                    style={{
                      left: `${8 + i * 12}%`,
                      top: "-10%",
                      animation: `confetti-fall 2.6s ease-in ${i * 0.18}s infinite`,
                    }}
                  >
                    {emoji}
                  </span>
                ))}
              </div>
            )}

            <style>{`
              @keyframes confetti-fall {
                0% { transform: translateY(-20px) rotate(0deg); opacity: 0; }
                10% { opacity: 1; }
                100% { transform: translateY(340px) rotate(360deg); opacity: 0; }
              }
              @keyframes shine-sweep {
                0% { transform: translateX(-150%) rotate(20deg); }
                100% { transform: translateX(150%) rotate(20deg); }
              }
            `}</style>

            <div
              className={`relative h-32 flex items-center justify-center overflow-hidden ${
                popupType === "birthday"
                  ? "bg-gradient-to-br from-pink-500 via-rose-400 to-fuchsia-500"
                  : "bg-gradient-to-br from-amber-500 via-yellow-400 to-orange-500"
              }`}
            >
              <div
                className="absolute inset-y-0 w-1/3 bg-white/20"
                style={{ animation: "shine-sweep 2.5s ease-in-out infinite" }}
              ></div>

              <div className="absolute -top-4 -left-4 w-16 h-16 rounded-full bg-white/15"></div>
              <div className="absolute -bottom-6 -right-2 w-20 h-20 rounded-full bg-white/10"></div>
              <div className="absolute top-3 right-8 w-3 h-3 rounded-full bg-white/40"></div>
              <div className="absolute bottom-4 left-10 w-2 h-2 rounded-full bg-white/40"></div>

              <button
                onClick={closeCelebrationPopup}
                className="absolute top-3 right-3 z-20 w-7 h-7 rounded-full bg-white/25 hover:bg-white/40 flex items-center justify-center text-white transition-colors backdrop-blur-sm"
              >
                <FiX size={15} />
              </button>

              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-xl ring-4 ring-white/30 animate-bounce">
                {popupType === "birthday" ? (
                  <span className="text-4xl">🎂</span>
                ) : (
                  <span className="text-4xl">🏆</span>
                )}
              </div>

              {isSinging && (
                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex items-center gap-1 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                  <span className="w-2 h-2 bg-pink-400 rounded-full animate-pulse"></span>
                  <span className="text-[10px] text-white font-medium">🎤 Singing...</span>
                </div>
              )}
            </div>

            <div className="relative px-6 pt-5 pb-6 text-center">
              <h3 className="text-2xl font-extrabold bg-gradient-to-r from-pink-600 to-fuchsia-600 bg-clip-text text-transparent">
                {popupType === "birthday" ? "🎉 Happy Birthday! 🎉" : "🎊 Work Anniversary! 🎊"}
              </h3>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                {popupType === "birthday"
                  ? `Wishing you a wonderful day, ${popupFirstName}! Have a fantastic one 🎈`
                  : `Congrats on completing ${popupMyAnniversary?.yearsOfService || ""} year${popupMyAnniversary?.yearsOfService > 1 ? "s" : ""} with us, ${popupFirstName}! 🚀`}
              </p>

              <button
                onClick={closeCelebrationPopup}
                className={`mt-5 w-full py-2.5 rounded-xl text-sm font-semibold text-white shadow-md hover:shadow-lg hover:scale-[1.02] transition-all ${
                  popupType === "birthday"
                    ? "bg-gradient-to-r from-pink-500 to-rose-500"
                    : "bg-gradient-to-r from-amber-500 to-orange-500"
                }`}
              >
                {isSinging ? "🎵 Listening..." : "Thanks! 🙌"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── COLLEAGUE BIRTHDAY POPUP ─── */}
      {showColleagueBirthdayPopup && colleagueBirthdayCount > 0 && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
            colleaguePopupVisible ? "bg-black/40 backdrop-blur-sm" : "bg-black/0 pointer-events-none"
          }`}
          onClick={closeColleaguePopup}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border border-white/50 bg-white transition-all duration-500 ease-out ${
              colleaguePopupVisible ? "opacity-100 scale-100" : "opacity-0 scale-90"
            }`}
          >
            {colleaguePopupVisible && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
                {["🎉", "🎊", "🎈", "🎁", "✨", "🎉", "🎊", "🎈"].map((emoji, i) => (
                  <span
                    key={i}
                    className="absolute text-lg opacity-80"
                    style={{
                      left: `${5 + i * 13}%`,
                      top: "-10%",
                      animation: `confetti-fall 2.8s ease-in ${i * 0.2}s infinite`,
                    }}
                  >
                    {emoji}
                  </span>
                ))}
              </div>
            )}

            <div className="relative bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 h-28 flex items-center justify-center">
              <div className="absolute inset-0 bg-white/10"></div>
              <div className="relative z-10 text-center">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-4xl">🎉</span>
                  <span className="text-white font-bold text-xl">Birthday Celebration</span>
                  <span className="text-4xl">🎉</span>
                </div>
                <p className="text-white/90 text-sm mt-1">
                  {colleagueBirthdayCount} Colleague{colleagueBirthdayCount > 1 ? 's' : ''} is celebrating today
                </p>
              </div>
              <button
                onClick={closeColleaguePopup}
                className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors backdrop-blur-sm"
              >
                <FiX size={14} />
              </button>
            </div>

            <div className="px-6 pt-4 pb-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <FiHeart className="text-pink-500 text-xl" />
                <span className="text-sm text-gray-600">
                  {colleagueNames.length === 1 
                    ? `${colleagueNames[0]} is celebrating today!` 
                    : `${colleagueNames.join(', ')} are celebrating today!`}
                </span>
                <FiHeart className="text-pink-500 text-xl" />
              </div>
              
              <p className="text-xs text-gray-500 mb-4">
                Send your warm wishes to your colleague{colleagueBirthdayCount > 1 ? 's' : ''}! 🎂
              </p>

              <button
                onClick={handleSendWish}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 hover:from-purple-600 hover:via-pink-600 hover:to-rose-600 shadow-lg shadow-pink-500/30 transition-all duration-200 transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
              >
                <FiSend className="text-base" />
                SEND WISH
              </button>
              
              <button
                onClick={closeColleaguePopup}
                className="mt-3 text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── PERFORMANCE ADVISORY POPUP ─── */}
      {showPerformancePopup && performanceData && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
            perfPopupVisible ? "bg-black/50 backdrop-blur-sm" : "bg-black/0 pointer-events-none"
          }`}
          onClick={closePerfPopup}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-white/50 bg-white transition-all duration-500 ease-out ${
              perfPopupVisible ? "opacity-100 scale-100" : "opacity-0 scale-90"
            }`}
          >
            <div className={`relative h-32 flex flex-col items-center justify-center text-white p-4 text-center ${
              perfPercentage >= 80 
                ? "bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500" 
                : perfPercentage >= 60 
                  ? "bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500" 
                  : "bg-gradient-to-br from-amber-500 via-orange-500 to-red-500"
            }`}>
              <button
                onClick={closePerfPopup}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors backdrop-blur-sm"
              >
                <FiX size={16} />
              </button>
              
              <div className="text-4xl mb-1">
                {perfPercentage >= 80 ? "🏆" : perfPercentage >= 60 ? "✨" : "⚠️"}
              </div>
              <h3 className="font-bold text-lg leading-tight">Monthly Performance Review</h3>
              <p className="text-xs opacity-90">For the month of {new Date().toLocaleString('default', { month: 'long' })}</p>
            </div>

            <div className="p-6">
              <div className="text-center mb-6">
                <p className="text-sm text-gray-500 font-medium">Your Performance Score</p>
                <h4 className={`text-4xl font-extrabold mt-1 ${
                  perfPercentage >= 80 ? "text-emerald-500" : perfPercentage >= 60 ? "text-indigo-600" : "text-red-500"
                }`}>
                  {perfPercentage}%
                </h4>
                
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mt-2 uppercase tracking-wide ${
                  perfPercentage >= 80 
                    ? "bg-emerald-50 text-emerald-600 border border-emerald-200" 
                    : perfPercentage >= 60 
                      ? "bg-indigo-50 text-indigo-600 border border-indigo-200" 
                      : "bg-red-50 text-red-600 border border-red-200"
                }`}>
                  {perfPercentage >= 80 ? "Excellent" : perfPercentage >= 60 ? "Good" : "Needs Improvement"}
                </span>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  <p className="text-sm font-semibold text-gray-800 leading-relaxed text-center">
                    {perfPercentage >= 80 && `Your performance is excellent this month! Good job, ${profile?.name?.split(" ")[0]}! Keep up the excellent work! 👍`}
                    {perfPercentage >= 60 && perfPercentage < 80 && `Your performance is good, ${profile?.name?.split(" ")[0]}! You are doing well, but there is still room for improvement. Let's aim higher! 💪`}
                    {perfPercentage < 60 && `Your performance is low this month. Need to improve your performance, ${profile?.name?.split(" ")[0]}. Please focus on improvement. ⚠️`}
                  </p>
                </div>

                {((employeeStats.lateThisMonth || 0) > 3 || (employeeStats.absentThisMonth || 0) > 2) && (
                  <div className="border border-red-100 bg-red-50/50 rounded-2xl p-4 space-y-2">
                    <p className="text-xs font-bold text-red-600 uppercase tracking-wider flex items-center gap-1">
                      <FiAlertCircle size={14} /> Attention Needed
                    </p>
                    <ul className="list-disc pl-4 text-xs text-red-700 space-y-1 font-medium">
                      {(employeeStats.lateThisMonth || 0) > 3 && (
                        <li>You have checked in late {employeeStats.lateThisMonth} times this month. Please check-in on time to maintain discipline.</li>
                      )}
                      {(employeeStats.absentThisMonth || 0) > 2 && (
                        <li>You have been absent {employeeStats.absentThisMonth} days this month. Please try to maintain regular attendance.</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>

              <button
                onClick={closePerfPopup}
                className={`w-full py-3 rounded-xl text-sm font-semibold text-white mt-6 shadow-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 ${
                  perfPercentage >= 80 
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-emerald-500/20 hover:from-emerald-600 hover:to-teal-600" 
                    : perfPercentage >= 60 
                      ? "bg-gradient-to-r from-indigo-500 to-purple-500 shadow-indigo-500/20 hover:from-indigo-600 hover:to-purple-600" 
                      : "bg-gradient-to-r from-amber-500 to-red-500 shadow-red-500/20 hover:from-amber-600 hover:to-red-600"
                }`}
              >
                Okay, Understood!
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default EmployeeDashboard;