// src/Pages/FinalRetailPharmacySummary.jsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import {
  FaPills, FaCalendarAlt, FaMoneyBillWave, FaTimesCircle,
  FaArrowUp, FaArrowDown, FaSave, FaEdit,
  FaCheckCircle, FaEquals, FaLock, FaClinicMedical, FaFlask
} from "react-icons/fa";
import {
  FiAlertCircle, FiRefreshCw, FiX
} from "react-icons/fi";

/* ============================================================ */
/* API Base URLs                                                 */
/* ============================================================ */
const ANALYTICS_API_BASE = `${API_BASE_URL}/appointment-slots`;

/* ============================================================ */
/* Helpers                                                       */
/* ============================================================ */
const fmt = (n) => Number(n || 0).toLocaleString("en-IN");
const fmtAmt = (n) => `₹${fmt(n)}`;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const formatDateToDDMMYYYY = (dateStr) => {
  if (!dateStr) return "";
  try {
    const [y, m, d] = dateStr.split("-");
    return `${d}/${m}/${y}`;
  } catch { return dateStr; }
};

const getDaysInMonth = (year, month) => new Date(year, month, 0).getDate();

const fmtSavedAt = (v) => {
  if (!v) return "";
  const d = new Date(v);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", hour12: true });
};

const getSubmitter = () => {
  try {
    const role = localStorage.getItem("userRole");
    return role === "employee" ? (localStorage.getItem("employeeName") || "Employee") : "Admin";
  } catch { return "Admin"; }
};

/* Denominations for Cash calculation */
const DENOMINATIONS = [500, 200, 100, 50, 20, 10, 5, 2, 1];

const blankMap = () => { const m = {}; DENOMINATIONS.forEach((d) => { m[d] = ""; }); return m; };
const toQtyMap = (arr) => {
  const m = blankMap();
  (Array.isArray(arr) ? arr : []).forEach((b) => {
    const d = Number(b?.denomination), q = Number(b?.qty) || 0;
    if (DENOMINATIONS.includes(d) && q > 0) m[d] = String((Number(m[d]) || 0) + q);
  });
  return m;
};
const toBreakdownArr = (m) =>
  DENOMINATIONS.map((d) => { const q = Number(m[d]) || 0; return q > 0 ? { denomination: d, qty: q, amount: d * q } : null; }).filter(Boolean);
const sumQty = (m) => DENOMINATIONS.reduce((s, d) => s + d * (Number(m[d]) || 0), 0);
const sumAmt = (arr) => (Array.isArray(arr) ? arr : []).reduce((s, b) => s + (Number(b?.amount) || 0), 0);

const statusOf = (rcvd, system) => {
  if (!(rcvd > 0 || system > 0)) return "—";
  const diff = rcvd - system;
  return Math.abs(diff) < 0.5 ? "MATCHED" : diff > 0 ? "RCVD MORE" : "RCVD LESS";
};

/* ============================================================ */
/* Cash Denomination Input / View Popup (Pharmacy cash entry)    */
/* ============================================================ */
const CashDenominationPopup = ({ isOpen, onClose, onSave, initialDenominations = [], readOnly = false, title = "Pharmacy Cash Denominations" }) => {
  const [quantities, setQuantities] = useState({});
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setQuantities(toQtyMap(initialDenominations));
      setIsEditing(!readOnly);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialDenominations, readOnly]);

  const totalAmount = useMemo(() => sumQty(quantities), [quantities]);
  const totalNotes = useMemo(
    () => DENOMINATIONS.reduce((sum, denom) => sum + (parseInt(quantities[denom], 10) || 0), 0),
    [quantities]
  );

  if (!isOpen) return null;

  const effectiveReadOnly = readOnly && !isEditing;

  const handleQtyChange = (denom, val) => {
    if (effectiveReadOnly) return;
    if (val === "" || /^[0-9]+$/.test(val)) setQuantities((prev) => ({ ...prev, [denom]: val }));
  };

  const handleClear = () => { if (!effectiveReadOnly) setQuantities(blankMap()); };

  const handleConfirm = () => {
    onSave(totalAmount, toBreakdownArr(quantities));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[99999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-amber-300 w-full max-w-sm overflow-hidden">
        <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-orange-500 px-4 py-3 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <FaMoneyBillWave className="w-4 h-4 text-amber-50" />
            </div>
            <div>
              <h3 className="font-semibold text-sm m-0">{title}</h3>
              <p className="text-[10px] text-amber-50 font-medium m-0">
                {effectiveReadOnly ? "View Only (Saved)" : "Enter notes count"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {readOnly && (
              <button type="button" onClick={() => setIsEditing((prev) => !prev)}
                className="px-2.5 py-1 text-[10px] font-semibold rounded-lg bg-white/20 hover:bg-white/30 text-white flex items-center gap-1 transition-colors"
                title={effectiveReadOnly ? "Enable Editing" : "Lock / View Mode"}>
                {effectiveReadOnly ? <><FaEdit className="w-2.5 h-2.5" /> Edit</> : <><FaLock className="w-2.5 h-2.5" /> Lock</>}
              </button>
            )}
            <button type="button" onClick={onClose}
              className="w-7 h-7 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center text-white">
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {effectiveReadOnly && (
          <div className="bg-amber-50 border-b border-amber-200 px-3 py-1.5 flex items-center text-[11px] text-amber-900 font-bold">
            <FaLock className="w-3 h-3 text-amber-600 mr-1.5" />
            Saved entry is locked. Click 'Edit' above to modify.
          </div>
        )}

        <div className="p-3.5 max-h-[360px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b-2 border-slate-200 text-slate-600 text-[10px] uppercase font-semibold">
                <th className="py-1.5" style={{ textAlign: "left" }}>Denomination</th>
                <th className="py-1.5" style={{ textAlign: "center" }}>Count</th>
                <th className="py-1.5" style={{ textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DENOMINATIONS.map((d) => {
                const count = parseInt(quantities[d], 10) || 0;
                const amt = d * count;
                return (
                  <tr key={d} className={`hover:bg-slate-50 transition-colors ${count > 0 ? "bg-amber-50/60" : ""}`}>
                    <td className="py-1.5 font-semibold text-slate-800 whitespace-nowrap">₹{d}</td>
                    <td className="py-1.5" style={{ textAlign: "center" }}>
                      {effectiveReadOnly ? (
                        <span className={`inline-block min-w-[50px] py-1 px-2 rounded-lg font-semibold text-xs ${count > 0 ? "bg-amber-100 text-amber-900 border border-amber-300" : "text-slate-400"}`}>
                          {count || "0"}
                        </span>
                      ) : (
                        <input
                          type="text" inputMode="numeric"
                          value={quantities[d] || ""}
                          onChange={(e) => handleQtyChange(d, e.target.value)}
                          placeholder="0"
                          className="w-16 px-2 py-1 text-center border-2 border-slate-200 focus:border-amber-500 rounded-lg font-semibold text-xs outline-none transition-colors"
                        />
                      )}
                    </td>
                    <td className="py-1.5 font-semibold text-slate-900 whitespace-nowrap" style={{ textAlign: "right" }}>
                      {amt > 0 ? fmtAmt(amt) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-amber-50/70 border-t border-amber-200 px-4 py-2.5 flex items-center justify-between text-xs">
          <div className="text-amber-900 font-bold">
            Total Notes: <span className="font-semibold text-amber-950 text-sm ml-1">{totalNotes}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-amber-700 uppercase font-bold">Total: </span>
            <span className="text-base font-semibold text-amber-800">{fmtAmt(totalAmount)}</span>
          </div>
        </div>

        <div className="px-4 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
          {!effectiveReadOnly ? (
            <button type="button" onClick={handleClear}
              className="px-3.5 py-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 border border-rose-300 rounded-lg hover:bg-rose-50 transition-colors">
              Clear
            </button>
          ) : <div />}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose}
              className="px-4 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors">
              {effectiveReadOnly ? "Close" : "Cancel"}
            </button>
            {!effectiveReadOnly && (
              <button type="button" onClick={handleConfirm}
                className="px-5 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-md transition-all">
                Apply ({fmtAmt(totalAmount)})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================ */
/* Cash Reconciliation Popup — Matches Screenshot Layout         */
/* ============================================================ */
const CashReconciliationPopup = ({
  isOpen,
  onClose,
  onSave,
  saving = false,
  rowLabel = "",
  seed = null,
}) => {
  const [phEmp, setPhEmp] = useState(blankMap());
  const [phRcvd, setPhRcvd] = useState(blankMap());
  const [clEmp, setClEmp] = useState(blankMap());
  const [clRcvd, setClRcvd] = useState(blankMap());
  const [lbEmp, setLbEmp] = useState(blankMap());
  const [lbRcvd, setLbRcvd] = useState(blankMap());

  useEffect(() => {
    if (isOpen) {
      setPhEmp(toQtyMap(seed?.pharmEmp));
      setPhRcvd(toQtyMap(seed?.pharmRcvd));
      setClEmp(toQtyMap(seed?.clinicEmp));
      setClRcvd(toQtyMap(seed?.clinicRcvd));
      setLbEmp(toQtyMap(seed?.labEmp));
      setLbRcvd(toQtyMap(seed?.labRcvd));
    }
  }, [isOpen, seed]);

  // Totals per column
  const empTotals = {
    clinic: sumQty(clEmp),
    lab: sumQty(lbEmp),
    pharmacy: sumQty(phEmp),
  };
  const rcvdTotals = {
    clinic: sumQty(clRcvd),
    lab: sumQty(lbRcvd),
    pharmacy: sumQty(phRcvd),
  };

  const grandEmpTotal = empTotals.clinic + empTotals.lab + empTotals.pharmacy;
  const grandRcvdTotal = rcvdTotals.clinic + rcvdTotals.lab + rcvdTotals.pharmacy;

  if (!isOpen) return null;

  // Helper to render a single table section (Employee or Admin)
  const renderTableSection = (
    title,
    icon,
    themeColor,
    mapCl, setMapCl,
    mapLb, setMapLb,
    mapPh, setMapPh,
    totalsObj,
    isEditable = true
  ) => {
    const headerBg = themeColor === "teal" ? "bg-teal-600" : "bg-slate-600";
    const footerBg = themeColor === "teal" ? "bg-teal-600" : "bg-slate-200";
    const textColor = themeColor === "teal" ? "text-white" : "text-slate-800";
    const ringColor = themeColor === "teal" ? "focus:ring-teal-500 focus:border-teal-500" : "focus:ring-slate-400 focus:border-slate-400";

    return (
      <div className="flex-1 bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col shadow-sm">
        {/* Header */}
        <div className={`${headerBg} px-4 py-2.5 flex items-center justify-between`}>
          <div className="flex items-center gap-2 text-white">
            {icon}
            <span className="font-bold text-sm tracking-wide">{title}</span>
          </div>
          <span className="text-[10px] text-white/80 font-medium">
            {isEditable ? "Editable" : "Enter qty"}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-2 py-2 text-left font-bold text-slate-500 uppercase text-[10px] w-16">Denom</th>
                <th className="px-2 py-2 text-center font-bold text-blue-600 uppercase text-[10px] bg-blue-50/50 border-l border-slate-100">Clinic</th>
                <th className="px-2 py-2 text-center font-bold text-purple-600 uppercase text-[10px] bg-purple-50/50 border-l border-slate-100">Lab</th>
                <th className="px-2 py-2 text-center font-bold text-amber-600 uppercase text-[10px] bg-amber-50/50 border-l border-slate-100">Pharmacy</th>
                <th className="px-2 py-2 text-right font-bold text-slate-500 uppercase text-[10px] border-l border-slate-100">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DENOMINATIONS.map((d) => {
                const qCl = Number(mapCl[d]) || 0;
                const qLb = Number(mapLb[d]) || 0;
                const qPh = Number(mapPh[d]) || 0;
                const totalAmt = (qCl + qLb + qPh) * d;

                return (
                  <tr key={d} className="hover:bg-slate-50/50">
                    <td className="px-2 py-1.5 font-semibold text-slate-700 whitespace-nowrap">
                      ₹{d} <span className="text-slate-400 font-normal">×</span>
                    </td>
                    
                    {/* Clinic Input */}
                    <td className="px-1 py-1.5 border-l border-slate-100 bg-blue-50/20">
                      <input
                        type="number" min="0" placeholder="0"
                        disabled={!isEditable || saving}
                        value={mapCl[d] || ""}
                        onChange={(e) => setMapCl((p) => ({ ...p, [d]: e.target.value }))}
                        className={`w-full text-center text-xs font-semibold text-slate-800 border border-slate-200 rounded px-1 py-1 focus:outline-none focus:ring-2 ${ringColor} disabled:bg-slate-50 disabled:text-slate-400`}
                      />
                    </td>

                    {/* Lab Input */}
                    <td className="px-1 py-1.5 border-l border-slate-100 bg-purple-50/20">
                      <input
                        type="number" min="0" placeholder="0"
                        disabled={!isEditable || saving}
                        value={mapLb[d] || ""}
                        onChange={(e) => setMapLb((p) => ({ ...p, [d]: e.target.value }))}
                        className={`w-full text-center text-xs font-semibold text-slate-800 border border-slate-200 rounded px-1 py-1 focus:outline-none focus:ring-2 ${ringColor} disabled:bg-slate-50 disabled:text-slate-400`}
                      />
                    </td>

                    {/* Pharmacy Input */}
                    <td className="px-1 py-1.5 border-l border-slate-100 bg-amber-50/20">
                      <input
                        type="number" min="0" placeholder="0"
                        disabled={!isEditable || saving}
                        value={mapPh[d] || ""}
                        onChange={(e) => setMapPh((p) => ({ ...p, [d]: e.target.value }))}
                        className={`w-full text-center text-xs font-semibold text-slate-800 border border-slate-200 rounded px-1 py-1 focus:outline-none focus:ring-2 ${ringColor} disabled:bg-slate-50 disabled:text-slate-400`}
                      />
                    </td>

                    {/* Row Amount */}
                    <td className="px-2 py-1.5 text-right font-semibold text-slate-600 border-l border-slate-100 whitespace-nowrap">
                      {totalAmt > 0 ? fmt(totalAmt) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className={`${footerBg} ${textColor} font-bold`}>
                <td className="px-2 py-2 uppercase text-[10px] tracking-wider">Total</td>
                <td className="px-2 py-2 text-center border-l border-white/20">{fmtAmt(totalsObj.clinic)}</td>
                <td className="px-2 py-2 text-center border-l border-white/20">{fmtAmt(totalsObj.lab)}</td>
                <td className="px-2 py-2 text-center border-l border-white/20">{fmtAmt(totalsObj.pharmacy)}</td>
                <td className="px-2 py-2 text-right border-l border-white/20">{fmtAmt(totalsObj.clinic + totalsObj.lab + totalsObj.pharmacy)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[999999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Modal Header */}
        <div className="bg-teal-600 px-5 py-3 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <FaMoneyBillWave className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base m-0">Cash Reconciliation</h3>
              <p className="text-[11px] text-teal-100 m-0 mt-0.5">
                Reconciling for {rowLabel || "Selected Date"}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={saving}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/80 hover:bg-white/20 hover:text-white disabled:opacity-50 transition-colors">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Main Content Area */}
        <div className="p-4 flex-1 overflow-y-auto bg-slate-50">
          <div className="flex flex-col lg:flex-row gap-4 h-full">
            {/* Left Side: Employee Entry */}
            {renderTableSection(
              "EMPLOYEE ENTRY",
              <FaPills className="w-3.5 h-3.5" />,
              "slate",
              clEmp, setClEmp,
              lbEmp, setLbEmp,
              phEmp, setPhEmp,
              empTotals,
              true
            )}

            {/* Right Side: Reconciled Cash */}
            {renderTableSection(
              "Reconciled Cash",
              <FaCheckCircle className="w-3.5 h-3.5" />,
              "teal",
              clRcvd, setClRcvd,
              lbRcvd, setLbRcvd,
              phRcvd, setPhRcvd,
              rcvdTotals,
              true
            )}
          </div>
        </div>

        {/* Footer Summary & Actions */}
        <div className="bg-white border-t border-slate-200 px-5 py-3 flex-shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Employee:</span>
                <span className="font-bold text-slate-800">{fmtAmt(grandEmpTotal)}</span>
              </div>
              <span className="text-slate-300">→</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Cash Reconciliation Executive:</span>
                <span className="font-bold text-slate-800">{fmtAmt(grandRcvdTotal)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
               {/* Status Indicator could go here if needed, kept simple as per screenshot request */}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button type="button" disabled={saving}
              onClick={() => { 
                setPhEmp(blankMap()); setPhRcvd(blankMap()); 
                setClEmp(blankMap()); setClRcvd(blankMap()); 
                setLbEmp(blankMap()); setLbRcvd(blankMap()); 
              }}
              className="px-4 py-2 text-xs font-bold text-rose-600 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors disabled:opacity-50">
              Clear Both
            </button>
            
            <div className="flex items-center gap-3">
              <button type="button" onClick={onClose} disabled={saving}
                className="px-5 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50">
                Cancel
              </button>
              <button type="button" disabled={saving}
                onClick={() => onSave({
                  pharmEmpBreakdown: toBreakdownArr(phEmp),
                  pharmRcvdBreakdown: toBreakdownArr(phRcvd),
                  clinicBreakdown: toBreakdownArr(clEmp),
                  clinicRcvdBreakdown: toBreakdownArr(clRcvd),
                  labBreakdown: toBreakdownArr(lbEmp),
                  labRcvdBreakdown: toBreakdownArr(lbRcvd),
                })}
                className="px-6 py-2 text-xs font-bold text-white rounded-lg shadow-md bg-teal-600 hover:bg-teal-700 flex items-center gap-2 disabled:opacity-50 transition-colors">
                {saving ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FaSave className="w-3.5 h-3.5" />}
                {saving ? "Saving..." : `Save (${fmtAmt(grandRcvdTotal)})`}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

/* ============================================================ */
/* Main FinalRetailPharmacySummary Component                     */
/* ============================================================ */
const FinalRetailPharmacySummary = () => {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const todayStr = fmtDate(new Date());

  // ✅ DEFAULT IS "today"
  const [selectedYr, setSelectedYr] = useState(currentYear);
  const [selectedMth, setSelectedMth] = useState(currentMonth);
  const [activePreset, setActivePreset] = useState("today");
  const [fromDate, setFromDate] = useState(todayStr);
  const [toDate, setToDate] = useState(todayStr);

  // Analytics Data & Inputs
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [rowInputs, setRowInputs] = useState({});
  const [toast, setToast] = useState(null);

  // Denominations Popup (Pharmacy Cash column)
  const [cashPopupRow, setCashPopupRow] = useState(null);
  const [cashPopupReadOnly, setCashPopupReadOnly] = useState(false);

  // Cash Reconciliation Popup
  const [cashReconOpen, setCashReconOpen] = useState(false);
  const [cashReconRowKey, setCashReconRowKey] = useState(null);
  const [cashReconRowLabel, setCashReconRowLabel] = useState("");
  const [cashReconSeed, setCashReconSeed] = useState(null);
  const [cashReconSystem, setCashReconSystem] = useState({ clinic: 0, lab: 0 });
  const [cashReconSaving, setCashReconSaving] = useState(false);

  // Saving states per row
  const [savingRows, setSavingRows] = useState({});

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // --- Date Range Presets ---
  const applyPreset = (presetKey) => {
    setActivePreset(presetKey);
    const today = new Date();

    if (presetKey === "today") {
      const d = fmtDate(today);
      setFromDate(d); setToDate(d);
      setSelectedYr(today.getFullYear()); setSelectedMth(today.getMonth() + 1);
    } else if (presetKey === "yesterday") {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      const d = fmtDate(y);
      setFromDate(d); setToDate(d);
      setSelectedYr(y.getFullYear()); setSelectedMth(y.getMonth() + 1);
    } else if (presetKey === "last7") {
      const past = new Date(today);
      past.setDate(past.getDate() - 6);
      setFromDate(fmtDate(past)); setToDate(fmtDate(today));
      setSelectedYr(today.getFullYear()); setSelectedMth(today.getMonth() + 1);
    } else if (presetKey === "thisMonth") {
      setFromDate(fmtDate(new Date(today.getFullYear(), today.getMonth(), 1)));
      setToDate(fmtDate(new Date(today.getFullYear(), today.getMonth() + 1, 0)));
      setSelectedYr(today.getFullYear()); setSelectedMth(today.getMonth() + 1);
    } else if (presetKey === "lastMonth") {
      const lm = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      setFromDate(fmtDate(lm));
      setToDate(fmtDate(new Date(lm.getFullYear(), lm.getMonth() + 1, 0)));
      setSelectedYr(lm.getFullYear()); setSelectedMth(lm.getMonth() + 1);
    } else if (presetKey === "all") {
      setFromDate("2020-01-01");
      setToDate(fmtDate(today));
    }
  };

  // --- Fetch Analytics (Clinic / Lab / Retail Pharmacy & Bank Reconciliation) ---
  const fetchAnalytics = useCallback(async () => {
    let queryFrom = fromDate;
    let queryTo = toDate;

    if (activePreset === "all") {
      queryFrom = "2020-01-01";
      queryTo = new Date().toISOString().split("T")[0];
    } else if (!fromDate || !toDate) return;

    setLoading(true);
    setError(null);
    try {
      const url = `${ANALYTICS_API_BASE}/revenue-analytics?from=${queryFrom}&to=${queryTo}`;
      const res = await axios.get(url);
      if (res.data?.success) {
        const raw = res.data;

        const rpFromBank = raw.bankCredit?.retailPharmacy || {};
        const rpFromCb = raw.categoryBreakdown?.retailPharmacy || {};

        const retailPharmacy = {
          total: Number(rpFromCb.total ?? rpFromBank.total) || 0,
          cash: Number(rpFromCb.cash ?? rpFromBank.cash) || 0,
          online: Number(rpFromCb.online ?? rpFromBank.online) || 0,
          due: Number(rpFromCb.due ?? rpFromBank.due) || 0,
          footFall: Number(rpFromCb.footFall ?? rpFromBank.footFall) || 0,
        };

        const rows = Array.isArray(raw.rows)
          ? raw.rows.map((r) => {
              const rp = r.bankCredit?.retailPharmacy || {};
              const bank = r.bankCredit || {};
              const arr = (a) => (Array.isArray(a) ? a : []);
              return {
                date: r.date,
                label: r.label,
                year: r.year,
                month: r.month,
                // ✅ Clinic / Lab ka system cash (bookings se)
                // ✅ Clinic / Lab cash: employee ne jo notes bhare (saved) wahi; na ho to bookings ka system cash
                clinicSystemCash: Number(r.categoryBreakdown?.clinic?.cash) || 0,
                labSystemCash: Number(r.categoryBreakdown?.lab?.cash) || 0,
                clinicCash: sumAmt(bank.clinicCashDenominations) > 0 ? sumAmt(bank.clinicCashDenominations) : (Number(bank.clinicCashReceived) || Number(r.categoryBreakdown?.clinic?.cash) || 0),
                labCash: sumAmt(bank.labCashDenominations) > 0 ? sumAmt(bank.labCashDenominations) : (Number(bank.labCashReceived) || Number(r.categoryBreakdown?.lab?.cash) || 0),
                retailPharmacy: {
                  cash: Number(rp.cash) || 0,
                  online: Number(rp.online) || 0,
                  footFall: Number(rp.footFall) || 0,
                  total: (Number(rp.cash) || 0) + (Number(rp.online) || 0),
                },
                bankCredit: bank.bankCredit != null ? Number(bank.bankCredit) : null,
                cashReceived: bank.cashReceived != null ? Number(bank.cashReceived) : (r.cashReceived != null ? Number(r.cashReceived) : null),
                cashDiff: bank.cashDiff != null ? Number(bank.cashDiff) : (r.cashDiff != null ? Number(r.cashDiff) : null),
                cashStatus: bank.cashStatus || r.cashStatus || "",
                savedBy: bank.savedBy || "",
                savedAt: bank.savedAt || null,
                reconciledBy: bank.reconciledBy || "",
                reconciledAt: bank.reconciledAt || null,
                cashDenominations: arr(bank.cashDenominations),
                rcvdCashDenominations: arr(bank.rcvdCashDenominations),
                clinicCashDenominations: arr(bank.clinicCashDenominations),
                labCashDenominations: arr(bank.labCashDenominations),
                clinicRcvdCashDenominations: arr(bank.clinicRcvdCashDenominations),
                labRcvdCashDenominations: arr(bank.labRcvdCashDenominations),
              };
            })
          : [];

        setData({ retailPharmacy, rows });

        // Initialize row inputs
        const nextRowInputs = {};
        rows.forEach((r) => {
          const hasExistingData = (r.retailPharmacy?.total > 0 || r.retailPharmacy?.footFall > 0);
          nextRowInputs[r.date] = {
            cash: r.retailPharmacy?.cash ? String(r.retailPharmacy.cash) : "",
            online: r.retailPharmacy?.online ? String(r.retailPharmacy.online) : "",
            footFall: r.retailPharmacy?.footFall ? String(r.retailPharmacy.footFall) : "",
            cashDenominations: r.cashDenominations || [],
            savedCashReceived: r.cashReceived,
            cashReceived: r.cashReceived != null ? String(r.cashReceived) : "",
            cashDiff: r.cashDiff,
            cashStatus: r.cashStatus,
            rcvdCashDenominations: r.rcvdCashDenominations || [],
            saved: hasExistingData,
          };
        });
        setRowInputs(nextRowInputs);
      } else {
        setError(res.data?.message || "Failed to fetch analytics");
        setData(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to fetch analytics");
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, activePreset]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // --- Live Calculations for Rows ---
  const daysInSelectedMonth = useMemo(() => getDaysInMonth(selectedYr, selectedMth), [selectedYr, selectedMth]);

  const emptyRow = (dStr) => ({
    date: dStr,
    clinicCash: 0,
    labCash: 0,
    clinicSystemCash: 0,
    labSystemCash: 0,
    retailPharmacy: { cash: 0, online: 0, total: 0, footFall: 0 },
    cashDenominations: [],
    rcvdCashDenominations: [],
    clinicCashDenominations: [],
    labCashDenominations: [],
    clinicRcvdCashDenominations: [],
    labRcvdCashDenominations: [],
  });

  const activeDaysList = useMemo(() => {
    if (activePreset === "monthPicker" || activePreset === "thisMonth" || activePreset === "lastMonth") {
      const arr = [];
      for (let day = 1; day <= daysInSelectedMonth; day++) {
        const dStr = `${selectedYr}-${pad(selectedMth)}-${pad(day)}`;
        const existingRow = data?.rows?.find((r) => r.date === dStr);
        arr.push({ date: dStr, label: formatDateToDDMMYYYY(dStr), row: existingRow || emptyRow(dStr) });
      }
      return arr;
    }

    if (activePreset === "today") {
      const todayDate = fmtDate(new Date());
      const existingRow = data?.rows?.find((r) => r.date === todayDate);
      return [{ date: todayDate, label: formatDateToDDMMYYYY(todayDate), row: existingRow || emptyRow(todayDate) }];
    }

    if (activePreset === "yesterday") {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yDate = fmtDate(y);
      const existingRow = data?.rows?.find((r) => r.date === yDate);
      return [{ date: yDate, label: formatDateToDDMMYYYY(yDate), row: existingRow || emptyRow(yDate) }];
    }

    return (data?.rows || []).map((r) => ({ date: r.date, label: formatDateToDDMMYYYY(r.date), row: r }));
  }, [activePreset, selectedYr, selectedMth, daysInSelectedMonth, data]);

  // ✅ Handle cell inputs change — Allows completely removing characters via Backspace
  const handleInputChange = (date, field, val) => {
    setRowInputs((prev) => ({
      ...prev,
      [date]: { ...(prev[date] || {}), [field]: val, saved: false },
    }));
  };

  // Open Cash Denominations popup for Pharmacy Cash column
  const openCashPopup = (date, isReadOnly) => {
    setCashPopupRow(date);
    setCashPopupReadOnly(Boolean(isReadOnly));
  };

  const handleCashPopupSave = (totalAmt, breakdown) => {
    if (!cashPopupRow) return;
    setRowInputs((prev) => ({
      ...prev,
      [cashPopupRow]: {
        ...(prev[cashPopupRow] || {}),
        cash: totalAmt > 0 ? String(totalAmt) : "",
        cashDenominations: breakdown,
        saved: false,
      },
    }));
    setCashPopupRow(null);
  };

  // Open Cash Reconciliation Popup (Pharmacy + Clinic + Lab)
  const openCashRecon = (rowKey, rowLabel, row, ri) => {
    setCashReconRowKey(rowKey);
    setCashReconRowLabel(rowLabel);
    setCashReconSystem({ clinic: Number(row.clinicSystemCash) || 0, lab: Number(row.labSystemCash) || 0 });
    setCashReconSeed({
      pharmEmp: ri.cashDenominations || row.cashDenominations || [],
      pharmRcvd: ri.rcvdCashDenominations || row.rcvdCashDenominations || [],
      clinicEmp: row.clinicCashDenominations || [],
      clinicRcvd: row.clinicRcvdCashDenominations || [],
      labEmp: row.labCashDenominations || [],
      labRcvd: row.labRcvdCashDenominations || [],
    });
    setCashReconOpen(true);
  };

  // Save Reconciliation from Popup
  const handleCashReconSave = async ({
    pharmEmpBreakdown, pharmRcvdBreakdown, clinicBreakdown, clinicRcvdBreakdown, labBreakdown, labRcvdBreakdown,
  }) => {
    if (!cashReconRowKey) return;
    const rowKey = cashReconRowKey;
    const ri = rowInputs[rowKey] || {};
    const baseRow = data?.rows?.find((r) => r.date === rowKey) || {};

    // Pharmacy cash: popup me employee ne jo notes bhare wahi, warna row me pehle se jo cash tha
    const empPharmTotal = sumAmt(pharmEmpBreakdown);
    const pharmCash = empPharmTotal > 0 ? empPharmTotal : (Number(ri.cash) || 0);
    const retailData = {
      cash: pharmCash,
      online: Number(ri.online) || 0,
      footFall: Number(ri.footFall) || 0,
      total: pharmCash + (Number(ri.online) || 0),
    };

    // ✅ Cash Rcvd = Pharmacy rcvd + Clinic rcvd + Lab rcvd  → system cash (Clinic + Lab + Pharmacy) se compare
    const total = sumAmt(pharmRcvdBreakdown) + sumAmt(clinicRcvdBreakdown) + sumAmt(labRcvdBreakdown);
    const clinicCashVal = sumAmt(clinicBreakdown) > 0 ? sumAmt(clinicBreakdown) : (cashReconSystem.clinic || 0);
    const labCashVal = sumAmt(labBreakdown) > 0 ? sumAmt(labBreakdown) : (cashReconSystem.lab || 0);
    const systemCash = clinicCashVal + labCashVal + pharmCash;
    const diff = total - systemCash;
    const status = statusOf(total, systemCash);

    setCashReconSaving(true);
    try {
      const res = await axios.post(`${ANALYTICS_API_BASE}/save-bank-credit`, {
        fromDate: rowKey,
        toDate: rowKey,
        rowKey,
        bankCredit: Number(baseRow.bankCredit) || 0,
        cashReceived: total,
        grandTotal: systemCash,
        cashDiff: diff,
        cashStatus: status,
        cashDenominations: pharmEmpBreakdown,
        rcvdCashDenominations: pharmRcvdBreakdown,
        clinicCashDenominations: clinicBreakdown,
        labCashDenominations: labBreakdown,
        clinicRcvdCashDenominations: clinicRcvdBreakdown,
        labRcvdCashDenominations: labRcvdBreakdown,
        clinicCashReceived: sumAmt(clinicBreakdown),
        labCashReceived: sumAmt(labBreakdown),
        clinicRcvdCashReceived: sumAmt(clinicRcvdBreakdown),
        labRcvdCashReceived: sumAmt(labRcvdBreakdown),
        reconciledBy: getSubmitter(), // ✅ reconcile karne wale ka naam
        retailPharmacy: retailData,
      });

      if (res.data?.success) {
        setRowInputs((prev) => ({
          ...prev,
          [rowKey]: {
            ...(prev[rowKey] || {}),
            cash: pharmCash > 0 ? String(pharmCash) : "",
            cashDenominations: pharmEmpBreakdown,
            cashReceived: String(total),
            savedCashReceived: total,
            cashDiff: diff,
            cashStatus: status,
            rcvdCashDenominations: pharmRcvdBreakdown,
            saved: true,
          },
        }));
        showToast(`✅ Cash reconciled! Total: ${fmtAmt(total)}`, "success");
        setCashReconOpen(false);
        setCashReconRowKey(null);
        fetchAnalytics();
      } else {
        showToast(res.data?.message || "Failed to save reconciliation", "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save reconciliation", "error");
    } finally {
      setCashReconSaving(false);
    }
  };

  // Save individual row
  const handleSaveRow = async (rowDate, row) => {
    const input = rowInputs[rowDate] || {};
    const c = parseFloat(input.cash) || 0;
    const o = parseFloat(input.online) || 0;
    const ff = parseInt(input.footFall, 10) || 0;
    const cr = input.savedCashReceived != null ? Number(input.savedCashReceived) : (parseFloat(input.cashReceived) || 0);
    const systemCash = (Number(row?.clinicCash) || 0) + (Number(row?.labCash) || 0) + c;

    const diff = cr > 0 ? (cr - systemCash) : (input.cashDiff ?? 0);
    let st = input.cashStatus || "—";
    if (cr > 0 || systemCash > 0) st = statusOf(cr, systemCash);

    setSavingRows((prev) => ({ ...prev, [rowDate]: true }));
    try {
      const res = await axios.post(`${ANALYTICS_API_BASE}/save-bank-credit`, {
        fromDate: rowDate,
        toDate: rowDate,
        rowKey: rowDate,
        bankCredit: Number(row?.bankCredit) || 0,
        cashReceived: cr,
        grandTotal: systemCash,
        cashDiff: diff,
        cashStatus: st,
        cashDenominations: input.cashDenominations || [],
        rcvdCashDenominations: input.rcvdCashDenominations || [],
        savedBy: getSubmitter(),
        retailPharmacy: { cash: c, online: o, footFall: ff, total: c + o },
      });

      if (res.data?.success) {
        showToast(`✅ Saved data for ${formatDateToDDMMYYYY(rowDate)}`);
        setRowInputs((prev) => ({
          ...prev,
          [rowDate]: { ...prev[rowDate], saved: true, cashDiff: diff, cashStatus: st },
        }));
        fetchAnalytics();
      } else {
        showToast(res.data?.message || "Failed to save", "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error saving record", "error");
    } finally {
      setSavingRows((prev) => ({ ...prev, [rowDate]: false }));
    }
  };

  // Compute Grand Totals across rows
  const totals = useMemo(() => {
    let clinic = 0, lab = 0, cash = 0, online = 0, total = 0, footFall = 0, cashRcvd = 0, reconciledCount = 0;

    activeDaysList.forEach(({ date, row }) => {
      const ri = rowInputs[date] || {};
      const c = ri.cash !== undefined && ri.cash !== "" ? parseFloat(ri.cash) || 0 : row.retailPharmacy?.cash || 0;
      const o = ri.online !== undefined && ri.online !== "" ? parseFloat(ri.online) || 0 : row.retailPharmacy?.online || 0;
      const ff = ri.footFall !== undefined && ri.footFall !== "" ? parseInt(ri.footFall, 10) || 0 : row.retailPharmacy?.footFall || 0;
      const cr = ri.savedCashReceived != null ? Number(ri.savedCashReceived) : (row.cashReceived != null ? Number(row.cashReceived) : 0);

      clinic += Number(row.clinicCash) || 0;
      lab += Number(row.labCash) || 0;
      cash += c;
      online += o;
      total += (c + o);
      footFall += ff;
      if (cr > 0) { cashRcvd += cr; reconciledCount++; }
    });

    const allCash = clinic + lab + cash;
    const cashDiff = cashRcvd - allCash;
    const cashStatus = statusOf(cashRcvd, allCash);

    return { clinic, lab, cash, online, total, footFall, allCash, cashRcvd, cashDiff, cashStatus, reconciledCount };
  }, [activeDaysList, rowInputs]);

  const statusPill = (st) =>
    st === "MATCHED" ? "bg-emerald-600 text-white border-emerald-700"
    : st === "RCVD MORE" ? "bg-blue-600 text-white border-blue-700"
    : st === "RCVD LESS" ? "bg-rose-600 text-white border-rose-700"
    : "bg-slate-200 text-slate-800 border-slate-300";


  return (
    <div className="min-h-screen bg-slate-50 p-2 sm:p-3 lg:p-4 text-slate-800">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[999999] px-5 py-3 rounded-xl shadow-2xl text-xs font-semibold text-white flex items-center gap-2.5 ${toast.type === "error" ? "bg-rose-600" : "bg-emerald-600"}`}>
          {toast.type === "error" ? <FaTimesCircle className="w-4 h-4" /> : <FaCheckCircle className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Popups */}
      <CashDenominationPopup
        isOpen={Boolean(cashPopupRow)}
        onClose={() => setCashPopupRow(null)}
        onSave={handleCashPopupSave}
        initialDenominations={cashPopupRow ? (rowInputs[cashPopupRow]?.cashDenominations || []) : []}
        readOnly={cashPopupReadOnly}
      />

      <CashReconciliationPopup
        isOpen={cashReconOpen}
        onClose={() => { if (!cashReconSaving) { setCashReconOpen(false); setCashReconRowKey(null); } }}
        onSave={handleCashReconSave}
        saving={cashReconSaving}
        rowLabel={cashReconRowLabel}
        seed={cashReconSeed}
      />

      {/* Header: Today, Yesterday, Last 7 Days, This Month, Last Month */}
      <div className="flex items-center justify-between gap-3 mb-3 bg-white border border-slate-200 rounded-lg px-3 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <FaPills className="w-4 h-4 text-amber-600" />
            <h1 className="text-sm font-semibold text-slate-900 whitespace-nowrap m-0">Reconciled</h1>
          </div>
          <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider border-l border-slate-200 pl-3">
            {fromDate ? formatDateToDDMMYYYY(fromDate) : "—"}
          </span>
        </div>

        <div className="flex items-center gap-0.5 bg-amber-50 p-0.5 rounded-md border border-amber-100">
          {[{ v: "today", l: "Today" }, { v: "yesterday", l: "Yesterday" }, { v: "last7", l: "Last 7 Days" }, { v: "thisMonth", l: "This Month" }, { v: "lastMonth", l: "Last Month" }].map((p) => (
            <button key={p.v} type="button" onClick={() => applyPreset(p.v)}
              className={`px-3 py-1.5 text-xs font-bold rounded transition-all whitespace-nowrap ${activePreset === p.v ? "bg-amber-600 text-white shadow-sm" : "text-amber-700 hover:bg-white"}`}>
              {p.l}
            </button>
          ))}
        </div>
      </div>

      {/* Loading or Error State */}
      {loading && !data && (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border-2 border-slate-200 shadow-sm">
          <FiRefreshCw className="w-10 h-10 text-amber-600 animate-spin mb-3" />
          <p className="text-sm font-semibold text-slate-700 m-0">Loading records...</p>
        </div>
      )}

      {error && (
        <div className="p-4 mb-4 bg-rose-50 border-2 border-rose-300 rounded-2xl text-rose-800 text-xs font-bold flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <FiAlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={fetchAnalytics} className="px-3 py-1.5 text-xs font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700">
            Retry
          </button>
        </div>
      )}

      {/* Main Table Card */}
      {(!loading || data) && (
        <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-blue-700 via-purple-700 to-amber-600 px-3 py-2 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white m-0 flex items-center gap-2">
              <FaCalendarAlt /> Cash Reconciliation
            </h2>
            <span className="text-[10px] font-semibold text-white/85">Clinic · Lab · Retail Pharmacy</span>
          </div>

          <div className="overflow-x-auto p-3">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr>
                  <th rowSpan={2} className="px-3 py-2 bg-blue-900 border border-blue-950 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Date</th>
                  <th className="px-3 py-2 bg-blue-800 border border-blue-950 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Clinic</th>
                  <th className="px-3 py-2 bg-purple-800 border border-purple-950 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Lab</th>
                  <th colSpan={4} className="px-3 py-2 bg-amber-600 border border-amber-800 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Retail Pharmacy</th>
                  <th rowSpan={2} className="px-3 py-2 bg-slate-700 border border-slate-900 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Total Cash</th>
                  <th rowSpan={2} className="px-3 py-2 bg-teal-700 border border-teal-900 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Cash Rcvd</th>
                  <th rowSpan={2} className="px-3 py-2 bg-teal-700 border border-teal-900 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Cash D/W</th>
                  <th rowSpan={2} className="px-3 py-2 bg-teal-700 border border-teal-900 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Cash Status</th>
                  <th rowSpan={2} className="px-3 py-2 bg-slate-700 border border-slate-900 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Reconciled By</th>
                  <th rowSpan={2} className="px-3 py-2 bg-slate-700 border border-slate-900 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Employee Submitted By</th>
                  <th rowSpan={2} className="px-3 py-2 bg-amber-600 border border-amber-800 text-white font-semibold uppercase tracking-wider text-[10px] text-center">Action</th>
                </tr>
                <tr>
                  <th className="px-2 py-1.5 bg-blue-50 border text-blue-700 font-semibold uppercase tracking-wider text-[9px] text-center">Cash</th>
                  <th className="px-2 py-1.5 bg-purple-50 border text-purple-700 font-semibold uppercase tracking-wider text-[9px] text-center">Cash</th>
                  <th className="px-2 py-1.5 bg-amber-50 border text-amber-700 font-semibold uppercase tracking-wider text-[9px] text-center">Cash</th>
                  <th className="px-2 py-1.5 bg-amber-50 border text-amber-700 font-semibold uppercase tracking-wider text-[9px] text-center">Online</th>
                  <th className="px-2 py-1.5 bg-amber-50 border text-amber-700 font-semibold uppercase tracking-wider text-[9px] text-center">Total</th>
                  <th className="px-2 py-1.5 bg-amber-50 border text-amber-700 font-semibold uppercase tracking-wider text-[9px] text-center">FootFall</th>
                </tr>
              </thead>
              <tbody>
                {activeDaysList.map(({ date, row }) => {
                  const ri = rowInputs[date] || {};
                  const isSaved = ri.saved;
                  const isSavingThis = Boolean(savingRows[date]);

                  const currentCash = ri.cash !== undefined ? ri.cash : (row.retailPharmacy?.cash ? String(row.retailPharmacy.cash) : "");
                  const currentOnline = ri.online !== undefined ? ri.online : (row.retailPharmacy?.online ? String(row.retailPharmacy.online) : "");
                  const currentFootfall = ri.footFall !== undefined ? ri.footFall : (row.retailPharmacy?.footFall ? String(row.retailPharmacy.footFall) : "");

                  const numericCash = parseFloat(currentCash) || 0;
                  const numericOnline = parseFloat(currentOnline) || 0;
                  const currentTotal = numericCash + numericOnline;

                  const clinicCash = Number(row.clinicCash) || 0;
                  const labCash = Number(row.labCash) || 0;
                  const rowAllCash = clinicCash + labCash + numericCash;

                  // Admin Cash Received (Pharmacy + Clinic + Lab)
                  const rCR = ri.savedCashReceived != null ? Number(ri.savedCashReceived) : (row.cashReceived != null ? Number(row.cashReceived) : 0);
                  const isCRSaved = rCR > 0;

                  const diff = rCR > 0 ? (rCR - rowAllCash) : (ri.cashDiff ?? row.cashDiff ?? 0);
                  const diffAbs = Math.abs(diff);

                  let statusLabel = ri.cashStatus || row.cashStatus || "—";
                  if (rCR > 0 || rowAllCash > 0) statusLabel = statusOf(rCR, rowAllCash);

                  let diffColor = "text-slate-600";
                  if (statusLabel === "MATCHED") diffColor = "text-emerald-700";
                  else if (statusLabel === "RCVD MORE") diffColor = "text-blue-700";
                  else if (statusLabel === "RCVD LESS") diffColor = "text-rose-700";

                  return (
                    <tr key={date} className={isSaved ? "bg-white" : "bg-amber-50/30"}>
                      {/* Date */}
                      <td className="px-3 py-2 border text-center font-medium text-slate-800 whitespace-nowrap">{formatDateToDDMMYYYY(date)}</td>

                      {/* Clinic Cash */}
                      <td className="px-3 py-2 border text-center font-medium text-blue-800 bg-blue-50/50">{fmt(clinicCash)}</td>

                      {/* Lab Cash */}
                      <td className="px-3 py-2 border text-center font-medium text-purple-800 bg-purple-50/50">{fmt(labCash)}</td>

                      {/* Pharmacy Cash (with Denominations modal button) */}
                      <td className="px-2 py-1 border text-center bg-amber-50/50">
                        {isSaved ? (
                          <button type="button" onClick={() => openCashPopup(date, true)} title="Click to view cash denominations"
                            className="px-2.5 py-1 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-900 font-medium text-xs transition-colors border border-amber-300">
                            {fmt(numericCash)}
                          </button>
                        ) : (
                          <div className="flex items-center justify-center gap-1">
                            <input type="number" min="0" placeholder="0" value={currentCash}
                              onChange={(e) => handleInputChange(date, "cash", e.target.value)}
                              className="w-20 px-2 py-1 text-center font-medium text-xs border border-amber-300 rounded-md focus:border-amber-600 outline-none bg-white" />
                            <button type="button" onClick={() => openCashPopup(date, false)} title="Enter Cash Denominations"
                              className="p-1.5 rounded-md text-amber-700 hover:bg-amber-100 border border-amber-300 transition-colors bg-white">
                              <FaMoneyBillWave className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Pharmacy Online */}
                      <td className="px-2 py-1 border text-center bg-amber-50/50">
                        {isSaved ? (
                          <span className="font-medium text-slate-800">{fmt(numericOnline)}</span>
                        ) : (
                          <input type="number" min="0" placeholder="0" value={currentOnline}
                            onChange={(e) => handleInputChange(date, "online", e.target.value)}
                            className="w-20 px-2 py-1 text-center font-medium text-xs border border-amber-300 rounded-md focus:border-amber-600 outline-none bg-white" />
                        )}
                      </td>

                      {/* Pharmacy Total */}
                      <td className="px-3 py-2 border text-center font-medium text-amber-800 bg-amber-50/50 whitespace-nowrap">{fmt(currentTotal)}</td>

                      {/* Footfall */}
                      <td className="px-2 py-1 border text-center bg-amber-50/50">
                        {isSaved ? (
                          <span className="font-medium text-slate-800">{currentFootfall || "0"}</span>
                        ) : (
                          <input type="number" min="0" placeholder="0" value={currentFootfall}
                            onChange={(e) => handleInputChange(date, "footFall", e.target.value)}
                            className="w-16 px-2 py-1 text-center font-medium text-xs border border-amber-300 rounded-md focus:border-amber-600 outline-none bg-white" />
                        )}
                      </td>

                      {/* Total Cash (Clinic + Lab + Pharmacy) */}
                      <td className="px-3 py-2 border text-center font-medium text-slate-900 bg-slate-100 whitespace-nowrap">{fmt(rowAllCash)}</td>

                      {/* Cash Rcvd (Reconciliation Trigger) */}
                      <td className="px-2 py-1 border text-center bg-teal-50/50">
                        <button type="button" title="Open Cash Reconciliation"
                          onClick={() => openCashRecon(date, formatDateToDDMMYYYY(date), row, ri)}
                          className={`px-3 py-1 rounded-md text-xs font-medium border transition-all ${
                            isCRSaved ? "bg-white text-teal-800 border-teal-400 hover:bg-teal-50" : "bg-teal-600 text-white border-teal-700 hover:bg-teal-700"
                          }`}>
                          {rCR > 0 ? fmtAmt(rCR) : "Reconcile"}
                        </button>
                        {isCRSaved && (
                          <div className="text-[9px] font-medium text-teal-700 flex items-center justify-center gap-0.5 mt-0.5">
                            <FaCheckCircle className="w-2 h-2 text-teal-600" /> Reconciled
                          </div>
                        )}
                      </td>

                      {/* Cash D/W (Difference) */}
                      <td className={`px-3 py-2 border text-center font-medium bg-teal-50/30 ${diffColor}`}>
                        {statusLabel === "—" ? "—" : diffAbs < 0.5 ? "0" : (diff > 0 ? `+${fmt(diffAbs)}` : `−${fmt(diffAbs)}`)}
                      </td>

                      {/* Cash Status */}
                      <td className="px-2 py-1 border text-center bg-teal-50/30">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider border ${statusPill(statusLabel)}`}>
                          {statusLabel === "MATCHED" && <FaEquals className="w-2.5 h-2.5" />}
                          {statusLabel === "RCVD MORE" && <FaArrowUp className="w-2.5 h-2.5" />}
                          {statusLabel === "RCVD LESS" && <FaArrowDown className="w-2.5 h-2.5" />}
                          {statusLabel}
                        </span>
                      </td>

                      {/* Reconciled By (+ time) */}
                      <td className="px-2 py-1 border text-center bg-slate-50 whitespace-nowrap">
                        {row.reconciledBy ? (
                          <div className="leading-tight">
                            <div className="text-[11px] font-medium text-slate-700">{row.reconciledBy}</div>
                            {row.reconciledAt && <div className="text-[9px] text-slate-400 mt-0.5">{fmtSavedAt(row.reconciledAt)}</div>}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">—</span>
                        )}
                      </td>

                      {/* Employee Submitted By (+ updated at) */}
                      <td className="px-2 py-1 border text-center bg-slate-50 whitespace-nowrap">
                        {row.savedBy ? (
                          <div className="leading-tight">
                            <div className="text-[11px] font-medium text-slate-700">{row.savedBy}</div>
                            {row.savedAt && <div className="text-[9px] text-slate-400 mt-0.5">{fmtSavedAt(row.savedAt)}</div>}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">—</span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="px-2 py-1 border text-center">
                        {isSaved ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300 font-medium text-[11px]">
                              <FaCheckCircle className="w-3 h-3 text-emerald-600" /> Saved
                            </span>
                            <button type="button" title="Edit Entry"
                              onClick={() => setRowInputs((p) => ({ ...p, [date]: { ...(p[date] || {}), saved: false } }))}
                              className="p-1.5 rounded-md text-slate-500 hover:text-amber-700 hover:bg-amber-50 border border-slate-200 transition-colors">
                              <FaEdit className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button type="button" onClick={() => handleSaveRow(date, row)} disabled={isSavingThis}
                            className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs rounded-md flex items-center justify-center gap-1.5 mx-auto disabled:opacity-50 transition-all">
                            {isSavingThis ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FaSave className="w-3.5 h-3.5" />}
                            Save
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {/* Totals Row */}
                <tr className="bg-amber-50 text-slate-900 font-semibold">
                  <td className="px-3 py-2 border text-center uppercase tracking-wider text-[10px]">Total</td>
                  <td className="px-3 py-2 border text-center text-blue-700">{fmtAmt(totals.clinic)}</td>
                  <td className="px-3 py-2 border text-center text-purple-700">{fmtAmt(totals.lab)}</td>
                  <td className="px-3 py-2 border text-center text-amber-700">{fmtAmt(totals.cash)}</td>
                  <td className="px-3 py-2 border text-center text-amber-700">{fmtAmt(totals.online)}</td>
                  <td className="px-3 py-2 border text-center">{fmtAmt(totals.total)}</td>
                  <td className="px-3 py-2 border text-center">{fmt(totals.footFall)}</td>
                  <td className="px-3 py-2 border text-center">{fmtAmt(totals.allCash)}</td>
                  <td className="px-3 py-2 border text-center text-teal-700">{fmtAmt(totals.cashRcvd)}</td>
                  <td className="px-3 py-2 border text-center">{totals.cashDiff === 0 ? "₹0" : fmtAmt(totals.cashDiff)}</td>
                  <td className="px-2 py-1 border text-center">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-medium uppercase bg-white text-slate-900 border border-slate-300">{totals.cashStatus}</span>
                  </td>
                  <td className="px-3 py-2 border text-center text-slate-400">—</td>
                  <td className="px-3 py-2 border text-center text-slate-400">—</td>
                  <td className="px-3 py-2 border text-center text-slate-400">—</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinalRetailPharmacySummary;