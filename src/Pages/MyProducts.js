import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import { FiChevronRight, FiPackage } from "react-icons/fi";
import {
  FaHospital,
  FaUsers,
  FaCampground,
  FaBriefcase,
  FaGlobe,
} from "react-icons/fa";

// Product label → icon + title + route
const PRODUCT_CONFIG = [
  {
    match: /opd/i,
    icon: FaHospital,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    title: "OPD",
    route: "/op-dashboard",
  },
  {
    match: /hrms/i,
    icon: FaUsers,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    title: "HRMS",
    route: "/dashboard",
  },
  {
    match: /camp/i,
    icon: FaCampground,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    title: "CAMP",
    route: "/camp",
  },
  {
    match: /hiring/i,
    icon: FaBriefcase,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    title: "HIRING",
    route: "https://ingrainhire.ingrainsystems.com/client-login",
    external: true,
  },
  {
    match: /website/i,
    icon: FaGlobe,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    title: "WEBSITE",
    route: null,
  },
];

const MyProducts = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [products, setProducts] = useState([]);
  const [planName, setPlanName] = useState("");
  const [clientName, setClientName] = useState("");

  const getCustomClientId = () => {
    return (
      localStorage.getItem("customClientId") ||
      localStorage.getItem("clientCustomId") ||
      localStorage.getItem("clientId") ||
      ""
    );
  };


    const handleHireClick = () => {
    const userRole = localStorage.getItem("userRole");
    let email = "";
    let password = "";

    if (userRole === "admin") {
      email = localStorage.getItem("adminEmail") || "";
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      password = userData.password || localStorage.getItem("adminPassword") || "";
    } else if (userRole === "employee") {
      const employeeData = JSON.parse(localStorage.getItem("employeeData") || "{}");
      email = employeeData.email || localStorage.getItem("employeeEmail") || "";
      password = employeeData.password || localStorage.getItem("employeePassword") || "";
    }

    if (!email || !password) {
      alert("Please login first to access Hire.");
      return;
    }

    const params = new URLSearchParams();
    params.append("email", email);
    params.append("password", password);
    params.append("autoLogin", "true");
    params.append("role", userRole || "employee");
    params.append("clientLogin", "true");
    params.append("skipOtp", "true");

    window.open(
      `https://ingrainhire.ingrainsystems.com/client-login?${params.toString()}`,
      "_blank"
    );
  };

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const cid = getCustomClientId();
        if (!cid) {
          setError("Client ID not found. Please login again.");
          setLoading(false);
          return;
        }

        const res = await axios.get(
          `${API_BASE_URL}/clients/myplan/${cid}`,
          { params: { clientId: cid } }
        );

        if (res.data?.success && res.data?.data) {
          const d = res.data.data;
          setPlanName(d.activePlan?.planName || "");
          setClientName(d.client?.name || "");
          const rawProducts = d.activePlan?.products || [];

          const mapped = rawProducts.map((p) => {
            const cfg = PRODUCT_CONFIG.find((c) => c.match.test(p.label || ""));
            const IconComp = cfg?.icon || FiPackage;
            return {
              label: p.label,
              subItems: p.subItems || [],
              iconComp: IconComp,
              iconBg: cfg?.iconBg || "bg-slate-100",
              iconColor: cfg?.iconColor || "text-slate-600",
              title: cfg?.title || p.label,
              route: cfg?.route || null,
              external: cfg?.external || false,
            };
          });

          setProducts(mapped);
        } else {
          setError("Failed to fetch plan details.");
        }
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, []);

  const handleProductClick = (product) => {
    if (!product.route) return;

    // ✅ Hiring — credentials ke saath open karo
    if (product.external && /hiring/i.test(product.title || product.label || "")) {
      handleHireClick();
      return;
    }

    if (product.external) {
      window.location.href = product.route;
    } else {
      navigate(product.route);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-3 text-sm text-slate-500 font-medium">Loading your products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-rose-200 p-6 text-center">
          <div className="text-3xl mb-2">⚠️</div>
          <h2 className="text-lg font-bold text-slate-800 mb-1">Unable to load</h2>
          <p className="text-sm text-slate-500">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="mt-4 px-5 py-2.5 rounded-full bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-4">
      <div className="w-full">

        {/* Header */}
        <div className="mb-4">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
            Products
          </p>
          <div className="flex items-end justify-between gap-3 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {clientName ? `${clientName}'s Products` : "My Products"}
            </h1>
            {planName && (
              <span className="text-xs text-slate-500">
                Plan: <span className="font-semibold text-indigo-600">{planName}</span>
              </span>
            )}
          </div>
        </div>

        {/* Sleek Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {products.map((product, idx) => {
            const IconComp = product.iconComp;
            const clickable = !!product.route;
            return (
              <button
                key={idx}
                onClick={() => handleProductClick(product)}
                disabled={!clickable}
                className={`group flex items-center gap-3 bg-white rounded-xl border border-slate-200 px-4 py-3.5 text-left transition-all ${
                  clickable
                    ? "hover:border-indigo-300 hover:shadow-md cursor-pointer"
                    : "opacity-70 cursor-not-allowed"
                }`}
              >
                {/* Icon */}
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${product.iconBg} ${product.iconColor}`}
                >
                  <IconComp size={18} />
                </div>

                {/* Title + subtitle */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-800 group-hover:text-indigo-700 transition-colors truncate">
                    {product.title}
                  </h3>
                  {product.subItems?.length > 0 && (
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {product.subItems[0]}
                    </p>
                  )}
                </div>

                {/* Chevron */}
                {clickable && (
                  <FiChevronRight
                    size={16}
                    className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0"
                  />
                )}
              </button>
            );
          })}
        </div>

        {products.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <p className="text-sm">No products found in your plan.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProducts;