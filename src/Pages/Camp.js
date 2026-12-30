// src/pages/Camp.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiClock, FiTool } from "react-icons/fi";

const Camp = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen bg-white flex items-center justify-center p-4 overflow-hidden">
      {/* subtle grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* back button */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="relative text-center max-w-md">
        {/* icon badge */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-900 text-white shadow-lg">
          <FiTool className="w-7 h-7" />
        </div>

        {/* small pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-blue-50 text-[11px] font-semibold uppercase tracking-widest text-blue-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Under Construction
        </div>

        {/* heading — BLUE text */}
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-blue-600">
          Coming{" "}
          <span className="bg-gradient-to-r from-blue-700 to-blue-400 bg-clip-text text-transparent">
            Soon
          </span>
        </h1>

        {/* subtitle — blue shade */}
        <p className="mt-4 text-sm sm:text-base text-blue-500/80 leading-relaxed">
          We are working on something great. This page will be live very soon.
        </p>

        {/* divider — blue shade */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-blue-400">
          <FiClock className="w-4 h-4" />
          Stay tuned — launching shortly
        </div>
      </div>
    </div>
  );
};

export default Camp;