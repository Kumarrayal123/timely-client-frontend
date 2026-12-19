import React, { useEffect, useState, useCallback } from "react";
import Prescription from "../Components/Prescription.jsx";
import Bill from "../Components/Bill.jsx";
import api from "../utils/api";
import {
  FiUser,
  FiFileText,
  FiCreditCard,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiRefreshCw,
} from "react-icons/fi";

const formatDateTime = (d) => {
  if (!d) return "—";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return "—";
  return dt.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function OpSettings() {
  const clientId =
    localStorage.getItem("clientId") ||
    new URLSearchParams(window.location.search).get("clientId") ||
    "";

  const [activeSection, setActiveSection] = useState("profile"); // profile | prescription | bill

  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profile, setProfile] = useState(null);

  const fetchProfile = useCallback(async () => {
    if (!clientId) {
      setProfileError("Client ID missing — please log in again.");
      return;
    }
    setProfileLoading(true);
    setProfileError("");
    try {
      const res = await api.get(
        `/clients/myprofile/${encodeURIComponent(clientId)}`,
        { headers: { "x-client-id": clientId } }
      );
      const body = res.data || {};
      if (!body.success) {
        setProfileError(body.message || "Failed to load profile");
        setProfile(null);
      } else {
        setProfile(body.data || null);
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
      setProfileError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load profile"
      );
    } finally {
      setProfileLoading(false);
    }
  }, [clientId]);

  // Profile section active ho to API call karo
  useEffect(() => {
    if (activeSection === "profile" && !profile && !profileLoading) {
      fetchProfile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  return (
    <div className="min-h-screen bg-slate-50 p-2 sm:p-4 lg:p-6">
      <div className="w-full space-y-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Settings</h1>
        </div>

        {/* Section tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
          <SectionTab
            active={activeSection === "profile"}
            onClick={() => setActiveSection("profile")}
            icon={<FiUser className="w-4 h-4" />}
            label="Profile"
          />
          <SectionTab
            active={activeSection === "prescription"}
            onClick={() => setActiveSection("prescription")}
            icon={<FiFileText className="w-4 h-4" />}
            label="Prescription"
          />
          <SectionTab
            active={activeSection === "bill"}
            onClick={() => setActiveSection("bill")}
            icon={<FiCreditCard className="w-4 h-4" />}
            label="Bill"
          />
        </div>

        {/* PROFILE SECTION */}
        {activeSection === "profile" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                <h2 className="text-base font-bold text-slate-800">My Profile</h2>
              </div>
              <button
                onClick={fetchProfile}
                disabled={profileLoading}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 disabled:opacity-50"
              >
                <FiRefreshCw
                  className={`w-3.5 h-3.5 ${profileLoading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>

            {profileLoading && !profile ? (
              <div className="py-12 flex flex-col items-center gap-3">
                <div className="h-9 w-9 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
                <p className="text-sm text-slate-500">Loading profile…</p>
              </div>
            ) : profileError ? (
              <div className="py-10 text-center">
                <FiXCircle className="w-9 h-9 text-red-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 mb-1">
                  Unable to load profile
                </p>
                <p className="text-xs text-slate-500 mb-4">{profileError}</p>
                <button
                  onClick={fetchProfile}
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Retry
                </button>
              </div>
            ) : profile ? (
              <div className="space-y-5">
                {/* Profile header */}
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="h-16 w-16 rounded-full bg-indigo-600 text-white flex items-center justify-center text-2xl font-extrabold">
                    {(profile.name || "C").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-lg font-bold text-slate-800">
                      {profile.name || "—"}
                    </div>
                    <div className="text-xs text-slate-500">
                      Client ID:{" "}
                      <span className="font-semibold text-slate-700">
                        {profile.clientId || "—"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full ${
                          String(profile.status).toLowerCase() === "approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {profile.status || "—"}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full ${
                          profile.isOnboarded
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {profile.isOnboarded ? "Onboarded" : "Not Onboarded"}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full ${
                          String(profile.paymentStatus).toLowerCase() === "paid"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        Payment: {profile.paymentStatus || "—"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Profile details grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                  <ProfileRow
                    icon={<FiUser className="w-4 h-4" />}
                    label="Name"
                    value={profile.name}
                  />
                  <ProfileRow
                    icon={<FiMail className="w-4 h-4" />}
                    label="Email"
                    value={profile.email}
                  />
                  <ProfileRow
                    icon={<FiPhone className="w-4 h-4" />}
                    label="Mobile"
                    value={profile.mobile}
                  />
                  <ProfileRow
                    icon={<FiMapPin className="w-4 h-4" />}
                    label="Company / Clinic"
                    value={profile.companyName}
                  />
                  <ProfileRow
                    icon={<FiMapPin className="w-4 h-4" />}
                    label="City"
                    value={profile.city}
                  />
                  <ProfileRow
                    icon={<FiCheckCircle className="w-4 h-4" />}
                    label="Status"
                    value={profile.status}
                  />
                  <ProfileRow
                    icon={<FiCreditCard className="w-4 h-4" />}
                    label="Payment Status"
                    value={profile.paymentStatus}
                  />
                  <ProfileRow
                    icon={<FiClock className="w-4 h-4" />}
                    label="Joined"
                    value={formatDateTime(profile.createdAt)}
                  />
                  <ProfileRow
                    icon={<FiClock className="w-4 h-4" />}
                    label="Last Login"
                    value={formatDateTime(profile.lastLogin)}
                  />
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* PRESCRIPTION SECTION */}
        {activeSection === "prescription" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center">
            <FiFileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h2 className="text-lg font-bold text-slate-800">Prescription</h2>
            <p className="text-sm text-slate-500 mt-1">
              Coming Soon — prescription settings will be available here shortly.
            </p>
          </div>
        )}

        {/* BILL SECTION */}
        {activeSection === "bill" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center">
            <FiCreditCard className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h2 className="text-lg font-bold text-slate-800">Bill</h2>
            <p className="text-sm text-slate-500 mt-1">
              Coming Soon — bill settings will be available here shortly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- small sub-components ---------- */

function SectionTab({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${
        active
          ? "border-indigo-600 text-indigo-700"
          : "border-transparent text-slate-500 hover:text-slate-700"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ProfileRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50">
      <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase text-slate-400">
          {label}
        </div>
        <div className="text-sm font-semibold text-slate-800 break-words">
          {value || "—"}
        </div>
      </div>
    </div>
  );
}

export default OpSettings;