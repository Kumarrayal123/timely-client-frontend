import React, { useEffect, useState, useCallback } from "react";
import Prescription from "../Components/Prescription.jsx";
import Bill from "../Components/Bill.jsx";
import api from "../utils/api";
import billLogoDefault from "../Images/Timelyhealth logo.png";
import billStampDefault from "../Images/company-stamp-1780465131172.png";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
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
  FiUploadCloud,
  FiEdit3,
  FiDownload,
  FiTrash2,
  FiPlus,
  FiEye,
  FiX,
  FiLock,
  FiExternalLink,
  FiSave,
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

/* ---------- standalone helpers ---------- */

const printHtmlUrl = (url) => {
  if (!url) return;
  const win = window.open(url, "_blank");
  if (win) {
    win.onload = () => {
      setTimeout(() => {
        win.focus();
        win.print();
      }, 200);
    };
  }
};

const downloadHtmlFile = (html, name) => {
  if (!html) return;
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(name || "prescription")
    .replace(/\s+/g, "-")
    .toLowerCase()}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* ---------- CUSTOM DOC API (prescription / bill PDF save) ---------- */

// Backend base: https://clientapi.timelyhealth.ai/api/customdoc  (api util ka baseURL = .../api)
const CUSTOMDOC_BASE = "/customdoc";
const API_ORIGIN = String(
  (api && api.defaults && api.defaults.baseURL) || "https://clientapi.timelyhealth.ai/api"
).replace(/\/api\/?$/, "");

// DB me saved pdfPath (/uploads/...) ko full URL banao
const customDocFileUrl = (p) => {
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  return `${API_ORIGIN}${p.startsWith("/") ? "" : "/"}${p}`;
};

const customDocHeaders = (clientId) => ({
  "Content-Type": "multipart/form-data",
  "x-client-id": clientId,
});

// server document -> table / modal me use hone wala item
const mapCustomDoc = (d) => ({
  id: d._id,
  clinicName: d.title || "",
  companyName: d.title || "",
  design: d.design || "classic",
  pdfPath: d.pdfPath || "",
  config: d.config || null,
  createdAt: d.createdAt,
  updatedAt: d.updatedAt,
});

const customDocFileName = (name, suffix) =>
  `${String(name || "document")
    .replace(/[^a-zA-Z0-9 _-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase() || "document"}-${suffix}.pdf`;

// logo / stamp ko config me save karte waqt chhota rakho (default image ka sirf marker)
const CUSTOMDOC_DEFAULT_IMG = "__default__";
const slimImage = (value, def) => {
  if (!value) return "";
  if (value === def) return CUSTOMDOC_DEFAULT_IMG;
  if (String(value).length > 2000000) return ""; // bahut badi image config me save nahi hogi
  return value;
};
const unslimImage = (value, def) =>
  value === CUSTOMDOC_DEFAULT_IMG ? def : value || "";

// HTML (prescription / bill) ko PDF blob me badlo — har page ek PDF page banta hai
const MM_TO_PX = 96 / 25.4;
const htmlToPdfBlob = async (html, pageSelector, pageHmm) => {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.cssText =
    "position:fixed; left:-10000px; top:0; width:210mm; height:300mm; border:0;";
  document.body.appendChild(iframe);
  try {
    await new Promise((resolve) => {
      iframe.onload = resolve;
      iframe.srcdoc = html;
    });
    const doc = iframe.contentDocument;
    try {
      await doc.fonts.ready;
    } catch {
      /* ignore */
    }
    await Promise.all(
      Array.from(doc.images).map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((r) => {
              img.onload = r;
              img.onerror = r;
            })
      )
    );
    iframe.style.height =
      Math.max(doc.documentElement.scrollHeight, 300 * MM_TO_PX) + "px";

    const pages = Array.from(doc.querySelectorAll(pageSelector));
    if (!pages.length) throw new Error("No page found for PDF.");

    const orientation = pageHmm > 210 ? "portrait" : "landscape";
    const pdf = new jsPDF({
      unit: "mm",
      format: [210, pageHmm],
      orientation,
    });
    for (let i = 0; i < pages.length; i += 1) {
      const canvas = await html2canvas(pages[i], {
        scale: 2,
        useCORS: false,
        backgroundColor: "#ffffff",
        logging: false,
      });
      if (i > 0) pdf.addPage([210, pageHmm], orientation);
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 210, pageHmm);
    }
    return pdf.output("blob");
  } finally {
    iframe.remove();
  }
};

function OpSettings() {
  const clientId = (() => {
    const ls = localStorage.getItem("clientId");
    if (ls && ls !== "null" && ls !== "undefined" && ls.trim()) return ls.trim();
    const qp = new URLSearchParams(window.location.search).get("clientId");
    if (qp && qp.trim()) return qp.trim();
    return "";
  })();

  const [activeSection, setActiveSection] = useState("profile");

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
        err.response?.data?.message || err.message || "Failed to load profile"
      );
    } finally {
      setProfileLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    if (activeSection === "profile" && !profile && !profileLoading) {
      fetchProfile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  return (
    <div className="min-h-screen bg-slate-50 p-2 sm:p-4 lg:p-6">
      <div className="w-full space-y-4">
        <div></div>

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

        {activeSection === "profile" && (
          <>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  <h2 className="text-base font-bold text-slate-800">My Profile</h2>
                </div>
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

            {/* ============================================= */}
            {/* PAYMENT GATEWAY SECTION (Razorpay) */}
            {/* ============================================= */}
            <PaymentGatewaySection clientId={clientId} />
          </>
        )}

        {activeSection === "prescription" && (
          <PrescriptionSettingsPanel clientId={clientId} />
        )}

        {activeSection === "bill" && <BillSettingsPanel clientId={clientId} />}
      </div>
    </div>
  );
}

/* ---------- SECTION TAB ---------- */

function SectionTab({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
        active
          ? "border-indigo-600 text-indigo-600"
          : "border-transparent text-slate-500 hover:text-slate-700"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

/* ---------- PROFILE ROW ---------- */

function ProfileRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50/60 border border-slate-100">
      <div className="mt-0.5 text-slate-400">{icon}</div>
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </div>
        <div className="text-sm font-semibold text-slate-800 break-words">
          {value || "—"}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   PAYMENT GATEWAY SECTION (Razorpay)
   ============================================================ */

function PaymentGatewaySection({ clientId }) {
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [hasGateway, setHasGateway] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showKeySecret, setShowKeySecret] = useState(false);
  const [showView, setShowView] = useState(false);
  const [viewShowPassword, setViewShowPassword] = useState(false);
  const [viewShowSecret, setViewShowSecret] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
    keyId: "",
    keySecret: "",
  });

  // Load existing gateway details (if any)
  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get(
          `/clients/payment-gateway/${encodeURIComponent(clientId)}`,
          { headers: { "x-client-id": clientId } }
        );
        const body = res.data || {};
        if (!cancelled && body.success && body.data) {
          setHasGateway(true);
          setForm({
            email: body.data.email || "",
            password: body.data.password || "",
            keyId: body.data.keyId || "",
            keySecret: body.data.keySecret || "",
          });
        }
      } catch {
        // No gateway saved yet — ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  const handleChange = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
    setMessage("");
    setError("");
  };

  const handleSave = async () => {
    if (!clientId) {
      setError("Client ID missing — please log in again.");
      return;
    }
    if (!form.email.trim() || !form.keyId.trim() || !form.keySecret.trim()) {
      setError("Please fill in Email, Key ID and Key Secret.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await api.post(
        `/clients/payment-gateway`,
        {
          clientId,
          gateway: "razorpay",
          email: form.email.trim(),
          password: form.password,
          keyId: form.keyId.trim(),
          keySecret: form.keySecret.trim(),
        },
        { headers: { "x-client-id": clientId } }
      );
      setHasGateway(true);
      setMessage("Razorpay details saved successfully.");
      setShowForm(false);
      setShowView(false);
    } catch (err) {
      console.error("Save gateway error:", err);
      setError(
        err.response?.data?.message || err.message || "Failed to save details."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <h2 className="text-base font-bold text-slate-800">
            Payment Gateway
          </h2>
        </div>
        {hasGateway && !showForm && (
          <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-700">
            Connected
          </span>
        )}
      </div>

      {!hasGateway && !showForm ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 text-center space-y-3">
          <FiCreditCard className="w-10 h-10 text-indigo-500 mx-auto" />
          <div>
            <div className="text-sm font-bold text-slate-800">
              Do you have a Razorpay account?
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              To accept online payments, connect your Razorpay account by
              entering your account details below. If you do not have an account
              yet, you can create one for free in a few minutes.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            >
              <FiLock className="w-3.5 h-3.5" />
              I have a Razorpay account
            </button>
            <a
              href="https://dashboard.razorpay.com/signup"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100"
            >
              <FiExternalLink className="w-3.5 h-3.5" />
              Create Razorpay Account
            </a>
          </div>
          <p className="text-[11px] text-slate-400 pt-1">
            No account yet? Click "Create Razorpay Account" to sign up on the
            official Razorpay website.
          </p>
        </div>
      ) : null}

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-xs font-bold uppercase text-slate-500">
              Razorpay Account Details
            </div>
            <button
              onClick={() => {
                setShowForm(false);
                setError("");
                setMessage("");
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-700"
            >
              ← Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Razorpay Email *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Razorpay Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 pr-10 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <FiEye className="w-4 h-4" />
                  ) : (
                    <FiLock className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Key ID *
              </label>
              <input
                type="text"
                value={form.keyId}
                onChange={(e) => handleChange("keyId", e.target.value)}
                placeholder="rzp_live_xxxxxxxxxx"
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Key Secret *
              </label>
              <div className="relative">
                <input
                  type={showKeySecret ? "text" : "password"}
                  value={form.keySecret}
                  onChange={(e) => handleChange("keySecret", e.target.value)}
                  placeholder="xxxxxxxxxxxxxxxxxxxxxxxx"
                  className="w-full px-3 py-2.5 pr-10 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowKeySecret((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showKeySecret ? (
                    <FiEye className="w-4 h-4" />
                  ) : (
                    <FiLock className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            You can find your Key ID and Key Secret inside your Razorpay
            dashboard under{" "}
            <span className="font-semibold text-slate-700">
              Settings → API Keys
            </span>
            .
          </p>

          {error && (
            <div className="flex items-center gap-2 text-xs font-semibold text-red-600">
              <FiXCircle className="w-4 h-4" />
              {error}
            </div>
          )}
          {message && (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
              <FiCheckCircle className="w-4 h-4" />
              {message}
            </div>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
            >
              {saving ? (
                <>
                  <FiRefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <FiSave className="w-3.5 h-3.5" />
                  Save Details
                </>
              )}
            </button>
            <a
              href="https://dashboard.razorpay.com/signup"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100"
            >
              <FiExternalLink className="w-3.5 h-3.5" />
              Create Razorpay Account
            </a>
          </div>
        </div>
      )}

      {hasGateway && !showForm && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-xs text-slate-600">
              Razorpay account is connected. You can update the details anytime.
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowView((p) => !p)}
                title="View"
                aria-label="View"
                className={`p-2 rounded-lg border transition-colors ${
                  showView
                    ? "text-white bg-indigo-600 border-indigo-600"
                    : "text-indigo-700 bg-indigo-50 border-indigo-200 hover:bg-indigo-100"
                }`}
              >
                <FiEye className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowView(false);
                  setShowForm(true);
                }}
                title="Edit"
                aria-label="Edit"
                className="p-2 rounded-lg text-amber-600 bg-amber-50 border border-amber-200 hover:bg-amber-100"
              >
                <FiEdit3 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {showView && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200">
              <ViewDetail label="Razorpay Email" value={form.email} />
              <ViewDetail label="Key ID" value={form.keyId} />
              <ViewDetail
                label="Razorpay Password"
                value={form.password}
                secret
                revealed={viewShowPassword}
                onToggle={() => setViewShowPassword((p) => !p)}
              />
              <ViewDetail
                label="Key Secret"
                value={form.keySecret}
                secret
                revealed={viewShowSecret}
                onToggle={() => setViewShowSecret((p) => !p)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ViewDetail({ label, value, secret, revealed, onToggle }) {
  const shown = !secret || revealed ? value || "—" : value ? "••••••••••" : "—";
  return (
    <div className="p-3 rounded-xl bg-white border border-slate-200">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div className="flex items-center justify-between gap-2 mt-0.5">
        <div className="text-sm font-semibold text-slate-800 break-all">{shown}</div>
        {secret && value ? (
          <button
            type="button"
            onClick={onToggle}
            className="text-slate-400 hover:text-slate-600 flex-shrink-0"
          >
            {revealed ? <FiLock className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- PRESCRIPTION SETTINGS PANEL ---------- */

function PrescriptionSettingsPanel({ clientId }) {
  const [mode, setMode] = useState(null);
  const [savedList, setSavedList] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [viewingItem, setViewingItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  // server se saved prescriptions lao
  const loadSaved = useCallback(async () => {
    if (!clientId) {
      setListError("Client ID missing — please log in again.");
      return;
    }
    setListLoading(true);
    setListError("");
    try {
      const res = await api.get(
        `${CUSTOMDOC_BASE}/custom-prescriptions/${encodeURIComponent(clientId)}`,
        { headers: { "x-client-id": clientId } }
      );
      const rows = Array.isArray(res.data?.data) ? res.data.data : [];
      setSavedList(rows.map(mapCustomDoc));
    } catch (err) {
      console.error("Saved prescriptions fetch error:", err);
      setListError(
        err.response?.data?.message || err.message || "Failed to load saved prescriptions"
      );
    } finally {
      setListLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleEditFromTable = (item) => {
    setEditingItem(item);
    setMode("design");
  };

  const handleDeleteFromTable = async (id) => {
    if (!window.confirm("Delete this prescription?")) return;
    try {
      await api.delete(
        `${CUSTOMDOC_BASE}/custom-prescriptions/${encodeURIComponent(clientId)}/${id}`,
        { headers: { "x-client-id": clientId } }
      );
      setSavedList((prev) => prev.filter((item) => item.id !== id));
      setViewingItem((curr) => (curr && curr.id === id ? null : curr));
      setEditingItem((curr) => (curr && curr.id === id ? null : curr));
    } catch (err) {
      console.error("Delete prescription error:", err);
      setListError(
        err.response?.data?.message || err.message || "Delete failed"
      );
    }
  };

  const handleBackToOptions = () => {
    setMode(null);
    setEditingItem(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <h2 className="text-base font-bold text-slate-800">
            Prescription Settings
          </h2>
        </div>
        {mode && (
          <button
            onClick={handleBackToOptions}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700"
          >
            ← Back
          </button>
        )}
      </div>

      {!mode && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <OptionCard
            icon={<FiUploadCloud className="w-6 h-6" />}
            title="Upload Real Prescription PDF"
            desc="Upload your existing prescription PDF and keep it saved."
            onClick={() => setMode("upload")}
          />
          <OptionCard
            icon={<FiEdit3 className="w-6 h-6" />}
            title="Design Prescription PDF"
            desc="Fill clinic details, logo, doctors and address, then generate the prescription."
            onClick={() => setMode("design")}
          />
        </div>
      )}

      {mode === "upload" && <UploadPrescriptionPanel />}

      {mode === "design" && (
        <DesignPrescriptionPanel
          key={editingItem ? `edit-${editingItem.id}` : "new"}
          clientId={clientId}
          savedList={savedList}
          setSavedList={setSavedList}
          editingItem={editingItem}
          clearEditingItem={() => setEditingItem(null)}
        />
      )}

      {listLoading && (
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
          <FiRefreshCw className="w-3.5 h-3.5 animate-spin" />
          Loading saved prescriptions…
        </div>
      )}
      {listError && (
        <div className="flex items-center gap-2 text-xs font-semibold text-red-600">
          <FiXCircle className="w-4 h-4" />
          {listError}
          <button
            onClick={loadSaved}
            className="underline text-indigo-600 hover:text-indigo-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* ALWAYS VISIBLE: Saved Prescriptions Table (with empty state) */}
      <SavedPrescriptionsTable
        items={savedList}
        onView={setViewingItem}
        onEdit={handleEditFromTable}
        onDelete={handleDeleteFromTable}
      />

      {viewingItem && (
        <PrescriptionViewModal
          item={viewingItem}
          onClose={() => setViewingItem(null)}
        />
      )}
    </div>
  );
}

/* ---------- SAVED PRESCRIPTIONS TABLE (always visible) ---------- */

function SavedPrescriptionsTable({ items, onView, onEdit, onDelete }) {
  return (
    <div className="rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <span className="text-xs font-bold uppercase text-slate-500">
          Saved Prescriptions
        </span>
        <span className="text-[11px] font-semibold text-slate-500">
          {items.length} {items.length === 1 ? "item" : "items"}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-10 px-4 text-center">
          <FiFileText className="w-9 h-9 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-600">
            No saved prescriptions yet
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Design a prescription and click "Create / Save Prescription" to see
            it listed here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs">
              <tr>
                <th className="text-left px-4 py-2">Clinic Name</th>
                <th className="text-left px-4 py-2">Design</th>
                <th className="text-left px-4 py-2">Created</th>
                <th className="text-right px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-2 font-semibold text-slate-800">
                    {item.clinicName || "—"}
                  </td>
                  <td className="px-4 py-2 text-slate-600 capitalize">
                    {item.design === "modern"
                      ? "Modern Split"
                      : "Classic Clinic"}
                  </td>
                  <td className="px-4 py-2 text-slate-500 text-xs">
                    {formatDateTime(item.createdAt)}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onView(item)}
                        title="View"
                        className="p-1.5 rounded-lg text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                      >
                        <FiEye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(item)}
                        title="Edit"
                        className="p-1.5 rounded-lg text-amber-600 bg-amber-50 hover:bg-amber-100"
                      >
                        <FiEdit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(item.id)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-red-600 bg-red-50 hover:bg-red-100"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function OptionCard({ icon, title, desc, onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-left p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-indigo-50 hover:border-indigo-300 transition-all group"
    >
      <div className="h-11 w-11 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
        {icon}
      </div>
      <div className="text-sm font-bold text-slate-800">{title}</div>
      <div className="text-xs text-slate-500 mt-1">{desc}</div>
    </button>
  );
}

/* ---------- UPLOAD REAL PRESCRIPTION PDF ---------- */

function UploadPrescriptionPanel() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    setMessage("");
    setError("");
    if (!f) return;
    if (f.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreviewUrl(url);
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }
    setUploading(true);
    setError("");
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("prescription", file);
      await api.post("/clients/prescription/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage("Prescription PDF uploaded successfully.");
    } catch (err) {
      console.error("Upload error:", err);
      setError(
        err.response?.data?.message || err.message || "Upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setMessage("");
    setError("");
  };

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-slate-700">
        Upload Real Prescription PDF
      </div>

      {!file ? (
        <label className="flex flex-col items-center justify-center gap-2 p-10 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 cursor-pointer transition-colors">
          <FiUploadCloud className="w-8 h-8 text-indigo-500" />
          <span className="text-sm font-semibold text-slate-700">
            Click to select PDF
          </span>
          <span className="text-xs text-slate-500">
            Only .pdf files allowed
          </span>
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      ) : (
        <div className="rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center gap-2 min-w-0">
              <FiFileText className="w-4 h-4 text-indigo-600 flex-shrink-0" />
              <span className="text-xs font-semibold text-slate-700 truncate">
                {file.name}
              </span>
            </div>
            <button
              onClick={handleRemove}
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
            >
              <FiTrash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
          {previewUrl && (
            <iframe
              title="Prescription PDF Preview"
              src={previewUrl}
              className="w-full h-80 bg-white"
            />
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-xs font-semibold text-red-600">
          <FiXCircle className="w-4 h-4" />
          {error}
        </div>
      )}
      {message && (
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
          <FiCheckCircle className="w-4 h-4" />
          {message}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
        >
          {uploading ? (
            <>
              <FiRefreshCw className="w-3.5 h-3.5 animate-spin" />
              Uploading…
            </>
          ) : (
            <>
              <FiUploadCloud className="w-3.5 h-3.5" />
              Upload PDF
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ---------- PRESCRIPTION COLOUR OPTIONS ---------- */

const PRES_COLOR_DEFAULTS = {
  // Classic
  cAccent: "#2e8b9a",
  cName: "#16708a",
  cDocName: "#1d4ed8",
  cDocQual: "#111827",
  cDocRole: "#374151",
  cLabel: "#374151",
  cLine: "#6b7280",
  cRx: "#374151",
  cSign: "#16708a",
  cFooter: "#111827",
  // Modern
  mSideBg: "#0f172a",
  mSideText: "#ffffff",
  mSideAccent: "#93c5fd",
  mTitle: "#0f172a",
  mLabel: "#64748b",
  mLine: "#64748b",
  mFooterBg: "#f8fafc",
  mFooterText: "#475569",
};

const PRES_CLASSIC_COLOR_FIELDS = [
  ["cAccent", "Header / Divider / Footer Lines"],
  ["cName", "Clinic Name"],
  ["cDocName", "Doctor Name"],
  ["cDocQual", "Doctor Degree"],
  ["cDocRole", "Doctor Role"],
  ["cLabel", "Field Labels (Name, Date...)"],
  ["cLine", "Field Lines"],
  ["cRx", "Rx Symbol"],
  ["cSign", "Sign & Stamp Text"],
  ["cFooter", "Footer Text"],
];

const PRES_MODERN_COLOR_FIELDS = [
  ["mSideBg", "Sidebar Background"],
  ["mSideText", "Sidebar Text / Clinic & Doctor Name"],
  ["mSideAccent", "Sidebar Accent (degree, labels)"],
  ["mTitle", "Title / Rx / Header Line"],
  ["mLabel", "Patient Field Labels"],
  ["mLine", "Dotted Lines"],
  ["mFooterBg", "Footer Background"],
  ["mFooterText", "Footer Text"],
];

const presColors = (colors) => {
  const out = {};
  Object.keys(PRES_COLOR_DEFAULTS).forEach((k) => {
    const v = colors && colors[k];
    out[k] = /^#[0-9a-fA-F]{6}$/.test(String(v || "")) ? v : PRES_COLOR_DEFAULTS[k];
  });
  return out;
};

/* ---------- DESIGN PRESCRIPTION PDF (STEP FLOW) ---------- */

// saved item (config) se form dobara bharo
const hydratePresClinic = (item) => {
  const c = item?.config?.clinic || null;
  const base = {
    clinicName: item?.clinicName || "",
    clinicSubName: "",
    logoUrl: "", // ✅ default logo removed — only uploaded logo shows
    logoText: "",
    address: "",
    contact: "",
    signText: "Dr. Sign & Stamp",
  };
  const merged = { ...base, ...(c || {}) };
  // agar saved config me logoUrl hai to use karo, warna khali
  merged.logoUrl = c && "logoUrl" in c ? unslimImage(c.logoUrl, "") : "";
  merged.colors = { ...PRES_COLOR_DEFAULTS, ...((c && c.colors) || {}) };
  return merged;
};

function DesignPrescriptionPanel({
  clientId,
  savedList,
  setSavedList,
  editingItem,
  clearEditingItem,
}) {
  const [clinic, setClinic] = useState(() => hydratePresClinic(editingItem));

  const [doctors, setDoctors] = useState(() =>
    Array.isArray(editingItem?.config?.doctors) &&
    editingItem.config.doctors.length
      ? editingItem.config.doctors
      : [{ name: "", qual: "", role: "" }]
  );

  const [step, setStep] = useState("form");
  const [selectedDesign, setSelectedDesign] = useState(
    editingItem?.design || null
  );

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [generatedHtml, setGeneratedHtml] = useState("");
  const [error, setError] = useState("");
  const editingId = editingItem?.id || null;

  const updateClinic = (key, value) =>
    setClinic((p) => ({ ...p, [key]: value }));

  const handleLogoUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Only image files are allowed for the logo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateClinic("logoUrl", String(reader.result || ""));
      setError("");
    };
    reader.readAsDataURL(f);
  };

  const updateDoctor = (idx, key, value) =>
    setDoctors((p) =>
      p.map((d, i) => (i === idx ? { ...d, [key]: value } : d))
    );

  const addDoctor = () =>
    setDoctors((p) => [...p, { name: "", qual: "", role: "" }]);

  const removeDoctor = (idx) =>
    setDoctors((p) => p.filter((_, i) => i !== idx));

  const handleGenerateClick = () => {
    setError("");
    if (!clinic.clinicName.trim()) {
      setError("Please enter the clinic name.");
      return;
    }
    const validDoctors = doctors.filter((d) => d.name.trim());
    if (validDoctors.length === 0) {
      setError("Please enter at least 1 doctor name.");
      return;
    }
    setSelectedDesign(null);
    setGeneratedUrl("");
    setGeneratedHtml("");
    setStep("chooseDesign");
  };

  const handleChooseDesign = async (designKey) => {
    setError("");
    setGenerating(true);
    setGeneratedUrl("");
    setGeneratedHtml("");
    try {
      const validDoctors = doctors.filter((d) => d.name.trim());
      // logo ko base64 me badlo taaki saved / downloaded HTML me bhi dikhe
      const logoData = await billToDataUrl(clinic.logoUrl);
      const clinicForHtml = { ...clinic, logoUrl: logoData };
      const html =
        designKey === "modern"
          ? buildModernPrescriptionHtml(clinicForHtml, validDoctors)
          : buildClassicPrescriptionHtml(clinicForHtml, validDoctors);
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      setSelectedDesign(designKey);
      setGeneratedUrl(url);
      setGeneratedHtml(html);
      setStep("preview");
    } catch (err) {
      console.error("Generate error:", err);
      setError("Failed to generate the preview.");
    } finally {
      setGenerating(false);
    }
  };

  const handleBackToForm = () => {
    setStep("form");
    setSelectedDesign(null);
    setGeneratedUrl("");
    setGeneratedHtml("");
    setError("");
  };

  const handleBackToDesign = () => {
    setStep("chooseDesign");
    setGeneratedUrl("");
    setGeneratedHtml("");
    setError("");
  };

  // CREATE / SAVE -> PDF banao aur backend (multer) pe upload karo
  const handleCreateSave = async () => {
    if (!generatedHtml || saving) return;
    if (!clientId) {
      setError("Client ID missing — please log in again.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const pdfBlob = await htmlToPdfBlob(generatedHtml, ".page", 297);
      const fd = new FormData();
      fd.append("pdf", pdfBlob, customDocFileName(clinic.clinicName, "prescription"));
      fd.append("title", clinic.clinicName);
      fd.append("design", selectedDesign || "classic");
      fd.append(
        "config",
        JSON.stringify({
          clinic: {
            ...clinic,
            logoUrl: slimImage(clinic.logoUrl, ""),
          },
          doctors,
        })
      );

      let res;
      if (editingId) {
        const r = await fetch(
          `https://clientapi.timelyhealth.ai/api/customdoc/update-prescriptions/${editingId}`,
          {
            method: "PUT",
            headers: { "x-client-id": clientId },
            body: fd,
          }
        );
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.message || "Update failed");
        res = { data };
      } else {
        const r = await fetch(
          `https://clientapi.timelyhealth.ai/api/customdoc/custom-prescriptions/${encodeURIComponent(clientId)}`,
          {
            method: "POST",
            headers: { "x-client-id": clientId },
            body: fd,
          }
        );
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.message || "Save failed");
        res = { data };
      }

      const saved = mapCustomDoc(res.data?.data || {});
      if (editingId) {
        setSavedList((prev) => prev.map((i) => (i.id === editingId ? saved : i)));
        if (clearEditingItem) clearEditingItem();
      } else {
        setSavedList((prev) => [saved, ...prev]);
      }
      setStep("form");
      setSelectedDesign(null);
      setGeneratedUrl("");
      setGeneratedHtml("");
    } catch (err) {
      console.error("Save prescription error:", err);
      setError(
        err.response?.data?.message || err.message || "Failed to save prescription."
      );
    } finally {
      setSaving(false);
    }
  };

  /* ---------- STEP 1: FORM ---------- */
  if (step === "form") {
    return (
      <div className="space-y-4">
        <div className="text-sm font-semibold text-slate-700">
          Design Prescription PDF
        </div>
        <p className="text-xs text-slate-500">
          Fill in the clinic details, logo and doctors first. Then click Generate and choose a design.
        </p>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
          <div className="text-xs font-bold uppercase text-slate-500">
            Clinic Details
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <Field
              label="Clinic Name *"
              value={clinic.clinicName}
              onChange={(v) => updateClinic("clinicName", v)}
              placeholder="e.g. TIMELY HEALTH CLINIC"
            />
            <Field
              label="Clinic Sub Name"
              value={clinic.clinicSubName}
              onChange={(v) => updateClinic("clinicSubName", v)}
              placeholder="e.g. (SVV Clinic)"
            />
            <Field
              label="Sign & Stamp Text"
              value={clinic.signText}
              onChange={(v) => updateClinic("signText", v)}
              placeholder="e.g. Dr. Sign & Stamp"
            />
          </div>

          {/* ✅ Logo field — default bill logo removed, shows "Your Logo" placeholder */}
          <BillImageField
            label="Clinic Logo"
            value={clinic.logoUrl}
            defaultValue=""
            onChange={(v) => updateClinic("logoUrl", v)}
            onError={setError}
            hint="Upload your clinic logo. If no image is uploaded, the Default Logo Text below will be shown."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field
              label="Default Logo Text (if no image)"
              value={clinic.logoText}
              onChange={(v) => updateClinic("logoText", v)}
              placeholder="e.g. ✚"
            />
          </div>

          <Field
            label="Address"
            value={clinic.address}
            onChange={(v) => updateClinic("address", v)}
            placeholder="Full clinic address"
          />
          <Field
            label="Contact / Appointment"
            value={clinic.contact}
            onChange={(v) => updateClinic("contact", v)}
            placeholder="e.g. For appointments, contact: +91 ..."
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-xs font-bold uppercase text-slate-500">
              Colours (change the colour of each field)
            </div>
            <button
              onClick={() => updateClinic("colors", { ...PRES_COLOR_DEFAULTS })}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
            >
              <FiRefreshCw className="w-3 h-3" />
              Reset colours
            </button>
          </div>

          <div>
            <div className="text-[11px] font-bold text-indigo-600 mb-2">
              Classic Clinic Layout
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PRES_CLASSIC_COLOR_FIELDS.map(([key, label]) => (
                <BillColorField
                  key={key}
                  label={label}
                  value={clinic.colors?.[key] || PRES_COLOR_DEFAULTS[key]}
                  onChange={(v) =>
                    updateClinic("colors", { ...(clinic.colors || {}), [key]: v })
                  }
                />
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold text-indigo-600 mb-2">
              Modern Split Layout
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PRES_MODERN_COLOR_FIELDS.map(([key, label]) => (
                <BillColorField
                  key={key}
                  label={label}
                  value={clinic.colors?.[key] || PRES_COLOR_DEFAULTS[key]}
                  onChange={(v) =>
                    updateClinic("colors", { ...(clinic.colors || {}), [key]: v })
                  }
                />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold uppercase text-slate-500">
              Doctors
            </div>
            <button
              onClick={addDoctor}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100"
            >
              <FiPlus className="w-3 h-3" />
              Add Doctor
            </button>
          </div>

          <div className="space-y-3">
            {doctors.map((d, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-3 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500">
                    Doctor #{idx + 1}
                  </span>
                  {doctors.length > 1 && (
                    <button
                      onClick={() => removeDoctor(idx)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-700"
                    >
                      <FiTrash2 className="w-3 h-3" />
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field
                    label="Doctor Name *"
                    value={d.name}
                    onChange={(v) => updateDoctor(idx, "name", v)}
                    placeholder="e.g. Dr. VISHNU PRIYA D"
                  />
                  <Field
                    label="Degree / Qualification"
                    value={d.qual}
                    onChange={(v) => updateDoctor(idx, "qual", v)}
                    placeholder="e.g. MBBS, MD"
                  />
                  <Field
                    label="Role / Designation"
                    value={d.role}
                    onChange={(v) => updateDoctor(idx, "role", v)}
                    placeholder="e.g. Family Physician"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-xs font-semibold text-red-600">
            <FiXCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleGenerateClick}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
          >
            <FiFileText className="w-3.5 h-3.5" />
            Generate Prescription
          </button>
        </div>
      </div>
    );
  }

  /* ---------- STEP 2: CHOOSE DESIGN ---------- */
  if (step === "chooseDesign") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-sm font-semibold text-slate-700">
            Choose Prescription Design
          </div>
          <button
            onClick={handleBackToForm}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700"
          >
            ← Edit Details
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Choose a design below — the full prescription preview will appear.
        </p>

        {error && (
          <div className="flex items-center gap-2 text-xs font-semibold text-red-600">
            <FiXCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DesignCard
            title="Classic Clinic Layout"
            desc="Teal header, patient lines, left doctors list, right Rx, bottom footer — traditional clinic style."
            badge="Classic"
            selected={selectedDesign === "classic"}
            onClick={() => handleChooseDesign("classic")}
          />
          <DesignCard
            title="Modern Split Layout"
            desc="Dark left sidebar with clinic + doctors, right side patient card + dotted Rx area — modern split style."
            badge="Modern"
            selected={selectedDesign === "modern"}
            onClick={() => handleChooseDesign("modern")}
          />
        </div>
      </div>
    );
  }

  /* ---------- STEP 3: PREVIEW ---------- */
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-sm font-semibold text-slate-700">
          Prescription Preview
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleBackToDesign}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700"
          >
            ← Change Design
          </button>
          <button
            onClick={handleBackToForm}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700"
          >
            Edit Details
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={handleCreateSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-60"
        >
          {saving ? (
            <FiRefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FiCheckCircle className="w-3.5 h-3.5" />
          )}
          {saving
            ? "Saving PDF…"
            : editingId
            ? "Update Prescription"
            : "Create / Save Prescription"}
        </button>

        <button
          onClick={() => printHtmlUrl(generatedUrl)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100"
        >
          <FiDownload className="w-3.5 h-3.5" />
          Print / Save as PDF
        </button>
        <button
          onClick={() => downloadHtmlFile(generatedHtml, clinic.clinicName)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100"
        >
          <FiDownload className="w-3.5 h-3.5" />
          Download HTML
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs font-semibold text-red-600">
          <FiXCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {generating ? (
        <div className="py-12 flex flex-col items-center gap-3">
          <div className="h-9 w-9 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-500">Generating preview…</p>
        </div>
      ) : (
        generatedUrl && (
          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 p-4">
            <div className="px-1 pb-2 text-xs font-semibold text-slate-600">
              Prescription Preview (
              {selectedDesign === "modern" ? "Modern Split" : "Classic Clinic"})
            </div>
            <div className="w-full flex justify-center overflow-auto">
              <iframe
                title="Generated Prescription Preview"
                src={generatedUrl}
                className="bg-white shadow-lg border border-slate-300"
                style={{
                  width: "210mm",
                  height: "297mm",
                  transform: "scale(0.78)",
                  transformOrigin: "top center",
                  marginBottom: "-65mm",
                }}
              />
            </div>
          </div>
        )
      )}
    </div>
  );
}

/* ---------- VIEW MODAL WITH DOWNLOAD & PRINT ---------- */

function PrescriptionViewModal({ item, onClose }) {
  // config se HTML dobara banao (generate jaisa) — logo dataURL me taaki broken na dikhe
  const [htmlPreview, setHtmlPreview] = useState("");
  const pdfUrl = item.pdfPath ? customDocFileUrl(item.pdfPath) : "";

  useEffect(() => {
    let cancelled = false;
    let objectUrl = "";

    const build = async () => {
      try {
        const cfg = item?.config || null;
        if (!cfg) {
          if (!cancelled) setHtmlPreview("");
          return;
        }
        const clinic = hydratePresClinic(item);
        const doctors =
          Array.isArray(cfg.doctors) && cfg.doctors.length
            ? cfg.doctors
            : [{ name: "", qual: "", role: "" }];
        // logo ko data URL me convert — blob HTML me path nahi chalega
        const logoData = await billToDataUrl(clinic.logoUrl);
        const clinicForHtml = { ...clinic, logoUrl: logoData || "" };
        const designKey = item.design || "classic";
        const html =
          designKey === "modern"
            ? buildModernPrescriptionHtml(clinicForHtml, doctors)
            : buildClassicPrescriptionHtml(clinicForHtml, doctors);
        if (cancelled) return;
        objectUrl = URL.createObjectURL(new Blob([html], { type: "text/html" }));
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setHtmlPreview(objectUrl);
      } catch {
        if (!cancelled) setHtmlPreview("");
      }
    };

    setHtmlPreview("");
    build();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [item]);

  const url = htmlPreview || pdfUrl;
  const isPdf = !htmlPreview && !!pdfUrl;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-slate-200">
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-800 truncate">
              {item.clinicName || "Prescription"}
            </div>
            <div className="text-[11px] text-slate-500">
              {item.design === "modern"
                ? "Modern Split"
                : "Classic Clinic"}{" "}
              · {formatDateTime(item.createdAt)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isPdf ? (
              <>
                <a
                  href={pdfUrl}
                  download={customDocFileName(item.clinicName, "prescription")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100"
                >
                  <FiDownload className="w-3.5 h-3.5" />
                  Download PDF
                </a>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100"
                >
                  <FiEye className="w-3.5 h-3.5" />
                  Open / Print
                </a>
              </>
            ) : (
              <>
                {pdfUrl ? (
                  <a
                    href={pdfUrl}
                    download={customDocFileName(item.clinicName, "prescription")}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100"
                  >
                    <FiDownload className="w-3.5 h-3.5" />
                    Download PDF
                  </a>
                ) : null}
                <button
                  onClick={() => printHtmlUrl(url)}
                  className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100"
                >
                  <FiDownload className="w-3.5 h-3.5" />
                  Print / PDF
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              title="Close"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isPdf ? (
          <div className="flex-1 overflow-auto bg-slate-100 p-4">
            <iframe
              title="Saved Prescription PDF"
              src={url}
              className="w-full bg-white shadow-lg border border-slate-300"
              style={{ height: "75vh" }}
            />
          </div>
        ) : (
          <div className="flex-1 overflow-auto bg-slate-100 p-4 flex justify-center">
            <iframe
              title="Saved Prescription Preview"
              src={url}
              className="bg-white shadow-lg border border-slate-300"
              style={{
                width: "210mm",
                height: "297mm",
                transform: "scale(0.75)",
                transformOrigin: "top center",
                marginBottom: "-70mm",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function DesignCard({ title, desc, badge, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`text-left p-4 rounded-2xl border transition-all ${
        selected
          ? "border-indigo-500 bg-indigo-50"
          : "border-slate-200 bg-slate-50/50 hover:bg-indigo-50 hover:border-indigo-300"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="text-sm font-bold text-slate-800">{title}</div>
          {badge && (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-100 text-indigo-700">
              {badge}
            </span>
          )}
        </div>
        {selected && <FiCheckCircle className="w-4 h-4 text-indigo-600" />}
      </div>
      <div className="text-xs text-slate-500">{desc}</div>
    </button>
  );
}

/* ============================================================
   DESIGN 1: CLASSIC CLINIC LAYOUT
   ============================================================ */

function buildClassicPrescriptionHtml(clinic, doctors) {
  const C = presColors(clinic.colors);
  const safe = (v) =>
    String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const doctorBlocks = doctors
    .map(
      (d) => `
      <div class="doc">
        <div class="doc-name">${safe(d.name)}</div>
        ${d.qual ? `<div class="doc-qual">${safe(d.qual)}</div>` : ""}
        ${d.role ? `<div class="doc-role">${safe(d.role)}</div>` : ""}
      </div>`
    )
    .join("");

  // ✅ logo — agar uploaded logo hai to image, warna "Your Logo" placeholder text
  const logoHtml = clinic.logoUrl
    ? `<img class="logo-img" src="${clinic.logoUrl}" alt="Logo" />`
    : `<div class="logo">${safe(clinic.logoText || "Your Logo")}</div>`;

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${safe(clinic.clinicName)} - Classic Prescription</title>
<style>
  @page { size: A4; margin: 0; }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #fff;
    overflow: hidden;
  }
  body { font-family: Arial, Helvetica, sans-serif; color: #111827; }

  .page {
    width: 210mm;
    height: 297mm;
    margin: 0 auto;
    padding: 10mm 10mm 6mm 10mm;
    position: relative;
    background: #fff;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .top {
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1.5px solid ${C.cAccent};
    padding-bottom: 6px;
    flex-shrink: 0;
  }
  .logo {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    border: 2px dashed ${C.cAccent};
    display: flex;
    align-items: center;
    justify-content: center;
    color: ${C.cAccent};
    font-weight: 700;
    font-size: 9px;
    flex-shrink: 0;
    text-align: center;
    line-height: 1.1;
  }
  .logo-img {
    width: 42px;
    height: 42px;
    object-fit: contain;
    flex-shrink: 0;
  }
  .clinic-name {
    font-size: 21px;
    font-weight: 800;
    color: ${C.cName};
    letter-spacing: 0.3px;
    line-height: 1.15;
  }
  .clinic-name small {
    font-size: 11px;
    font-weight: 700;
    color: ${C.cName};
    margin-left: 4px;
  }

  .fields { margin-top: 10px; font-size: 11px; flex-shrink: 0; width: 100%; }
  .field-row {
    display: flex;
    align-items: flex-end;
    gap: 12px;
    margin-bottom: 10px;
    width: 100%;
  }
  .field { display: flex; align-items: flex-end; gap: 5px; min-width: 0; }
  .field .lbl { white-space: nowrap; color: ${C.cLabel}; line-height: 1.2; flex-shrink: 0; }
  .field .line {
    flex: 1 1 auto;
    border-bottom: 1px solid ${C.cLine};
    height: 15px;
    min-width: 24px;
  }

  .w-name { flex: 1.7 1 0%; }
  .w-date { flex: 1 1 0%; }
  .w-age { flex: 0.75 1 0%; }
  .w-gender { flex: 0.9 1 0%; }
  .w-mobile { flex: 1.2 1 0%; }
  .w-diagnosis { flex: 1 1 100%; }
  .w-temp { flex: 1 1 0%; }
  .w-bp { flex: 1 1 0%; }
  .w-pr { flex: 1 1 0%; }
  .w-weight { flex: 1 1 0%; }

  .divider { border-top: 1.5px solid ${C.cAccent}; margin: 6px 0 0; flex-shrink: 0; }

  .body { display: flex; flex: 1 1 auto; min-height: 0; }
  .left {
    width: 33%;
    border-right: 1px solid #9ca3af;
    padding: 12px 10px 0 0;
    overflow: hidden;
  }
  .doc { margin-bottom: 14px; }
  .doc-name {
    font-size: 11.5px;
    font-weight: 800;
    color: ${C.cDocName};
    letter-spacing: 0.2px;
    line-height: 1.2;
  }
  .doc-qual { font-size: 9.5px; font-weight: 700; color: ${C.cDocQual}; margin-top: 1px; }
  .doc-role { font-size: 9px; color: ${C.cDocRole}; line-height: 1.25; margin-top: 1px; }

  .right { width: 67%; padding: 10px 0 0 14px; position: relative; }

  .rx {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 28px;
    font-weight: 400;
    color: ${C.cRx};
    line-height: 1;
    letter-spacing: 0.5px;
  }
  .rx sub {
    font-size: 14px;
    font-weight: 400;
    vertical-align: baseline;
    position: relative;
    top: 4px;
  }
  .rx-body { margin-top: 20px; font-size: 12px; line-height: 1.7; }
  .sign {
    position: absolute;
    right: 8px;
    bottom: 4mm;
    font-size: 10.5px;
    color: ${C.cSign};
    font-weight: 700;
  }

  .footer {
    border-top: 1.5px solid ${C.cAccent};
    padding-top: 4px;
    text-align: center;
    font-size: 9px;
    font-weight: 700;
    color: ${C.cFooter};
    line-height: 1.35;
    flex-shrink: 0;
  }

  @media print {
    .page { margin: 0; }
  }
</style>
</head>
<body>
  <div class="page">
    <div class="top">
      ${logoHtml}
      <div class="clinic-name">
        ${safe(clinic.clinicName)}
        ${clinic.clinicSubName ? `<small>${safe(clinic.clinicSubName)}</small>` : ""}
      </div>
    </div>

    <div class="fields">
      <div class="field-row">
        <div class="field w-name"><span class="lbl">Name</span><span class="line"></span></div>
        <div class="field w-date"><span class="lbl">Date</span><span class="line"></span></div>
      </div>
      <div class="field-row">
        <div class="field w-age"><span class="lbl">Age</span><span class="line"></span></div>
        <div class="field w-gender"><span class="lbl">Gender</span><span class="line"></span></div>
        <div class="field w-mobile"><span class="lbl">Mobile</span><span class="line"></span></div>
      </div>
      <div class="field-row">
        <div class="field w-diagnosis"><span class="lbl">Diagnosis</span><span class="line"></span></div>
      </div>
      <div class="field-row" style="margin-bottom:4px;">
        <div class="field w-temp"><span class="lbl">Temp</span><span class="line"></span></div>
        <div class="field w-bp"><span class="lbl">BP</span><span class="line"></span></div>
        <div class="field w-pr"><span class="lbl">PR</span><span class="line"></span></div>
        <div class="field w-weight"><span class="lbl">Weight</span><span class="line"></span></div>
      </div>
    </div>

    <div class="divider"></div>

    <div class="body">
      <div class="left">${doctorBlocks}</div>
      <div class="right">
        <div class="rx">R<sub>x</sub></div>
        <div class="rx-body">&nbsp;</div>
        <div class="sign">${safe(clinic.signText || "Dr. Sign & Stamp")}</div>
      </div>
    </div>

    <div class="footer">
      ${safe(clinic.address || "")}
      ${clinic.address && clinic.contact ? "<br/>" : ""}
      ${safe(clinic.contact || "")}
    </div>
  </div>
</body>
</html>`;
}

/* ============================================================
   DESIGN 2: MODERN SPLIT LAYOUT
   ============================================================ */

function buildModernPrescriptionHtml(clinic, doctors) {
  const C = presColors(clinic.colors);
  const safe = (v) =>
    String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const doctorBlocks = doctors
    .map(
      (d) => `
      <div class="doc">
        <div class="doc-name">${safe(d.name)}</div>
        ${d.qual ? `<div class="doc-qual">${safe(d.qual)}</div>` : ""}
        ${d.role ? `<div class="doc-role">${safe(d.role)}</div>` : ""}
      </div>`
    )
    .join("");

  // ✅ logo — uploaded logo ya "Your Logo" placeholder
  const logoHtml = clinic.logoUrl
    ? `<img class="logo-img" src="${clinic.logoUrl}" alt="Logo" />`
    : `<div class="logo">${safe(clinic.logoText || "Your Logo")}</div>`;

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${safe(clinic.clinicName)} - Modern Prescription</title>
<style>
  @page { size: A4; margin: 0; }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #fff;
    overflow: hidden;
  }
  body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; }

  .page {
    width: 210mm;
    height: 297mm;
    margin: 0 auto;
    background: #fff;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .split {
    display: flex;
    flex: 1 1 auto;
    min-height: 0;
  }

  .sidebar {
    width: 58mm;
    background: ${C.mSideBg};
    color: ${C.mSideText};
    padding: 12mm 6mm 10mm 6mm;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    overflow: hidden;
  }
  .sidebar .logo-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }
  .sidebar .logo-img {
    width: 38px;
    height: 38px;
    object-fit: contain;
    background: #ffffff;
    border-radius: 8px;
    padding: 3px;
    flex-shrink: 0;
  }
  .sidebar .logo {
    width: 38px;
    height: 38px;
    border-radius: 8px;
    border: 2px dashed ${C.mSideAccent};
    display: flex;
    align-items: center;
    justify-content: center;
    color: ${C.mSideAccent};
    font-weight: 700;
    font-size: 9px;
    flex-shrink: 0;
    text-align: center;
    line-height: 1.1;
  }
  .sidebar .clinic-name {
    font-size: 15px;
    font-weight: 800;
    line-height: 1.2;
    letter-spacing: 0.3px;
  }
  .sidebar .clinic-sub {
    font-size: 9.5px;
    color: #cbd5e1;
    margin-top: 2px;
  }
  .sidebar .section-label {
    font-size: 8.5px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: ${C.mSideAccent};
    margin-top: 16px;
    margin-bottom: 6px;
    padding-bottom: 3px;
    border-bottom: 1px solid rgba(147,197,253,0.35);
  }
  .sidebar .doc { margin-bottom: 10px; }
  .sidebar .doc-name {
    font-size: 10px;
    font-weight: 800;
    color: ${C.mSideText};
    line-height: 1.2;
  }
  .sidebar .doc-qual {
    font-size: 8.5px;
    font-weight: 700;
    color: ${C.mSideAccent};
    margin-top: 1px;
  }
  .sidebar .doc-role {
    font-size: 8px;
    color: #cbd5e1;
    line-height: 1.25;
    margin-top: 1px;
  }

  .main {
    flex: 1 1 auto;
    padding: 12mm 10mm 8mm 8mm;
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  }

  .main-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    border-bottom: 2px solid ${C.mTitle};
    padding-bottom: 6px;
    flex-shrink: 0;
  }
  .main-title {
    font-size: 20px;
    font-weight: 800;
    color: ${C.mTitle};
    letter-spacing: 0.2px;
    line-height: 1.1;
  }
  .main-subtitle {
    font-size: 9.5px;
    color: #64748b;
    margin-top: 2px;
  }
  .rx-badge {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 22px;
    font-weight: 400;
    color: ${C.mTitle};
    line-height: 1;
  }
  .rx-badge sub {
    font-size: 11px;
    font-weight: 400;
    vertical-align: baseline;
    position: relative;
    top: 3px;
  }

  .patient-card {
    margin-top: 10px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 8px 10px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px 16px;
    font-size: 10px;
    flex-shrink: 0;
  }
  .p-row {
    display: flex;
    align-items: flex-end;
    gap: 5px;
    min-width: 0;
  }
  .p-row .lbl {
    white-space: nowrap;
    color: ${C.mLabel};
    font-weight: 700;
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    flex-shrink: 0;
  }
  .p-row .line {
    flex: 1 1 auto;
    border-bottom: 1px dotted ${C.mLine};
    height: 13px;
    min-width: 24px;
  }
  .p-row.full { grid-column: 1 / -1; }

  .vitals-strip {
    margin-top: 8px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    font-size: 10px;
    flex-shrink: 0;
  }
  .v-row {
    border: 1px dashed #cbd5e1;
    border-radius: 6px;
    padding: 5px 7px;
    display: flex;
    align-items: flex-end;
    gap: 4px;
  }
  .v-row .lbl {
    font-size: 8.5px;
    font-weight: 700;
    color: ${C.mLabel};
    text-transform: uppercase;
    letter-spacing: 0.3px;
    flex-shrink: 0;
  }
  .v-row .line {
    flex: 1 1 auto;
    border-bottom: 1px dotted ${C.mLine};
    height: 12px;
    min-width: 16px;
  }

  .rx-area {
    margin-top: 14px;
    flex: 1 1 auto;
    border-top: 1px solid #e2e8f0;
    padding-top: 10px;
    position: relative;
    min-height: 0;
    overflow: hidden;
  }
  .rx-area .watermark {
    position: absolute;
    right: 4px;
    top: 6px;
    font-size: 46px;
    font-weight: 800;
    color: #f1f5f9;
    line-height: 1;
    user-select: none;
  }
  .rx-lines { position: relative; z-index: 1; }
  .rx-lines .rline {
    border-bottom: 1px dotted #94a3b8;
    height: 24px;
    margin-bottom: 8px;
  }
  .sign {
    position: absolute;
    right: 6px;
    bottom: 4mm;
    font-size: 10px;
    font-weight: 700;
    color: ${C.mTitle};
    border-top: 1px solid ${C.mTitle};
    padding-top: 4px;
    min-width: 120px;
    text-align: center;
  }

  .footer {
    background: ${C.mFooterBg};
    border-top: 1px solid #e2e8f0;
    padding: 6px 10mm;
    font-size: 8.5px;
    color: ${C.mFooterText};
    line-height: 1.4;
    text-align: center;
    flex-shrink: 0;
  }
  .footer strong { color: ${C.mTitle}; }

  @media print {
    .page { margin: 0; }
  }
</style>
</head>
<body>
  <div class="page">
    <div class="split">
      <div class="sidebar">
        <div class="logo-wrap">
          ${logoHtml}
          <div>
            <div class="clinic-name">${safe(clinic.clinicName)}</div>
            ${
              clinic.clinicSubName
                ? `<div class="clinic-sub">${safe(clinic.clinicSubName)}</div>`
                : ""
            }
          </div>
        </div>

        <div class="section-label">Our Doctors</div>
        ${doctorBlocks}
      </div>

      <div class="main">
        <div class="main-header">
          <div>
            <div class="main-title">Prescription</div>
            <div class="main-subtitle">Patient consultation record</div>
          </div>
          <div class="rx-badge">R<sub>x</sub></div>
        </div>

        <div class="patient-card">
          <div class="p-row"><span class="lbl">Name</span><span class="line"></span></div>
          <div class="p-row"><span class="lbl">Date</span><span class="line"></span></div>
          <div class="p-row"><span class="lbl">Age</span><span class="line"></span></div>
          <div class="p-row"><span class="lbl">Gender</span><span class="line"></span></div>
          <div class="p-row"><span class="lbl">Mobile</span><span class="line"></span></div>
          <div class="p-row"><span class="lbl">Patient ID</span><span class="line"></span></div>
          <div class="p-row full"><span class="lbl">Diagnosis</span><span class="line"></span></div>
        </div>

        <div class="vitals-strip">
          <div class="v-row"><span class="lbl">Temp</span><span class="line"></span></div>
          <div class="v-row"><span class="lbl">BP</span><span class="line"></span></div>
          <div class="v-row"><span class="lbl">PR</span><span class="line"></span></div>
          <div class="v-row"><span class="lbl">Weight</span><span class="line"></span></div>
        </div>

        <div class="rx-area">
          <div class="watermark">Rx</div>
          <div class="rx-lines">
            <div class="rline"></div>
            <div class="rline"></div>
            <div class="rline"></div>
            <div class="rline"></div>
            <div class="rline"></div>
            <div class="rline"></div>
            <div class="rline"></div>
            <div class="rline"></div>
          </div>
          <div class="sign">${safe(clinic.signText || "Dr. Sign & Stamp")}</div>
        </div>
      </div>
    </div>

    <div class="footer">
      <strong>${safe(clinic.clinicName)}</strong>
      ${clinic.address ? ` · ${safe(clinic.address)}` : ""}
      ${clinic.contact ? ` · ${safe(clinic.contact)}` : ""}
    </div>
  </div>
</body>
</html>`;
}

/* ============================================================
   BILL SETTINGS PANEL
   ============================================================ */

const BILL_SAVED_KEY = "opSettings_savedBills_v1";

const DEFAULT_BILL_CONFIG = {
  companyName: "Timely HealthTech Pvt. LTD",
  billTitle: "BILL / INVOICE",
  invoicePrefix: "TH",
  gstNo: "36AAJCT3528Q1ZN",
  logoUrl: "", // ✅ default bill logo removed
  stampUrl: "", // ✅ default stamp removed
  signLabel: "Authorised Signatory",
  address:
    "Flat No: 301, H.No: 1-68/22, Plot No. 54 & 55, Sri Sai Balaji Avenue, Arunodaya Colony, Madhapur, Hyderabad, Telangana-500081",
  contact: "90 1048 1048",
  email: "support@timelyhealth.in",
  website: "www.timelyhealth.in",
  defaultPatientAddress: "Sri Sai Nagar, Madhapur, Hyderabad, Telangana 500081",
  accentColor: "#1e3a8a",
  netColor: "#15803d",
  showWatermark: true,
  showPreparedBy: true,
  showGst: true,
  paperSize: "half",
};

// Preview me sirf STRUCTURE dikhta hai — patient / amount / date jaisa data real bill banate waqt OpManagement se aata hai
const SAMPLE_BILL = {
  patientTitle: "",
  patientName: "",
  patientAge: "",
  patientGender: "",
  patientPhone: "",
  doctorName: "",
  paymentType: "",
  billedBy: "",
  discount: null,
  balanceAmount: null,
  items: [1, 2, 3, 4, 5].map(() => ({ name: "", amount: null })),
};

const billSafe = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const billOkColor = (c, d) =>
  /^#[0-9a-fA-F]{6}$/.test(String(c || "")) ? c : d;

const billFmtDate = (d) => {
  const dt = d ? new Date(d) : new Date();
  if (isNaN(dt.getTime())) return "N/A";
  return `${String(dt.getDate()).padStart(2, "0")}/${String(
    dt.getMonth() + 1
  ).padStart(2, "0")}/${String(dt.getFullYear()).slice(-2)}`;
};

const billNumberToWords = (num) => {
  if (!num) return "Zero Rupees Only";
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const convert = (n) => {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
    if (n < 1000)
      return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " and " + convert(n % 100) : "");
    if (n < 100000)
      return convert(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + convert(n % 1000) : "");
    if (n < 10000000)
      return convert(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + convert(n % 100000) : "");
    return convert(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + convert(n % 10000000) : "");
  };
  return convert(Math.round(num)) + " Rupees Only";
};

const billToDataUrl = (src) =>
  new Promise((resolve) => {
    if (!src) return resolve("");
    if (String(src).startsWith("data:")) return resolve(src);
    try {
      const img = new Image();
      const isSameOrigin =
        src.startsWith("/") ||
        src.startsWith(window.location.origin);
      if (!isSameOrigin) img.crossOrigin = "Anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          canvas.getContext("2d").drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } catch {
          resolve(src);
        }
      };
      img.onerror = () => resolve(src);
      img.src = src;
    } catch {
      resolve(src);
    }
  });

const billPaginate = (count, perFull, perLast) => {
  const chunks = [];
  let idx = 0;
  let remaining = count;
  while (remaining > perLast) {
    const take = Math.min(perFull, remaining - 1);
    chunks.push([idx, idx + take]);
    idx += take;
    remaining -= take;
  }
  chunks.push([idx, count]);
  return chunks;
};

function buildBillSettingsHtml(cfg, design, logoData, stampData) {
  const A = billOkColor(cfg.accentColor, "#1e3a8a");
  const N = billOkColor(cfg.netColor, "#15803d");
  const half = cfg.paperSize !== "full";
  const pageH = half ? 147.6 : 297;
  const perFull = half ? 12 : 30;
  const perLast = half ? 8 : 24;

  const s = SAMPLE_BILL;
  const items = s.items;
  const gross = null;
  const disc = null;
  const net = null;
  const due = null;
  const num = (n) => (n == null ? "" : Number(n).toFixed(2));
  const money = (n) => (n == null ? "&nbsp;" : `₹ ${Number(n).toFixed(2)}`);
  const invNo = "";
  const dateStr = "";
  const patientAddr = "";
  const chunks = billPaginate(items.length, perFull, perLast);
  const totalPages = chunks.length;

  // ✅ default logo removed — agar uploaded logo hai to image, warna "Your Logo"
  const logoImg = logoData
    ? `<img src="${logoData}" alt="Logo"/>`
    : `<div class="logo-fallback">Your Logo</div>`;

  const watermark =
    cfg.showWatermark && logoData
      ? `<img src="${logoData}" alt="" class="watermark-img" />`
      : "";
  const gstHtml =
    cfg.showGst && cfg.gstNo
      ? `<div class="gst-no">GST: ${billSafe(cfg.gstNo)}</div>`
      : "";
  const helpRow = `
    <div class="need-help-row">
      <span class="label-title">Need help?</span>
      ${cfg.contact ? `<span>Call: <span class="data-val">${billSafe(cfg.contact)}</span></span>` : ""}
      ${cfg.email ? `<span>Email: <span class="data-val">${billSafe(cfg.email)}</span></span>` : ""}
      ${cfg.website ? `<span>Web: <span class="data-val">${billSafe(cfg.website)}</span></span>` : ""}
    </div>`;
  const preparedHtml = cfg.showPreparedBy
    ? `<div style="display:flex; gap:20px;">
         <div>Prepared by: <span style="font-weight:normal;">${billSafe(s.billedBy)}</span></div>
         <div>Amount Rcvd by: <span style="font-weight:normal;">${billSafe(s.billedBy)}</span></div>
       </div>`
    : "";

  // ✅ stamp — uploaded stamp hai to image, warna "Your Stamp" placeholder
  const stampImg = stampData
    ? `<img src="${stampData}" alt="Stamp"/>`
    : `<div class="stamp-fallback">Your Stamp</div>`;
  const stampHtml = `
    <div class="stamp-section">
      ${stampImg}
      <div class="sign-line">${billSafe(cfg.signLabel)}</div>
      <div class="company-name">${billSafe(cfg.companyName)}</div>
    </div>`;

  /* ---------------- CLASSIC (OP bill jaisa) ---------------- */
  if (design !== "modern") {
    const cell =
      "padding:2px 6px; height:20px; border-bottom:1px solid #ccc; font-size:10.5px; font-weight:normal; line-height:1.25;";
    const rowsHtml = items.map((it, i) => {
      const amt = Number(it.amount) || 0;
      return `
        <tr style="page-break-inside:avoid;">
          <td style="${cell} text-align:center;">${i + 1}</td>
          <td style="${cell} text-align:left;">${billSafe(it.name) || "&nbsp;"}</td>
          <td style="${cell} text-align:center;">${money(it.amount)}</td>
          <td style="${cell} text-align:center;">&nbsp;</td>
          <td style="${cell} text-align:left; padding-left:40px;">${money(it.amount)}</td>
        </tr>`;
    });

    const buildPage = ([from, to], pageNo) => {
      const isLast = pageNo === totalPages;
      return `
      <div class="a4-paper">
        ${watermark}
        <div class="content-wrapper">
          <div class="header">
            <div class="logo-section">${logoImg}</div>
            <div class="title-section"><h1>${billSafe(cfg.billTitle)}</h1></div>
            <div class="invoice-info">
              <div class="inv-no">Invoice No: ${invNo}</div>
              <div>Date: ${dateStr}</div>
              ${gstHtml}
            </div>
          </div>

          <div class="bill-to-section">
            <div class="bill-to-title">Bill To</div>
            <div class="bill-to-grid">
              <div class="bill-col-left">
                <div class="bill-field">Name: <span class="val-bold">&nbsp;</span></div>
                <div class="bill-field">Address: <span class="address-val">${patientAddr}</span></div>
              </div>
              <div class="bill-col-right">
                <div class="bill-field">Age/Gen: <span class="val-bold">&nbsp;</span></div>
                <div class="bill-field">Phone: <span>${billSafe(s.patientPhone)}</span></div>
                <div class="bill-field">Doctor: <span>${billSafe(s.doctorName)}</span></div>
              </div>
            </div>
          </div>

          <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="width:8%;">S.No</th>
                <th style="width:40%; text-align:left;">Test/Services</th>
                <th style="width:18%;">Amount</th>
                <th style="width:15%;">Disc</th>
                <th style="width:19%; text-align:left; padding-left:45px;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml.slice(from, to).join("")}
              ${
                isLast
                  ? `
              <tr class="calc-row">
                <td colspan="2" style="text-align:right; color:#555;">Total:</td>
                <td style="font-weight:normal;">${money(gross)}</td>
                <td style="font-weight:bold;">${money(disc)}</td>
                <td style="text-align:left; padding-left:40px; font-weight:bold;">${money(net)}</td>
              </tr>
              <tr>
                <td colspan="5" style="padding-top:4px; border-bottom:none;">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; width:100%;">
                    <div style="width:50%; text-align:left;">
                      <div class="amount-words-box">Amount in Words: <span style="font-weight:normal;"></span></div>
                      <div style="font-size:10px; font-weight:bold; color:#333;">Payment Type: <span style="font-weight:normal;">${billSafe(s.paymentType)}</span></div>
                    </div>
                    <div style="width:50%; display:flex; flex-direction:column; align-items:flex-end; padding-right:3%;">
                      <div class="net-payable-text" style="font-weight:900; font-size:13px;">Net Payable: ₹ ${num(net)}</div>
                      <div class="due-box" style="padding-right:12%; font-weight:900;">Balance / Due: ₹ ${num(due)}</div>
                    </div>
                  </div>
                </td>
              </tr>`
                  : `<tr><td colspan="5" style="text-align:right; font-size:9px; font-style:italic; color:#555; padding:3px 6px; border:none;">Continued on next page...</td></tr>`
              }
            </tbody>
          </table>
          </div>

          <div class="bottom-section">
            <div class="bottom-left-prep">${preparedHtml}</div>
            ${stampHtml}
          </div>

          <div class="footer">
            <div class="address-line"><b>Address:</b> <span style="font-weight:normal;">${billSafe(cfg.address)}</span></div>
            ${helpRow}
          </div>
        </div>
        ${totalPages > 1 ? `<div style="position:absolute; right:5mm; bottom:2mm; z-index:2; font-size:9px; color:#333;">Page ${pageNo} of ${totalPages}</div>` : ""}
      </div>`;
    };

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<title>${billSafe(cfg.companyName)} - Classic Bill</title>
<style>
  @page { size: A4; margin: 0; }
  * { margin:0; padding:0; box-sizing:border-box; font-family: Arial, sans-serif; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  html, body { background:#fff; margin:0; padding:0; width:210mm; display:block; }
  .a4-paper { width:210mm; height:${pageH}mm; background:#fff; color:#000; position:relative; overflow:hidden; display:flex; flex-direction:column; margin:0; page-break-after:always; break-after:page; }
  .a4-paper:last-child { page-break-after:auto; break-after:auto; }
  .content-wrapper { position:relative; z-index:1; display:flex; flex-direction:column; height:${pageH}mm; padding:5mm 5mm 2mm 5mm; }
  .table-wrap { flex:1 1 auto; }
  .watermark-img { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:80mm; opacity:0.08; z-index:0; pointer-events:none; }
  .header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #ccc; padding-bottom:2px; margin-bottom:4px; position:relative; }
  .logo-section { width:160px; margin-top:5px; }
  .logo-section img { max-width:100%; max-height:55px; object-fit:contain; }
  .logo-fallback { font-size:13px; font-weight:bold; color:${A}; }
  .title-section { position:absolute; left:50%; transform:translateX(-50%); top:0; }
  .title-section h1 { font-size:16px; font-weight:bold; text-transform:uppercase; background-color:${A}; color:#fff; display:inline-block; padding:6px 25px; border-radius:25px; letter-spacing:1px; }
  .invoice-info { text-align:left; font-size:10px; line-height:1.4; font-weight:bold; margin-right:40px; }
  .invoice-info div { margin-bottom:2px; }
  .invoice-info .inv-no, .invoice-info .gst-no { font-size:11.5px; }
  .bill-to-section { margin:2px 0 4px 0; }
  .bill-to-title { font-size:10px; font-weight:bold; color:${A}; text-transform:uppercase; border-bottom:1px solid #eee; padding-bottom:1px; margin-bottom:3px; letter-spacing:0.5px; }
  .bill-to-grid { display:flex; justify-content:space-between; }
  .bill-col-left { width:60%; padding-left:19px; display:flex; flex-direction:column; gap:2px; font-size:10px; font-weight:bold; }
  .bill-col-right { width:35%; padding-left:55px; display:flex; flex-direction:column; gap:2px; font-size:10px; font-weight:bold; align-items:flex-start; }
  .bill-field { display:flex; gap:4px; align-items:baseline; }
  .bill-field span { font-weight:normal; font-size:12px; }
  .bill-field .val-bold { font-weight:bold; font-size:12px; }
  .address-val { display:inline-block; max-width:220px; word-break:break-word; white-space:normal; line-height:1.2; }
  table { width:100%; border-collapse:collapse; }
  th { border-bottom:1px solid #333; border-top:1px solid #333; padding:4px; font-size:10px; font-weight:bold; text-align:center; }
  td { font-size:10px; padding:4px; text-align:center; }
  .calc-row td { padding:5px 4px; font-size:12px; font-weight:900; border-bottom:1px solid #ccc; border-top:1px solid #ccc; background:rgba(249,249,249,0.9); text-align:center; }
  .net-payable-text { text-align:center; font-weight:bold; font-size:12px; color:#fff; background-color:${N}; padding:4px 15px; border-radius:20px; margin-top:2px; display:inline-block; min-width:180px; }
  .due-box { font-size:11px; font-weight:bold; text-align:right; margin-top:3px; color:#d32f2f; }
  .amount-words-box { font-size:10px; font-weight:bold; color:#333; margin-bottom:2px; max-width:250px; white-space:normal; word-wrap:break-word; line-height:1.3; }
  .bottom-section { display:flex; justify-content:space-between; align-items:flex-end; margin-top:4px; }
  .bottom-left-prep { display:flex; flex-direction:column; gap:2px; font-size:12px; font-weight:bold; padding-bottom:2px; }
  .stamp-section { text-align:center; display:flex; flex-direction:column; align-items:center; position:relative; margin-right:40px; }
  .stamp-section img { width:120px; margin-bottom:-22px; }
  .stamp-fallback { width:120px; height:60px; border:1px dashed #9ca3af; border-radius:6px; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; color:#9ca3af; margin-bottom:-10px; }
  .stamp-section .sign-line { font-size:9px; font-weight:bold; width:150px; margin:0 auto; margin-top:-2px; }
  .stamp-section .company-name { font-size:8px; font-weight:bold; color:${A}; }
  .footer { border-top:1px solid #ccc; margin-top:6px; padding-top:4px; font-size:10px; }
  .footer .address-line { font-size:11px; line-height:1.2; margin-bottom:4px; white-space:normal; width:100%; display:block; }
  .need-help-row { display:flex; justify-content:space-between; align-items:center; font-size:14.5px; color:${A}; padding-top:8px; padding-left:5px; padding-right:80px; }
  .need-help-row span { white-space:nowrap; }
  .need-help-row .label-title { font-weight:bold; font-size:14.5px; }
  .need-help-row .data-val { font-weight:bold; font-size:15px; }
</style>
</head>
<body>
${chunks.map((c, i) => buildPage(c, i + 1)).join("")}
</body>
</html>`;
  }

  /* ---------------- MODERN BAND ---------------- */
  const mCell = "padding:5px 8px; height:22px; font-size:11px; border-bottom:1px solid #e5e7eb;";
  const mRows = items.map((it, i) => {
    const amt = Number(it.amount) || 0;
    return `
      <tr style="background:${i % 2 ? "#f8fafc" : "#fff"};">
        <td style="${mCell} text-align:center;">${i + 1}</td>
        <td style="${mCell} text-align:left;">${billSafe(it.name) || "&nbsp;"}</td>
        <td style="${mCell} text-align:right;">${money(it.amount)}</td>
        <td style="${mCell} text-align:right;">&nbsp;</td>
        <td style="${mCell} text-align:right; font-weight:bold;">${money(it.amount)}</td>
      </tr>`;
  });

  const buildModernPage = ([from, to], pageNo) => {
    const isLast = pageNo === totalPages;
    return `
    <div class="paper">
      ${watermark}
      <div class="wrap">
        <div class="band">
          <div class="band-logo">${logoImg}</div>
          <div class="band-co">
            <div class="co-name">${billSafe(cfg.companyName)}</div>
            ${cfg.showGst && cfg.gstNo ? `<div class="co-sub">GST: ${billSafe(cfg.gstNo)}</div>` : ""}
          </div>
          <div class="band-title">
            <div class="t">${billSafe(cfg.billTitle)}</div>
            <div class="m">Invoice No: <b>${invNo}</b></div>
            <div class="m">Date: <b>${dateStr}</b></div>
          </div>
        </div>

        <div class="cards">
          <div class="card">
            <div class="card-t">Billed To</div>
            <div class="row"><span>Name</span><b>&nbsp;</b></div>
            <div class="row"><span>Age / Gender</span><b>&nbsp;</b></div>
            <div class="row"><span>Phone</span><b>${billSafe(s.patientPhone)}</b></div>
            <div class="row"><span>Address</span><b>${patientAddr}</b></div>
          </div>
          <div class="card">
            <div class="card-t">Visit Details</div>
            <div class="row"><span>Doctor</span><b>${billSafe(s.doctorName)}</b></div>
            <div class="row"><span>Payment Type</span><b>${billSafe(s.paymentType)}</b></div>
            ${cfg.showPreparedBy ? `<div class="row"><span>Prepared by</span><b>${billSafe(s.billedBy)}</b></div>` : ""}
          </div>
        </div>

        <div class="grow">
          <table>
            <thead>
              <tr>
                <th style="width:8%;">S.No</th>
                <th style="width:42%; text-align:left;">Test / Services</th>
                <th style="width:17%; text-align:right;">Amount</th>
                <th style="width:15%; text-align:right;">Disc</th>
                <th style="width:18%; text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${mRows.slice(from, to).join("")}
              ${
                isLast
                  ? ""
                  : `<tr><td colspan="5" style="text-align:right; font-size:9px; font-style:italic; color:#555; padding:4px 8px;">Continued on next page...</td></tr>`
              }
            </tbody>
          </table>
          ${
            isLast
              ? `
          <div class="totals">
            <div class="words">Amount in Words:<br/><b>&nbsp;</b></div>
            <div class="tbox">
              <div class="trow"><span>Total</span><b>${money(gross)}</b></div>
              <div class="trow"><span>Discount</span><b>${money(disc)}</b></div>
              <div class="net">Net Payable: ₹ ${num(net)}</div>
              <div class="due">Balance / Due: ₹ ${num(due)}</div>
            </div>
          </div>`
              : ""
          }
        </div>

        <div class="sign-row">
          <div class="thanks">Thank you for choosing us.</div>
          ${stampHtml}
        </div>

        <div class="foot">
          <div class="addr">${billSafe(cfg.address)}</div>
          <div class="contact">
            ${cfg.contact ? `<span>Call: <b>${billSafe(cfg.contact)}</b></span>` : ""}
            ${cfg.email ? `<span>Email: <b>${billSafe(cfg.email)}</b></span>` : ""}
            ${cfg.website ? `<span>Web: <b>${billSafe(cfg.website)}</b></span>` : ""}
          </div>
        </div>
      </div>
      ${totalPages > 1 ? `<div style="position:absolute; right:5mm; bottom:1.5mm; z-index:2; font-size:9px; color:#fff;">Page ${pageNo} of ${totalPages}</div>` : ""}
    </div>`;
  };

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<title>${billSafe(cfg.companyName)} - Modern Bill</title>
<style>
  @page { size: A4; margin: 0; }
  * { margin:0; padding:0; box-sizing:border-box; font-family: Arial, sans-serif; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  html, body { background:#fff; width:210mm; }
  .paper { width:210mm; height:${pageH}mm; position:relative; overflow:hidden; background:#fff; color:#111827; page-break-after:always; break-after:page; }
  .paper:last-child { page-break-after:auto; break-after:auto; }
  .wrap { position:relative; z-index:1; height:${pageH}mm; display:flex; flex-direction:column; }
  .grow { flex:1 1 auto; padding:0 6mm; }
  .watermark-img { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:80mm; opacity:0.07; z-index:0; pointer-events:none; }
  .band { background:${A}; color:#fff; display:flex; align-items:center; gap:10px; padding:4mm 6mm; }
  .band-logo { background:#fff; border-radius:8px; padding:4px 8px; flex-shrink:0; }
  .band-logo img { max-height:38px; max-width:120px; object-fit:contain; display:block; }
  .logo-fallback { font-size:11px; font-weight:bold; color:${A}; }
  .band-co { flex:1; }
  .co-name { font-size:15px; font-weight:800; letter-spacing:0.3px; }
  .co-sub { font-size:10px; opacity:0.9; margin-top:2px; }
  .band-title { text-align:right; }
  .band-title .t { font-size:17px; font-weight:800; letter-spacing:1px; }
  .band-title .m { font-size:10px; margin-top:2px; }
  .cards { display:flex; gap:4mm; padding:3mm 6mm; }
  .card { flex:1; border:1px solid #e5e7eb; border-radius:8px; padding:6px 10px; }
  .card-t { font-size:9px; font-weight:800; text-transform:uppercase; letter-spacing:0.6px; color:${A}; margin-bottom:4px; }
  .row { display:flex; justify-content:space-between; gap:8px; font-size:10.5px; padding:1.5px 0; }
  .row span { color:#6b7280; }
  .row b { text-align:right; max-width:60%; }
  table { width:100%; border-collapse:collapse; }
  th { background:${A}; color:#fff; font-size:10px; padding:5px 8px; text-align:center; }
  .totals { display:flex; justify-content:space-between; align-items:flex-start; margin-top:6px; }
  .words { font-size:10px; max-width:55%; line-height:1.4; color:#374151; }
  .tbox { width:42%; }
  .trow { display:flex; justify-content:space-between; font-size:11px; padding:2px 0; border-bottom:1px dashed #d1d5db; }
  .net { margin-top:5px; background:${N}; color:#fff; font-weight:800; font-size:12.5px; text-align:center; padding:5px 10px; border-radius:20px; }
  .due { margin-top:3px; text-align:right; font-weight:800; font-size:11px; color:#d32f2f; }
  .sign-row { display:flex; justify-content:space-between; align-items:flex-end; padding:2mm 6mm 1mm; }
  .thanks { font-size:10px; color:#6b7280; font-style:italic; padding-bottom:3px; }
  .stamp-section { text-align:center; display:flex; flex-direction:column; align-items:center; margin-right:20px; }
  .stamp-section img { width:100px; margin-bottom:-18px; }
  .stamp-fallback { width:100px; height:50px; border:1px dashed #9ca3af; border-radius:6px; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; color:#9ca3af; margin-bottom:-10px; }
  .stamp-section .sign-line { font-size:9px; font-weight:bold; margin-top:-2px; }
  .stamp-section .company-name { font-size:8px; font-weight:bold; color:${A}; }
  .foot { background:${A}; color:#fff; padding:2.5mm 6mm 4mm; text-align:center; }
  .foot .addr { font-size:9.5px; line-height:1.3; opacity:0.95; }
  .foot .contact { margin-top:3px; display:flex; justify-content:center; gap:18px; font-size:11px; }
  .foot .contact span { white-space:nowrap; }
</style>
</head>
<body>
${chunks.map((c, i) => buildModernPage(c, i + 1)).join("")}
</body>
</html>`;
}

function BillSettingsPanel({ clientId }) {
  const [savedList, setSavedList] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [viewingItem, setViewingItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  // server se saved bills lao
  const loadSaved = useCallback(async () => {
    if (!clientId) {
      setListError("Client ID missing — please log in again.");
      return;
    }
    setListLoading(true);
    setListError("");
    try {
      const res = await api.get(
        `${CUSTOMDOC_BASE}/custom-bills/${encodeURIComponent(clientId)}`,
        { headers: { "x-client-id": clientId } }
      );
      const rows = Array.isArray(res.data?.data) ? res.data.data : [];
      setSavedList(rows.map(mapCustomDoc));
    } catch (err) {
      console.error("Saved bills fetch error:", err);
      setListError(
        err.response?.data?.message || err.message || "Failed to load saved bills"
      );
    } finally {
      setListLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleBillDelete = async (id) => {
    if (!window.confirm("Delete this bill?")) return;
    try {
      const res = await fetch(
        `https://clientapi.timelyhealth.ai/api/customdoc/delete-bills/${id}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error((await res.json()).message || "Delete failed");
      setSavedList((prev) => prev.filter((i) => i.id !== id));
      setViewingItem((c) => (c && c.id === id ? null : c));
      setEditingItem((c) => (c && c.id === id ? null : c));
    } catch (err) {
      console.error("Delete bill error:", err);
      setListError(err.message || "Delete failed");
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <h2 className="text-base font-bold text-slate-800">Bill Settings</h2>
        </div>
        {editingItem && (
          <button
            onClick={() => setEditingItem(null)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700"
          >
            ← Back (New Bill)
          </button>
        )}
      </div>

      <DesignBillPanel
        key={editingItem ? `edit-${editingItem.id}` : "new"}
        clientId={clientId}
        setSavedList={setSavedList}
        editingItem={editingItem}
        clearEditingItem={() => setEditingItem(null)}
      />

      {listLoading && (
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
          <FiRefreshCw className="w-3.5 h-3.5 animate-spin" />
          Loading saved bills…
        </div>
      )}
      {listError && (
        <div className="flex items-center gap-2 text-xs font-semibold text-red-600">
          <FiXCircle className="w-4 h-4" />
          {listError}
          <button
            onClick={loadSaved}
            className="underline text-indigo-600 hover:text-indigo-700"
          >
            Retry
          </button>
        </div>
      )}

      <SavedBillsTable
        items={savedList}
        onView={setViewingItem}
        onEdit={(item) => setEditingItem(item)}
        onDelete={handleBillDelete}
      />

      {viewingItem && (
        <BillViewModal
          item={viewingItem}
          onClose={() => setViewingItem(null)}
        />
      )}
    </div>
  );
}

/* ---------- SAVED BILLS TABLE ---------- */

function SavedBillsTable({ items, onView, onEdit, onDelete }) {
  return (
    <div className="rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <span className="text-xs font-bold uppercase text-slate-500">
          Saved Bills
        </span>
        <span className="text-[11px] font-semibold text-slate-500">
          {items.length} {items.length === 1 ? "item" : "items"}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-10 px-4 text-center">
          <FiCreditCard className="w-9 h-9 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-600">
            No saved bills yet
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Design a bill and click "Create / Save Bill" to see it listed here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs">
              <tr>
                <th className="text-left px-4 py-2">Company Name</th>
                <th className="text-left px-4 py-2">Design</th>
                <th className="text-left px-4 py-2">Created</th>
                <th className="text-right px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-2 font-semibold text-slate-800">
                    {item.companyName || "—"}
                  </td>
                  <td className="px-4 py-2 text-slate-600 capitalize">
                    {item.design === "modern" ? "Modern Band" : "Classic"}
                  </td>
                  <td className="px-4 py-2 text-slate-500 text-xs">
                    {formatDateTime(item.createdAt)}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onView(item)}
                        title="View"
                        className="p-1.5 rounded-lg text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                      >
                        <FiEye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(item)}
                        title="Edit"
                        className="p-1.5 rounded-lg text-amber-600 bg-amber-50 hover:bg-amber-100"
                      >
                        <FiEdit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(item.id)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-red-600 bg-red-50 hover:bg-red-100"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------- DESIGN BILL PANEL ---------- */

function DesignBillPanel({
  clientId,
  setSavedList,
  editingItem,
  clearEditingItem,
}) {
  const [cfg, setCfg] = useState(() => {
    const base = { ...DEFAULT_BILL_CONFIG };
    const c = editingItem?.config?.bill || null;
    if (c) {
      Object.keys(base).forEach((k) => {
        if (c[k] !== undefined && c[k] !== null) {
          base[k] = c[k];
        }
      });
    }
    return base;
  });

  const [design, setDesign] = useState(editingItem?.design || "classic");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [generatedHtml, setGeneratedHtml] = useState("");
  const [error, setError] = useState("");
  const editingId = editingItem?.id || null;

  const updateCfg = (key, value) =>
    setCfg((p) => ({ ...p, [key]: value }));

  const handleLogoUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Only image files are allowed for the logo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateCfg("logoUrl", String(reader.result || ""));
      setError("");
    };
    reader.readAsDataURL(f);
  };

  const handleStampUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Only image files are allowed for the stamp.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateCfg("stampUrl", String(reader.result || ""));
      setError("");
    };
    reader.readAsDataURL(f);
  };

  const handleGenerate = async () => {
    setError("");
    if (!cfg.companyName.trim()) {
      setError("Please enter the company name.");
      return;
    }
    setGenerating(true);
    setGeneratedUrl("");
    setGeneratedHtml("");
    try {
      const logoData = await billToDataUrl(cfg.logoUrl);
      const stampData = await billToDataUrl(cfg.stampUrl);
      const html = buildBillSettingsHtml(cfg, design, logoData, stampData);
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      setGeneratedUrl(url);
      setGeneratedHtml(html);
    } catch (err) {
      console.error("Generate bill error:", err);
      setError("Failed to generate the preview.");
    } finally {
      setGenerating(false);
    }
  };

  const handleCreateSave = async () => {
    if (!generatedHtml || saving) return;
    if (!clientId) {
      setError("Client ID missing — please log in again.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const pdfBlob = await htmlToPdfBlob(
        generatedHtml,
        ".a4-paper, .paper",
        cfg.paperSize === "full" ? 297 : 147.6
      );
      const fd = new FormData();
      fd.append("pdf", pdfBlob, customDocFileName(cfg.companyName, "bill"));
      fd.append("title", cfg.companyName);
      fd.append("design", design);
      fd.append(
        "config",
        JSON.stringify({
          bill: {
            ...cfg,
            logoUrl: slimImage(cfg.logoUrl, ""),
            stampUrl: slimImage(cfg.stampUrl, ""),
          },
        })
      );

      let res;
      if (editingId) {
        const r = await fetch(
          `https://clientapi.timelyhealth.ai/api/customdoc/update-bills/${editingId}`,
          {
            method: "PUT",
            headers: { "x-client-id": clientId },
            body: fd,
          }
        );
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.message || "Update failed");
        res = { data };
      } else {
        const r = await fetch(
          `https://clientapi.timelyhealth.ai/api/customdoc/custom-bills/${encodeURIComponent(clientId)}`,
          {
            method: "POST",
            headers: { "x-client-id": clientId },
            body: fd,
          }
        );
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.message || "Save failed");
        res = { data };
      }

      const saved = mapCustomDoc(res.data?.data || {});
      if (editingId) {
        setSavedList((prev) => prev.map((i) => (i.id === editingId ? saved : i)));
        if (clearEditingItem) clearEditingItem();
      } else {
        setSavedList((prev) => [saved, ...prev]);
      }
      setGeneratedUrl("");
      setGeneratedHtml("");
    } catch (err) {
      console.error("Save bill error:", err);
      setError(
        err.response?.data?.message || err.message || "Failed to save bill."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-slate-700">
        Design Bill / Invoice
      </div>
      <p className="text-xs text-slate-500">
        Fill in company details, upload logo and stamp (optional), then generate
        and save the bill.
      </p>

      <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
        <div className="text-xs font-bold uppercase text-slate-500">
          Company Details
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Field
            label="Company Name *"
            value={cfg.companyName}
            onChange={(v) => updateCfg("companyName", v)}
            placeholder="e.g. Timely HealthTech Pvt. LTD"
          />
          <Field
            label="Bill Title"
            value={cfg.billTitle}
            onChange={(v) => updateCfg("billTitle", v)}
            placeholder="e.g. BILL / INVOICE"
          />
          <Field
            label="Invoice Prefix"
            value={cfg.invoicePrefix}
            onChange={(v) => updateCfg("invoicePrefix", v)}
            placeholder="e.g. TH"
          />
          <Field
            label="GST No"
            value={cfg.gstNo}
            onChange={(v) => updateCfg("gstNo", v)}
            placeholder="e.g. 36AAJCT3528Q1ZN"
          />
          <Field
            label="Signatory Label"
            value={cfg.signLabel}
            onChange={(v) => updateCfg("signLabel", v)}
            placeholder="e.g. Authorised Signatory"
          />
          <Field
            label="Contact"
            value={cfg.contact}
            onChange={(v) => updateCfg("contact", v)}
            placeholder="e.g. 90 1048 1048"
          />
          <Field
            label="Email"
            value={cfg.email}
            onChange={(v) => updateCfg("email", v)}
            placeholder="e.g. support@timelyhealth.in"
          />
          <Field
            label="Website"
            value={cfg.website}
            onChange={(v) => updateCfg("website", v)}
            placeholder="e.g. www.timelyhealth.in"
          />
        </div>

        <Field
          label="Address"
          value={cfg.address}
          onChange={(v) => updateCfg("address", v)}
          placeholder="Full company address"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Company Logo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
            {cfg.logoUrl ? (
              <img
                src={cfg.logoUrl}
                alt="Logo preview"
                className="h-12 object-contain border border-slate-200 rounded-lg bg-white p-1"
              />
            ) : (
              <div className="text-[11px] text-slate-400">
                No logo uploaded — "Your Logo" will be shown.
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Company Stamp
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleStampUpload}
              className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
            {cfg.stampUrl ? (
              <img
                src={cfg.stampUrl}
                alt="Stamp preview"
                className="h-12 object-contain border border-slate-200 rounded-lg bg-white p-1"
              />
            ) : (
              <div className="text-[11px] text-slate-400">
                No stamp uploaded — "Your Stamp" will be shown.
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Design
            </label>
            <select
              value={design}
              onChange={(e) => setDesign(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
            >
              <option value="classic">Classic Bill</option>
              <option value="modern">Modern Band</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Paper Size
            </label>
            <select
              value={cfg.paperSize}
              onChange={(e) => updateCfg("paperSize", e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
            >
              <option value="half">Half Page (A5)</option>
              <option value="full">Full Page (A4)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Accent Colour
            </label>
            <input
              type="color"
              value={cfg.accentColor}
              onChange={(e) => updateCfg("accentColor", e.target.value)}
              className="w-full h-10 border border-slate-200 rounded-xl bg-white p-1"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs font-semibold text-red-600">
          <FiXCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
        >
          <FiFileText className="w-3.5 h-3.5" />
          Generate Preview
        </button>

        {generatedHtml && (
          <>
            <button
              onClick={handleCreateSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-60"
            >
              {saving ? (
                <FiRefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FiCheckCircle className="w-3.5 h-3.5" />
              )}
              {saving
                ? "Saving PDF…"
                : editingId
                ? "Update Bill"
                : "Create / Save Bill"}
            </button>
            <button
              onClick={() => printHtmlUrl(generatedUrl)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100"
            >
              <FiDownload className="w-3.5 h-3.5" />
              Print / Save as PDF
            </button>
            <button
              onClick={() => downloadHtmlFile(generatedHtml, cfg.companyName)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100"
            >
              <FiDownload className="w-3.5 h-3.5" />
              Download HTML
            </button>
          </>
        )}
      </div>

      {generating ? (
        <div className="py-12 flex flex-col items-center gap-3">
          <div className="h-9 w-9 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-500">Generating preview…</p>
        </div>
      ) : (
        generatedUrl && (
          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 p-4">
            <div className="px-1 pb-2 text-xs font-semibold text-slate-600">
              Bill Preview ({design === "modern" ? "Modern Band" : "Classic"})
            </div>
            <div className="w-full flex justify-center overflow-auto">
              <iframe
                title="Generated Bill Preview"
                src={generatedUrl}
                className="bg-white shadow-lg border border-slate-300"
                style={{
                  width: "210mm",
                  height: cfg.paperSize === "full" ? "297mm" : "147.6mm",
                  transform: "scale(0.78)",
                  transformOrigin: "top center",
                }}
              />
            </div>
          </div>
        )
      )}
    </div>
  );
}

/* ---------- BILL VIEW MODAL ---------- */

function BillViewModal({ item, onClose }) {
  const [htmlPreview, setHtmlPreview] = useState("");
  const pdfUrl = item.pdfPath ? customDocFileUrl(item.pdfPath) : "";

  useEffect(() => {
    let cancelled = false;
    let objectUrl = "";

    const build = async () => {
      try {
        const cfg = item?.config?.bill || null;
        if (!cfg) {
          if (!cancelled) setHtmlPreview("");
          return;
        }
        const merged = { ...DEFAULT_BILL_CONFIG, ...cfg };
        const logoData = await billToDataUrl(merged.logoUrl);
        const stampData = await billToDataUrl(merged.stampUrl);
        const html = buildBillSettingsHtml(
          merged,
          item.design || "classic",
          logoData,
          stampData
        );
        if (cancelled) return;
        objectUrl = URL.createObjectURL(new Blob([html], { type: "text/html" }));
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setHtmlPreview(objectUrl);
      } catch {
        if (!cancelled) setHtmlPreview("");
      }
    };

    setHtmlPreview("");
    build();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [item]);

  const url = htmlPreview || pdfUrl;
  const isPdf = !htmlPreview && !!pdfUrl;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-slate-200">
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-800 truncate">
              {item.companyName || "Bill"}
            </div>
            <div className="text-[11px] text-slate-500">
              {item.design === "modern" ? "Modern Band" : "Classic"} ·{" "}
              {formatDateTime(item.createdAt)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {pdfUrl ? (
              <a
                href={pdfUrl}
                download={customDocFileName(item.companyName, "bill")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100"
              >
                <FiDownload className="w-3.5 h-3.5" />
                Download PDF
              </a>
            ) : null}
            {!isPdf && (
              <button
                onClick={() => printHtmlUrl(url)}
                className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100"
              >
                <FiDownload className="w-3.5 h-3.5" />
                Print / PDF
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              title="Close"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isPdf ? (
          <div className="flex-1 overflow-auto bg-slate-100 p-4">
            <iframe
              title="Saved Bill PDF"
              src={url}
              className="w-full bg-white shadow-lg border border-slate-300"
              style={{ height: "75vh" }}
            />
          </div>
        ) : (
          <div className="flex-1 overflow-auto bg-slate-100 p-4 flex justify-center">
            <iframe
              title="Saved Bill Preview"
              src={url}
              className="bg-white shadow-lg border border-slate-300"
              style={{
                width: "210mm",
                height: "297mm",
                transform: "scale(0.75)",
                transformOrigin: "top center",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- SHARED FORM FIELDS ---------- */

function Field({ label, value, onChange, placeholder }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
        {label}
      </label>
      <input
        type="text"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
      />
    </div>
  );
}

function BillImageField({ label, value, defaultValue, onChange, onError, hint }) {
  const handleUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      if (onError) onError("Only image files are allowed.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange(String(reader.result || ""));
      if (onError) onError("");
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
        {label}
      </label>
      <input
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
      />
      {value ? (
        <div className="flex items-center gap-3">
          <img
            src={value}
            alt="Preview"
            className="h-12 object-contain border border-slate-200 rounded-lg bg-white p-1"
          />
          <button
            onClick={() => onChange("")}
            className="text-xs font-semibold text-red-600 hover:text-red-700"
          >
            Remove
          </button>
        </div>
      ) : (
        <div className="text-[11px] text-slate-400">Your Logo</div>
      )}
      {hint && <div className="text-[11px] text-slate-400">{hint}</div>}
    </div>
  );
}

function BillColorField({ label, value, onChange }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-9 border border-slate-200 rounded-lg bg-white p-0.5"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-2.5 py-2 text-xs font-mono border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
        />
      </div>
    </div>
  );
}

export default OpSettings;