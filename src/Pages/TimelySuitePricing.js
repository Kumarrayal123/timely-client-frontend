// TimelySuitePricing.js — Timely Suite pricing page with Checkout View & Backend Integration
import React, { useState, useEffect } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { API_BASE_URL } from "../config";

/* ───────────────────────── DEFAULT FALLBACK PLANS ───────────────────────── */
const DEFAULT_PLANS = [
  {
    id: "single-doctor-opd",
    name: "Solo",
    subName: "One doctor, one location",
    tag: "Starter",
    blurb:
      "A Modernised, Fully Customisable & Self-Manageable Clinic Website on the TIMELY HEALTH CARE Platform.",
    price: { old: 100, now: 59, unit: "day" },
    cta: "Get Started",
    featured: false,
    groups: [
      {
        title: "Your Own Clinic Website",
        items: [
          {
            label: "Self Manageable website",
            subItems: ["Manage as you want"],
          },
          {
            label: "OPD management",
            subItems: [
              "Customer add & records",
              "Services management",
              "Payment management",
              "Create Billing / invoices",
              "Create Prescription",
              "Discount management",
              "Customer/Doctor management",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "timely-membership",
    name: "Timely Membership",
    subName: "Complete clinic suite",
    tag: "Best Value",
    blurb:
      "The complete clinic suite — website, OPD and HR in one membership, with camp updates and basic hiring support for your growing team.",
    price: { old: 200, now: 99, unit: "day" },
    cta: "Get Started",
    featured: true,
    groups: [
      {
        title: "Everything You Need To Run & Grow",
        items: [
          {
            label: "Manageable clinic website",
            subItems: ["Self manageable website", "Manage as you want"],
          },
          {
            label: "OPD management",
            subItems: [
              "Customer add & records",
              "Services management",
              "Payment management",
              "Create Billing / invoices",
              "Create Prescription",
              "Discount management",
              "Customer/Doctor management",
            ],
          },
          {
            label: "HRMS management (up to 5 employees)",
            subItems: [
              "Employee add & records",
              "Attendance management",
              "Shift & timing management",
              "Leave management",
            ],
          },
          {
            label: "Camp updates",
            subItems: ["Publish camp details", "Update camp schedules anytime"],
          },
          {
            label: "Hiring (basic)",
            subItems: ["Post basic job requirements", "Manage applicant inquiries"],
          },
        ],
      },
    ],
  },
];

/* ───────────────────────── Helpers ───────────────────────── */
const getStoredTimelyUser = () => {
  try {
    const raw = localStorage.getItem("timelyUser");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(true));
      existingScript.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);

    setTimeout(() => {
      resolve(Boolean(window.Razorpay));
    }, 10000);
  });
};

/* ───────────────────────── Coupon Helper ───────────────────────── */
const calculateCouponSavings = (coupon, basePrice) => {
  if (!coupon || !basePrice) return 0;
  const minAmount = Number(coupon.minAmount || 0);
  if (basePrice < minAmount) return 0;
  let disc = 0;
  if (coupon.type === "percent") {
    disc = Math.round((basePrice * Number(coupon.value || 0)) / 100);
    if (coupon.maxDiscount) disc = Math.min(disc, Number(coupon.maxDiscount));
  } else if (coupon.type === "flat") {
    disc = Number(coupon.value || 0);
  }
  return Math.min(disc, basePrice);
};

/* ───────────────────────── icons ───────────────────────── */
const Check = ({ dark }) => (
  <span
    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
      dark ? "bg-white/15 text-white" : "bg-[#241f4d] text-white"
    }`}
  >
    <svg viewBox="0 0 20 20" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  </span>
);

const GreenCheck = () => (
  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
    <svg viewBox="0 0 20 20" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  </span>
);

const Spark = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
    <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z" />
  </svg>
);

const ClinicIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 21V8l8-5 8 5v13" />
    <path d="M9 21v-6h6v6" />
    <path d="M12 9v3M10.5 10.5h3" />
  </svg>
);

const SuiteIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
    <path d="M17.2 13.5v7.5M13.5 17.2H21" />
  </svg>
);

const Arrow = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

/* ───────────────────────── Confirmation View ───────────────────────── */
const OrderConfirmationView = ({ order, onBack }) => {
  const isPaid = order?.paymentStatus === "paid";

  return (
    <div className="min-h-screen bg-[#f4f5f7] px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl bg-white p-8 shadow-sm border border-gray-100 text-center">
          <div
            className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${
              isPaid ? "bg-emerald-100 text-emerald-600" : "bg-indigo-100 text-[#241f4d]"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            {isPaid ? "Payment Verified & Subscription Active" : "Request Submitted"}
          </span>

          <h1 className="mt-4 text-2xl sm:text-3xl font-black text-gray-900">
            {isPaid ? "Welcome to Timely Health!" : "We've Received Your Request"}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {isPaid
              ? `Your ${order.planName} subscription (${order.periodMonths} month${order.periodMonths > 1 ? "s" : ""}) is now active.`
              : `Our onboarding team will contact ${order.customerName} on ${order.mobile} shortly.`}
          </p>

          <div className="mt-6 rounded-2xl bg-[#f8f9fb] p-5 text-left text-sm space-y-2.5 border border-gray-100">
            <div className="flex justify-between">
              <span className="text-gray-500">Order Number</span>
              <span className="font-bold text-gray-900">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Plan</span>
              <span className="font-semibold text-gray-900">
                {order.planName} ({order.periodMonths} mo)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Name</span>
              <span className="font-medium text-gray-900">{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Mobile</span>
              <span className="font-medium text-gray-900">{order.mobile}</span>
            </div>
            {order.clinicName && (
              <div className="flex justify-between">
                <span className="text-gray-500">Clinic / Organisation</span>
                <span className="font-medium text-gray-900">{order.clinicName}</span>
              </div>
            )}
            {order.pricing?.couponCode && (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon Applied</span>
                <span className="font-semibold">
                  {order.pricing.couponCode} (-₹{Number(order.pricing.couponDiscount || 0).toLocaleString("en-IN")})
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-gray-200 pt-2.5">
              <span className="font-bold text-gray-900">{isPaid ? "Total Paid" : "Total Payable"}</span>
              <span className="text-lg font-extrabold text-[#241f4d]">
                ₹{Number(order.pricing?.totalAmount || 0).toLocaleString("en-IN")}
              </span>
            </div>
            {order.pricing?.timelyCredits > 0 && (
              <div className="flex justify-between text-indigo-700 font-semibold">
                <span>Bonus Timely Credits</span>
                <span>{order.pricing.timelyCredits.toLocaleString("en-IN")} credits</span>
              </div>
            )}
            {order.razorpayPaymentId && (
              <div className="flex justify-between text-xs text-gray-500">
                <span>Payment ID</span>
                <span className="font-mono">{order.razorpayPaymentId}</span>
              </div>
            )}
            {order.startDate && order.endDate && (
              <div className="flex justify-between text-xs text-gray-500">
                <span>Validity</span>
                <span>
                  {new Date(order.startDate).toLocaleDateString("en-IN")} –{" "}
                  {new Date(order.endDate).toLocaleDateString("en-IN")}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onBack}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#241f4d] px-6 py-3 text-sm font-bold text-white hover:bg-[#2f2a63] transition"
          >
            Back to plans
          </button>
        </div>
      </div>
    </div>
  );
};

/* ───────────────────────── Checkout View ───────────────────────── */
const CheckoutView = ({ plan, onBack }) => {
  const storedUser = getStoredTimelyUser();

  const [period, setPeriod] = useState(1);
  const [couponInput, setCouponInput] = useState("");
  const [showCouponBox, setShowCouponBox] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [applyingCode, setApplyingCode] = useState("");
  const [serverQuote, setServerQuote] = useState(null);

  // Available coupons from backend
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [couponsLoading, setCouponsLoading] = useState(false);

  // Customer / Clinic Details
  const [customerName, setCustomerName] = useState(storedUser?.fullName || "");
  const [mobile, setMobile] = useState(storedUser?.mobile || "");
  const [clinicName, setClinicName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");

  // Checkout Submission State
  const [submitting, setSubmitting] = useState(false);
  const [callbackSubmitting, setCallbackSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  // Fetch all active coupons from backend
  useEffect(() => {
    let cancelled = false;
    const fetchCoupons = async () => {
      setCouponsLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/pricing/coupons`);
        const data = await res.json();
        if (!cancelled && res.ok && data.success && Array.isArray(data.coupons)) {
          const active = data.coupons.filter(
            (c) =>
              c.isActive !== false &&
              (!c.expiresAt || new Date(c.expiresAt).getTime() > Date.now())
          );
          setAvailableCoupons(active);
        }
      } catch {
        // silently ignore if coupons fail to load
      } finally {
        if (!cancelled) setCouponsLoading(false);
      }
    };
    fetchCoupons();
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync authoritative quote from backend when plan, period, or coupon changes
  useEffect(() => {
    let cancelled = false;
    const syncQuote = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/pricing/calculate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planId: plan.id,
            period,
            couponCode: appliedCoupon?.code || null,
          }),
        });
        const data = await res.json();
        if (!cancelled && res.ok && data.success && data.pricing) {
          setServerQuote(data.pricing);
        }
      } catch {
        // Fallback to local calculation if backend is unreachable
      }
    };
    syncQuote();
    return () => {
      cancelled = true;
    };
  }, [plan.id, period, appliedCoupon?.code]);

  const monthlyPrice = serverQuote?.monthlyPrice ?? plan.price.now * 30;
  const oldMonthlyPrice = serverQuote?.oldMonthlyPrice ?? plan.price.old * 30;

  const basePrice = serverQuote?.basePrice ?? monthlyPrice * period;
  const oldBasePrice = serverQuote?.oldBasePrice ?? oldMonthlyPrice * period;

  const planDiscount = serverQuote?.planDiscount ?? oldBasePrice - basePrice;
  const planDiscountPercent = plan.price?.old
    ? Math.round(((plan.price.old - plan.price.now) / plan.price.old) * 100)
    : 0;

  let localCouponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === "percent") {
      localCouponDiscount = Math.round(basePrice * (appliedCoupon.value / 100));
    } else if (appliedCoupon.type === "flat") {
      localCouponDiscount = Math.min(appliedCoupon.value, basePrice);
    }
  }

  const couponDiscount = serverQuote ? serverQuote.couponDiscount : localCouponDiscount;
  const priceAfterCoupon = serverQuote ? serverQuote.priceAfterCoupon : basePrice - couponDiscount;
  const taxes = serverQuote ? serverQuote.gstAmount : Math.round(priceAfterCoupon * 0.18);
  const total = serverQuote ? serverQuote.totalAmount : priceAfterCoupon + taxes;

  const oldTaxes = Math.round(oldBasePrice * 0.18);
  const oldTotal = serverQuote?.oldTotalAmount ?? oldBasePrice + oldTaxes;
  const totalSaved = serverQuote?.totalSaved ?? oldTotal - total;

  const handleApplyCoupon = async (codeArg) => {
    const rawCode = typeof codeArg === "string" ? codeArg : couponInput;
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      setCouponError("Please enter or select a coupon code");
      return;
    }

    setCouponLoading(true);
    setApplyingCode(code);
    setCouponError("");
    try {
      const res = await fetch(`${API_BASE_URL}/pricing/validate-coupon`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          planId: plan.id,
          period,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setCouponError(data.message || "Invalid coupon code. Select from available coupons below.");
        return;
      }

      setAppliedCoupon(data.coupon);
      if (data.pricing) setServerQuote(data.pricing);
      setCouponError("");
      setShowCouponBox(false);
      setCouponInput("");
    } catch {
      setCouponError("Unable to verify coupon right now. Please try again.");
    } finally {
      setCouponLoading(false);
      setApplyingCode("");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setServerQuote(null);
    setCouponInput("");
    setCouponError("");
  };

  const validateCustomerFields = () => {
    if (!customerName.trim()) {
      setCheckoutError("Please enter your full name in Clinic & Contact Details.");
      return false;
    }
    const cleanDigits = mobile.replace(/\D/g, "");
    if (cleanDigits.length < 10) {
      setCheckoutError("Please enter a valid 10-digit mobile number.");
      return false;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setCheckoutError("Please enter a valid email address.");
      return false;
    }
    setCheckoutError("");
    return true;
  };

  const handleContinueCheckout = async () => {
    if (!validateCustomerFields()) return;

    setSubmitting(true);
    setCheckoutError("");

    try {
      const orderRes = await fetch(`${API_BASE_URL}/pricing/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          period,
          couponCode: appliedCoupon?.code || null,
          customerName: customerName.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          clinicName: clinicName.trim(),
          city: city.trim(),
        }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.message || "Failed to create checkout order.");
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Unable to load Razorpay payment gateway. Please check your connection.");
      }

      const cleanDigits = mobile.replace(/\D/g, "").slice(-10);

      const options = {
        key: orderData.keyId,
        amount: orderData.razorpayOrder.amount,
        currency: orderData.razorpayOrder.currency || "INR",
        name: "Timely Health",
        description: `${plan.name} (${period} month${period > 1 ? "s" : ""})`,
        order_id: orderData.razorpayOrder.id,
        prefill: {
          name: customerName.trim(),
          email: email.trim() || undefined,
          contact: cleanDigits,
        },
        notes: {
          orderNumber: orderData.order.orderNumber,
          planId: plan.id,
          periodMonths: String(period),
        },
        theme: {
          color: "#241f4d",
        },
        handler: async (razorpayResponse) => {
          try {
            const verifyRes = await fetch(`${API_BASE_URL}/pricing/verify-payment`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: orderData.order._id,
                razorpayOrderId: razorpayResponse.razorpay_order_id,
                razorpayPaymentId: razorpayResponse.razorpay_payment_id,
                razorpaySignature: razorpayResponse.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.message || "Payment verification failed.");
            }
            setCompletedOrder(verifyData.order);
            window.scrollTo({ top: 0, behavior: "smooth" });
          } catch (err) {
            setCheckoutError(err.message || "Payment verification failed.");
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async (resp) => {
        const reason = resp?.error?.description || "Payment failed";
        setCheckoutError(reason);
        setSubmitting(false);
        try {
          await fetch(`${API_BASE_URL}/pricing/payment-failed`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: orderData.order._id,
              razorpayOrderId: orderData.razorpayOrder.id,
              reason,
            }),
          });
        } catch {
          // non-blocking
        }
      });
      rzp.open();
    } catch (err) {
      setCheckoutError(err.message || "Could not start checkout. Please try again.");
      setSubmitting(false);
    }
  };

  const handleRequestCallback = async () => {
    if (!validateCustomerFields()) return;

    setCallbackSubmitting(true);
    setCheckoutError("");
    try {
      const res = await fetch(`${API_BASE_URL}/pricing/callback-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          period,
          couponCode: appliedCoupon?.code || null,
          customerName: customerName.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          clinicName: clinicName.trim(),
          city: city.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to submit callback request.");
      }
      setCompletedOrder(data.order);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setCheckoutError(err.message || "Unable to submit request. Please try again.");
    } finally {
      setCallbackSubmitting(false);
    }
  };

  if (completedOrder) {
    return <OrderConfirmationView order={completedOrder} onBack={onBack} />;
  }

  return (
    <div className="min-h-screen bg-[#f4f5f7] px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Back button */}
        <button onClick={onBack} className="mb-6 flex items-center gap-2 text-sm font-semibold text-[#241f4d] hover:underline">
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 4l-6 6 6 6M4 10h12" />
          </svg>
          Back to plans
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">Your cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Side - Cart Items & Customer Details */}
          <div className="lg:col-span-2 space-y-4">
            {/* Main Plan Card */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-50 text-[#241f4d] border border-gray-100">
                  {plan.featured ? <SuiteIcon /> : <ClinicIcon />}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{plan.name}</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Website creation and hosting</p>
                </div>
              </div>

              <div className="mt-6">
                <label className="text-sm font-semibold text-gray-700 block mb-2">Period</label>
                <div className="relative">
                  <select
                    value={period}
                    onChange={(e) => setPeriod(Number(e.target.value))}
                    className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-900 focus:border-[#3f55ff] focus:outline-none focus:ring-1 focus:ring-[#3f55ff]"
                  >
                    <option value={1}>1 month</option>
                    <option value={6}>6 months</option>
                    <option value={12}>12 months</option>
                    <option value={48}>48 months</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                  <div className="absolute inset-y-0 right-10 flex items-center pr-2">
                    <span className="text-sm font-bold text-gray-900">₹{basePrice.toLocaleString("en-IN")}</span>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-gray-500">
                  Renews after {period} month{period > 1 ? "s" : ""} at ₹{monthlyPrice.toLocaleString("en-IN")}/mo. Cancel anytime.
                </p>
              </div>

              {/* Savings Banner */}
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-[#241f4d] p-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#a78bfa]" fill="currentColor"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z" /></svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold">Unlock the biggest savings</p>
                    <p className="text-xs text-white/70">Get 1,000 Timely credits with a 48-month subscription</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPeriod(48)}
                  className="shrink-0 rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#241f4d] hover:bg-gray-100 transition"
                >
                  Switch to 48 mo
                </button>
              </div>

              {/* Included Features — SIRF MAIN LABELS */}
              <div className="mt-6 border-t border-gray-100 pt-4 space-y-3">
                {plan.groups?.[0]?.items?.slice(0, 2).map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <GreenCheck />
                    <span className="text-xs text-gray-600 font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Clinic & Contact Details Card */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <h2 className="text-base font-bold text-gray-900 mb-1">Clinic & contact details</h2>
              <p className="text-xs text-gray-500 mb-4">Required to activate your subscription and generate your GST invoice.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (checkoutError) setCheckoutError("");
                    }}
                    placeholder="Dr. / Owner name"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#3f55ff] focus:outline-none focus:ring-1 focus:ring-[#3f55ff]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value);
                      if (checkoutError) setCheckoutError("");
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#3f55ff] focus:outline-none focus:ring-1 focus:ring-[#3f55ff]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Clinic / Hospital Name
                  </label>
                  <input
                    type="text"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="e.g. City Care Clinic"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#3f55ff] focus:outline-none focus:ring-1 focus:ring-[#3f55ff]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@clinic.com"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#3f55ff] focus:outline-none focus:ring-1 focus:ring-[#3f55ff]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Hyderabad"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#3f55ff] focus:outline-none focus:ring-1 focus:ring-[#3f55ff]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Order Summary */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between font-semibold text-gray-900">
                  <span>{plan.name}</span>
                </div>

                {/* Real Price / Original */}
                <div className="flex justify-between text-gray-500">
                  <span>Real price ({period} mo)</span>
                  <span className="line-through text-gray-400">₹{oldBasePrice.toLocaleString("en-IN")}</span>
                </div>

                {/* Plan Offer Discount */}
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Plan discount ({planDiscountPercent}% off)</span>
                  <span>- ₹{planDiscount.toLocaleString("en-IN")}</span>
                </div>

                {/* Plan Price after offer */}
                <div className="flex justify-between text-gray-700 font-medium">
                  <span>Plan price ({period} mo)</span>
                  <span>₹{basePrice.toLocaleString("en-IN")}</span>
                </div>

                {/* Coupon Discount if applied */}
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Coupon ({appliedCoupon.code} - {appliedCoupon.label})</span>
                    <span>- ₹{couponDiscount.toLocaleString("en-IN")}</span>
                  </div>
                )}

                {/* Taxes */}
                <div className="flex justify-between text-gray-500">
                  <span>Taxes (18% GST)</span>
                  <span className="font-medium text-gray-900">₹{taxes.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="my-4 border-t border-gray-100" />

              <div className="flex justify-between items-end mb-4">
                <span className="text-base font-bold text-gray-900">Total</span>
                <div className="text-right">
                  <span className="text-xs text-gray-400 line-through mr-2">₹{oldTotal.toLocaleString("en-IN")}</span>
                  <span className="text-xl font-bold text-gray-900">₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Coupon Section */}
              {!appliedCoupon ? (
                <div className="mb-4">
                  {!showCouponBox ? (
                    <button
                      type="button"
                      onClick={() => setShowCouponBox(true)}
                      className="text-sm font-semibold text-[#3f55ff] hover:underline"
                    >
                      Have a coupon code? View available coupons
                    </button>
                  ) : (
                    <div className="space-y-3 rounded-2xl border border-indigo-100 bg-[#f8f9ff] p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#241f4d]">
                          Available Coupons
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setShowCouponBox(false);
                            setCouponError("");
                          }}
                          className="text-[11px] font-semibold text-gray-500 hover:text-gray-700"
                        >
                          Close
                        </button>
                      </div>

                      {/* Available Coupons List (click to apply) */}
                      {couponsLoading ? (
                        <p className="text-[11px] text-gray-500 py-2 text-center">
                          Loading available coupons...
                        </p>
                      ) : availableCoupons.length > 0 ? (
                        <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                          {availableCoupons.map((c) => {
                            const minAmount = Number(c.minAmount || 0);
                            const eligible = basePrice >= minAmount;
                            const savings = calculateCouponSavings(c, basePrice);
                            const isApplying = couponLoading && applyingCode === c.code;
                            const badgeText =
                              c.label ||
                              (c.type === "percent"
                                ? `${c.value}% OFF`
                                : `₹${c.value} OFF`);

                            return (
                              <button
                                key={c._id || c.code}
                                type="button"
                                disabled={couponLoading || !eligible}
                                onClick={() => handleApplyCoupon(c.code)}
                                className={`w-full text-left rounded-xl border p-3 transition-all ${
                                  eligible
                                    ? "border-[#3f55ff]/25 bg-white hover:border-[#3f55ff] hover:shadow-sm cursor-pointer"
                                    : "border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                    <span className="text-xs font-extrabold text-[#241f4d] tracking-wide">
                                      {c.code}
                                    </span>
                                    <span className="rounded-md bg-[#241f4d] px-1.5 py-0.5 text-[9px] font-bold text-white uppercase whitespace-nowrap">
                                      {badgeText}
                                    </span>
                                  </div>

                                  <span
                                    className={`text-[11px] font-bold shrink-0 ${
                                      eligible ? "text-[#3f55ff]" : "text-gray-400"
                                    }`}
                                  >
                                    {isApplying
                                      ? "Applying..."
                                      : eligible
                                      ? "Apply →"
                                      : "Locked"}
                                  </span>
                                </div>

                                <p className="mt-1.5 text-[11px] text-gray-500 leading-snug">
                                  {eligible ? (
                                    savings > 0 ? (
                                      <>
                                        Saves{" "}
                                        <span className="font-semibold text-emerald-600">
                                          ₹{savings.toLocaleString("en-IN")}
                                        </span>{" "}
                                        on this order
                                      </>
                                    ) : (
                                      badgeText
                                    )
                                  ) : (
                                    `Min order ₹${minAmount.toLocaleString("en-IN")} required`
                                  )}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-[11px] text-gray-500 py-2 text-center">
                          No active coupons available right now.
                        </p>
                      )}

                      {/* Manual entry fallback */}
                      <div className="pt-3 border-t border-indigo-100">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => {
                              setCouponInput(e.target.value);
                              if (couponError) setCouponError("");
                            }}
                            placeholder="Enter coupon code"
                            className="h-9 min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:border-[#3f55ff] focus:outline-none focus:ring-1 focus:ring-[#3f55ff]"
                          />
                          <button
                            type="button"
                            onClick={() => handleApplyCoupon()}
                            disabled={couponLoading}
                            className="h-9 shrink-0 rounded-lg bg-[#241f4d] px-4 text-xs font-bold text-white hover:bg-[#2f2a63] disabled:opacity-60 transition-colors"
                          >
                            {couponLoading && !applyingCode ? "..." : "Apply"}
                          </button>
                        </div>
                      </div>

                      {couponError && (
                        <p className="text-[11px] font-medium text-red-500">
                          {couponError}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mb-4 flex items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 border border-emerald-200">
                  <span className="text-xs font-bold text-emerald-700 leading-snug">
                    ✓ {appliedCoupon.code} Applied ({appliedCoupon.label})
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-[11px] font-semibold text-red-500 hover:underline shrink-0"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Total Saved Highlight */}
              <div className="rounded-lg bg-emerald-50 p-3 flex items-center gap-2 mb-4">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                <div className="text-xs font-semibold text-emerald-800">
                  You're saving <span className="font-extrabold">₹{totalSaved.toLocaleString("en-IN")}</span> today
                  {appliedCoupon && (
                    <span className="block text-[10px] font-medium text-emerald-700 mt-0.5">
                      (Includes ₹{couponDiscount.toLocaleString("en-IN")} extra coupon discount)
                    </span>
                  )}
                </div>
              </div>

              {checkoutError && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {checkoutError}
                </div>
              )}

              {/* CONTINUE BUTTON */}
              <button
                type="button"
                onClick={handleContinueCheckout}
                disabled={submitting || callbackSubmitting}
                className="h-button-v2 h-button-v2--contain-primary h-button-v2--large h-button-v2--full-width-below-small h-button-v2--shine w-100 group relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#241f4d] px-6 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:bg-[#2f2a63] hover:shadow-lg hover:shadow-[#241f4d]/30 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span className="relative z-10">
                  {submitting ? "Processing..." : "Continue"}
                </span>
                <span className="absolute inset-0 z-0 block h-full w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-btn-shine"></span>
              </button>

              <button
                type="button"
                onClick={handleRequestCallback}
                disabled={submitting || callbackSubmitting}
                className="mt-3 w-full text-center text-xs font-semibold text-[#3f55ff] hover:underline disabled:opacity-60"
              >
                {callbackSubmitting ? "Submitting request..." : "Prefer invoice or callback? Request a callback"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────────────────────── Main Page ───────────────────────── */
const TimelySuitePricing = ({ onSelectPlan }) => {
  const [plans, setPlans] = useState(DEFAULT_PLANS);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchPlans = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/pricing/plans`);
        const data = await res.json();
        if (!cancelled && res.ok && data.success && Array.isArray(data.plans) && data.plans.length > 0) {
          setPlans(data.plans);
        }
      } catch {
        // Keep DEFAULT_PLANS fallback seamlessly
      }
    };
    fetchPlans();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelect = (plan) => {
    if (typeof onSelectPlan === "function") onSelectPlan(plan);
    setSelectedPlan(plan);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* Global CSS Animations */}
      <style>
        {`
          @keyframes btn-shine {
            0% { transform: translateX(-150%) skewX(-15deg); }
            100% { transform: translateX(250%) skewX(-15deg); }
          }
          .animate-btn-shine {
            animation: btn-shine 2.5s infinite;
          }

          @keyframes badge-glow {
            0%, 100% { 
              transform: scale(1); 
              box-shadow: 0 0 0 0 rgba(63, 85, 255, 0.7); 
              background-color: #3f55ff;
            }
            50% { 
              transform: scale(1.05); 
              box-shadow: 0 0 10px 4px rgba(63, 85, 255, 0); 
              background-color: #5a6eff;
            }
          }
          .animate-badge-glow {
            animation: badge-glow 2s infinite ease-in-out;
          }
        `}
      </style>

      <Header />

      {selectedPlan ? (
        <CheckoutView plan={selectedPlan} onBack={() => setSelectedPlan(null)} />
      ) : (
        <div className="min-h-screen bg-white px-4 pb-16 pt-32 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            {/* ───────── header ───────── */}
            <div className="text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#f3f0fa] px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#241f4d]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3f55ff]" />
                Pricing Plan
                <span className="h-1.5 w-1.5 rounded-full bg-[#3f55ff]" />
              </span>

              <h1 className="mt-5 text-4xl font-black tracking-tight text-[#241f4d] sm:text-6xl">
                Timely Health Plan Pricing
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#5b5680] sm:text-base">
                Choose the plan that fits your clinic — start with a single-doctor OPD, or go all-in with the complete
                Timely Membership.
              </p>
              <p className="mt-3 text-xs font-semibold text-[#8a85a8]">* No hidden charges</p>
            </div>

            {/* ───────── plans ───────── */}
            <div className="mt-14 grid grid-cols-1 items-stretch gap-7 md:grid-cols-2">
              {plans.map((plan) => {
                const dark = plan.featured;
                const off = plan.price
                  ? Math.round(((plan.price.old - plan.price.now) / plan.price.old) * 100)
                  : 0;
                const save = plan.price ? plan.price.old - plan.price.now : 0;

                return (
                  <div
                    key={plan.id}
                    className={`group relative flex flex-col overflow-hidden rounded-[28px] p-7 transition-all duration-300 hover:-translate-y-2 sm:p-9 ${
                      dark
                        ? "bg-[#241f4d] text-white shadow-2xl shadow-[#241f4d]/30 hover:shadow-[0_30px_70px_-15px_rgba(36,31,77,0.55)]"
                        : "border border-[#e4dff2] bg-[#f3f0fa] text-[#241f4d] shadow-lg shadow-[#241f4d]/5 hover:shadow-[0_30px_60px_-20px_rgba(36,31,77,0.25)]"
                    }`}
                  >
                    {/* decorative (same-color) rings */}
                    <div
                      className={`pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border ${
                        dark ? "border-white/10" : "border-[#241f4d]/[0.06]"
                      }`}
                    />
                    <div
                      className={`pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full border ${
                        dark ? "border-white/10" : "border-[#241f4d]/[0.06]"
                      }`}
                    />
                    {dark && (
                      <div
                        className="pointer-events-none absolute inset-0 opacity-[0.07]"
                        style={{
                          backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
                          backgroundSize: "22px 22px",
                        }}
                      />
                    )}

                    {/* tag */}
                    <span
                      className={`absolute right-6 top-6 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider ${
                        dark ? "bg-white text-[#241f4d]" : "bg-[#241f4d] text-white"
                      }`}
                    >
                      {dark && <Spark />}
                      {plan.tag}
                    </span>

                    <div className="relative flex flex-1 flex-col">
                      {/* icon + name */}
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                          dark
                            ? "bg-white/10 text-white ring-1 ring-white/20"
                            : "bg-white text-[#241f4d] ring-1 ring-[#e4dff2]"
                        }`}
                      >
                        {dark ? <SuiteIcon /> : <ClinicIcon />}
                      </div>

                      {/* Title & Subtitle */}
                      <div className="mt-5 min-h-[76px]">
                        <h2 className="text-2xl font-bold tracking-tight">{plan.name}</h2>
                        <p
                          className={`mt-1.5 text-base sm:text-lg font-normal ${dark ? "text-white/60" : "text-[#5b5680]"}`}
                          style={{ fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif' }}
                        >
                          {plan.subName}
                        </p>
                      </div>

                      {/* price */}
                      <div className="mt-2 min-h-[96px]">
                        {plan.price ? (
                          <>
                            <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                              <span className="text-6xl font-black leading-none tracking-tight">
                                <span className="mr-1 align-top text-3xl font-bold opacity-60">₹</span>
                                {plan.price.now}
                              </span>
                              <span className="pb-1.5 text-sm font-semibold opacity-60">
                                / {plan.price.unit}
                              </span>
                              <span className="pb-1.5 text-xl font-bold opacity-40 line-through decoration-2">
                                ₹{plan.price.old}
                              </span>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <span className="animate-badge-glow rounded-full bg-[#3f55ff] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                                {off}% OFF
                              </span>
                              <span className="text-xs font-semibold opacity-60">
                                You save ₹{save}/day · ≈ ₹{(plan.price.now * 30).toLocaleString("en-IN")}/month
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="text-5xl font-black leading-none tracking-tight">Custom</div>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
                                Membership
                              </span>
                              <span className="text-xs font-semibold opacity-60">
                                Talk to us for your best price
                              </span>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Description */}
                      <p className={`mt-4 min-h-[60px] text-sm leading-relaxed ${dark ? "text-white/70" : "text-[#5b5680]"}`}>
                        {plan.blurb}
                      </p>

                      {/* divider */}
                      <div className="my-6 flex items-center gap-3">
                        <span className={`h-px flex-1 ${dark ? "bg-white/15" : "bg-[#241f4d]/10"}`} />
                        <span
                          className={`rounded-full px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] ${
                            dark ? "bg-white/10 text-white/80" : "bg-white text-[#241f4d]"
                          }`}
                        >
                          What you will get
                        </span>
                        <span className={`h-px flex-1 ${dark ? "bg-white/15" : "bg-[#241f4d]/10"}`} />
                      </div>

                      {/* features with clear sub-feature hierarchy */}
                      <div className="space-y-6 mb-8">
                        {plan.groups.map((g, gi) => (
                          <div key={g.title || gi}>
                            {g.title && (
                              <h3
                                className={`mb-3 text-[11px] font-black uppercase tracking-[0.16em] ${
                                  dark ? "text-white/60" : "text-[#3f55ff]"
                                }`}
                              >
                                {g.title}
                              </h3>
                            )}
                            <ul className="space-y-3">
                              {g.items.map((it) => (
                                <li key={it.label}>
                                  <div
                                    className={`flex items-start gap-3 text-sm font-medium ${
                                      dark ? "text-white/90" : "text-[#3a3566]"
                                    }`}
                                  >
                                    <Check dark={dark} />
                                    <span>{it.label}</span>
                                  </div>
                                  {it.subItems && (
                                    <ul className="mt-2 space-y-2 pl-8">
                                      {it.subItems.map((sub) => (
                                        <li
                                          key={sub}
                                          className={`flex items-start gap-2.5 text-[13px] font-medium ${
                                            dark ? "text-white/65" : "text-[#5b5680]"
                                          }`}
                                        >
                                          <span className={`mt-1.5 h-1 w-1 shrink-0 rounded-full ${dark ? "bg-white/40" : "bg-[#241f4d]/40"}`} />
                                          <span>{sub}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {/* GET STARTED CTA */}
                      <button
                        type="button"
                        onClick={() => handleSelect(plan)}
                        className={`group/btn relative mt-auto inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl px-6 py-3.5 text-sm font-extrabold transition-all duration-200 hover:-translate-y-0.5 ${
                          dark
                            ? "bg-white text-[#241f4d] shadow-lg shadow-black/20 hover:bg-[#f3f0fa]"
                            : "bg-[#241f4d] text-white shadow-lg shadow-[#241f4d]/25 hover:bg-[#2f2a63]"
                        }`}
                      >
                        <span className="relative z-10 flex items-center gap-2">
                          {plan.cta}
                          <Arrow />
                        </span>

                        {/* Shine Effect Element */}
                        <span className={`absolute inset-0 z-0 block h-full w-1/2 bg-gradient-to-r from-transparent ${dark ? "via-[#3f55ff]/30" : "via-white/20"} to-transparent animate-btn-shine`}></span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-10 text-center text-xs font-semibold text-[#8a85a8]">* Excluding GST</p>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default TimelySuitePricing;