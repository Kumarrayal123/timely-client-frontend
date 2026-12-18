import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

function ClientRegister() {
  const [formData, setFormData] = useState({
    name: "",
    doctorName: "",
    mobile: "",
    email: "",
    companyName: "",
    city: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [generatedClientId, setGeneratedClientId] = useState(""); // ✅ NEW

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });
    setGeneratedClientId(""); // ✅ reset on each submit

    const { name, doctorName, mobile, email, companyName, city } = formData;
    if (
      !name.trim() ||
      !doctorName.trim() ||
      !mobile.trim() ||
      !email.trim() ||
      !companyName.trim() ||
      !city.trim()
    ) {
      setStatus({ type: "error", message: "Please fill in all required fields." });
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/client-register`, {
        name: name.trim(),
        doctorName: doctorName.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        companyName: companyName.trim(),
        city: city.trim(),
      });

      if (response.data?.success) {
        setStatus({
          type: "success",
          message: response.data.message || "Registration submitted successfully!",
        });
        setGeneratedClientId(response.data.data?.clientId || ""); // ✅ NEW
        setFormData({
          name: "",
          doctorName: "",
          mobile: "",
          email: "",
          companyName: "",
          city: "",
        });
      } else {
        setStatus({
          type: "error",
          message: response.data?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          "Failed to submit registration. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Client Registration</h1>
          <p className="text-sm text-gray-500 mt-1">
            Register your organisation to get started
          </p>
        </div>

        {status.message && (
          <div
            className={`mb-5 rounded-lg px-4 py-3 text-sm font-medium ${
              status.type === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {status.message}
          </div>
        )}

        {/* ✅ NEW — Client ID card */}
        {generatedClientId && (
          <div className="mb-5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-5 text-center shadow-md">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-100">
              Your Client ID
            </p>
            <p className="mt-1 text-2xl font-bold tracking-wider text-white">
              {generatedClientId}
            </p>
            <p className="mt-1 text-xs text-blue-100">
              Please save this ID for future reference
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label htmlFor="doctorName" className="block text-sm font-medium text-gray-700 mb-1">
              Dr. Name <span className="text-red-500">*</span>
            </label>
            <input
              id="doctorName"
              name="doctorName"
              type="text"
              required
              value={formData.doctorName}
              onChange={handleChange}
              placeholder="Enter doctor name"
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label htmlFor="mobile" className="block text-sm font-medium text-gray-700 mb-1">
              Mobile <span className="text-red-500">*</span>
            </label>
            <input
              id="mobile"
              name="mobile"
              type="tel"
              required
              value={formData.mobile}
              onChange={handleChange}
              placeholder="Enter your mobile number"
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">
              Company Name or Organisation <span className="text-red-500">*</span>
            </label>
            <input
              id="companyName"
              name="companyName"
              type="text"
              required
              value={formData.companyName}
              onChange={handleChange}
              placeholder="Enter company or organisation name"
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
              City <span className="text-red-500">*</span>
            </label>
            <input
              id="city"
              name="city"
              type="text"
              required
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter your city"
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Submitting..." : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ClientRegister;