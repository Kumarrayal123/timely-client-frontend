
// import React, { useState, useEffect } from "react";

// const API_URL = "https://clientapi.timelyhealth.ai/api/clients";

// const Clients = () => {
//   const [clients, setClients] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [updatingId, setUpdatingId] = useState(null);

//   // Fetch all clients
//   const fetchClients = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await fetch(API_URL);
//       const result = await response.json();

//       if (!response.ok) {
//         throw new Error(result.message || "Failed to fetch clients");
//       }

//       const clientData = Array.isArray(result.data)
//         ? result.data
//         : [];

//       setClients(clientData);

//     } catch (err) {
//       console.error("Fetch clients error:", err);
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchClients();
//   }, []);

//   // Approve or Reject client
//   const handleStatusChange = async (clientId, status) => {
//     try {
//       setUpdatingId(clientId);
//       setError("");

//       const response = await fetch(
//         `${API_URL}/${clientId}/status`,
//         {
//           method: "PATCH",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({ status }),
//         }
//       );

//       const result = await response.json();

//       if (!response.ok) {
//         throw new Error(result.message || "Status update failed");
//       }

//       // Update client in UI
//       setClients((prevClients) =>
//         prevClients.map((client) =>
//           client._id === clientId
//             ? { ...client, status: result.data.status }
//             : client
//         )
//       );

//     } catch (err) {
//       console.error("Status update error:", err);
//       setError(err.message);
//     } finally {
//       setUpdatingId(null);
//     }
//   };

//   // Status badge
//   const getStatusStyle = (status) => {
//     switch (status) {
//       case "approved":
//         return "bg-green-100 text-green-700";

//       case "rejected":
//         return "bg-red-100 text-red-700";

//       default:
//         return "bg-yellow-100 text-yellow-700";
//     }
//   };

//   return (
//     <div className="w-full p-6">

//       {/* Header */}
//       <div className="mb-7">
//         <h1 className="text-2xl font-bold text-gray-800">
//           Clients
//         </h1>

//         <p className="text-gray-500 mt-1">
//           Manage client registrations and approval requests.
//         </p>
//       </div>

//       {/* Summary */}
//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">

//         <div className="bg-white p-4 rounded-xl shadow-sm">
//           <p className="text-sm text-gray-500">Total Clients</p>
//           <h2 className="text-2xl font-bold mt-1">
//             {clients.length}
//           </h2>
//         </div>

//         <div className="bg-yellow-50 p-4 rounded-xl">
//           <p className="text-sm text-yellow-700">Pending</p>
//           <h2 className="text-2xl font-bold text-yellow-700 mt-1">
//             {clients.filter(c => c.status === "pending").length}
//           </h2>
//         </div>

//         <div className="bg-green-50 p-4 rounded-xl">
//           <p className="text-sm text-green-700">Approved</p>
//           <h2 className="text-2xl font-bold text-green-700 mt-1">
//             {clients.filter(c => c.status === "approved").length}
//           </h2>
//         </div>

//         <div className="bg-red-50 p-4 rounded-xl">
//           <p className="text-sm text-red-700">Rejected</p>
//           <h2 className="text-2xl font-bold text-red-700 mt-1">
//             {clients.filter(c => c.status === "rejected").length}
//           </h2>
//         </div>

//       </div>

//       {/* Error */}
//       {error && (
//         <div className="mb-5 p-3 bg-red-50 text-red-600 rounded-lg">
//           {error}
//         </div>
//       )}

//       {/* Loading */}
//       {loading ? (
//         <div className="text-center py-12 text-gray-500">
//           Loading clients...
//         </div>
//       ) : clients.length === 0 ? (
//         <div className="text-center py-12 bg-gray-50 rounded-xl">
//           <p className="text-gray-600 font-medium">
//             No clients found.
//           </p>
//         </div>
//       ) : (

//         /* Clients Table */
//         <div className="bg-white rounded-xl shadow-sm overflow-x-auto">

//           <table className="w-full text-sm text-left">

//             <thead className="bg-gray-50 text-gray-600">
//               <tr>
//                 <th className="p-4">S.No</th>
//                 <th className="p-4">Client ID</th>
//                 <th className="p-4">Client Name</th>
//                 <th className="p-4">Company</th>
//                 <th className="p-4">Mobile</th>
//                 <th className="p-4">City</th>
//                 <th className="p-4">Status</th>
//                 <th className="p-4">Actions</th>
//               </tr>
//             </thead>

//             <tbody>
//               {clients.map((client, index) => (

//                 <tr
//                   key={client._id}
//                   className="border-t hover:bg-gray-50"
//                 >

//                   <td className="p-4">{index + 1}</td>

//                   <td className="p-4 font-medium text-blue-600">
//                     {client.clientId}
//                   </td>

//                   <td className="p-4 font-medium text-gray-800">
//                     {client.name}
//                   </td>

//                   <td className="p-4">
//                     {client.companyName}
//                   </td>

//                   <td className="p-4">
//                     {client.mobile}
//                   </td>

//                   <td className="p-4">
//                     {client.city}
//                   </td>

//                   {/* Status */}
//                   <td className="p-4">
//                     <span
//                       className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
//                         client.status
//                       )}`}
//                     >
//                       {client.status || "pending"}
//                     </span>
//                   </td>

//                   {/* Actions */}
//                   <td className="p-4">

//                     {client.status === "pending" ? (

//                       <div className="flex items-center gap-2">

//                         <button
//                           onClick={() =>
//                             handleStatusChange(client._id, "approved")
//                           }
//                           disabled={updatingId === client._id}
//                           className="px-3 py-2 rounded-lg bg-green-600 text-white text-xs font-medium hover:bg-green-700 disabled:opacity-50"
//                         >
//                           {updatingId === client._id
//                             ? "Updating..."
//                             : "Approve"}
//                         </button>

//                         <button
//                           onClick={() =>
//                             handleStatusChange(client._id, "rejected")
//                           }
//                           disabled={updatingId === client._id}
//                           className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50"
//                         >
//                           Reject
//                         </button>

//                       </div>

//                     ) : (

//                       <span className="text-gray-400 text-xs">
//                         No action required
//                       </span>

//                     )}

//                   </td>

//                 </tr>

//               ))}
//             </tbody>

//           </table>
//         </div>
//       )}

//     </div>
//   );
// };

// export default Clients;


import React, { useState, useEffect } from "react";

const API_URL = "http://localhost:5000/api/clients";

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // 🆕 Onboard modal state
  const [onboardClient, setOnboardClient] = useState(null);
  const [onboardForm, setOnboardForm] = useState({ email: "", password: "" });
  const [onboardStatus, setOnboardStatus] = useState("");
  const [onboardLoading, setOnboardLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Fetch all clients
  const fetchClients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch clients");
      }

      setClients(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      console.error("Fetch clients error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // Approve or Reject client
  const handleStatusChange = async (clientId, status) => {
    try {
      setUpdatingId(clientId);
      setError("");

      const response = await fetch(`${API_URL}/${clientId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Status update failed");
      }

      setClients((prev) =>
        prev.map((c) =>
          c._id === clientId ? { ...c, status: result.data.status } : c
        )
      );
    } catch (err) {
      console.error("Status update error:", err);
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // 🆕 Open onboard modal
  const openOnboardModal = (client) => {
    setOnboardClient(client);
    setOnboardForm({ email: client.email || "", password: "" });
    setOnboardStatus("");
    setShowPassword(false);
  };

  // 🆕 Close onboard modal
  const closeOnboardModal = () => {
    setOnboardClient(null);
    setOnboardForm({ email: "", password: "" });
    setOnboardStatus("");
    setShowPassword(false);
  };

  // 🆕 Generate random password
  const generatePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    let pwd = "";
    for (let i = 0; i < 8; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setOnboardForm({ ...onboardForm, password: pwd });
    setShowPassword(true);
  };

  // 🆕 Submit onboard form
  const handleOnboardSubmit = async (e) => {
    e.preventDefault();
    if (!onboardClient) return;

    setOnboardLoading(true);
    setOnboardStatus("");

    try {
      const response = await fetch(
        `${API_URL}/${onboardClient._id}/onboard`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(onboardForm),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Onboarding failed");
      }

      // Update local list
      setClients((prev) =>
        prev.map((c) =>
          c._id === onboardClient._id
            ? { ...c, ...result.data }
            : c
        )
      );

      // Show success with credentials for copying
      setOnboardStatus(
        `✅ Onboarded! Share with client → ID: ${onboardClient.clientId} | Password: ${onboardForm.password}`
      );

      // Clear form but keep modal open so admin can copy
      setOnboardForm({ email: "", password: "" });
    } catch (err) {
      console.error("Onboard error:", err);
      setOnboardStatus(`❌ ${err.message}`);
    } finally {
      setOnboardLoading(false);
    }
  };

  // Status badge style
  const getStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="w-full p-6">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-800">Clients</h1>
        <p className="text-gray-500 mt-1">
          Manage client registrations, approvals, and onboarding.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <p className="text-sm text-gray-500">Total Clients</p>
          <h2 className="text-2xl font-bold mt-1">{clients.length}</h2>
        </div>
        <div className="bg-yellow-50 p-4 rounded-xl">
          <p className="text-sm text-yellow-700">Pending</p>
          <h2 className="text-2xl font-bold text-yellow-700 mt-1">
            {clients.filter((c) => c.status === "pending").length}
          </h2>
        </div>
        <div className="bg-green-50 p-4 rounded-xl">
          <p className="text-sm text-green-700">Approved</p>
          <h2 className="text-2xl font-bold text-green-700 mt-1">
            {clients.filter((c) => c.status === "approved").length}
          </h2>
        </div>
        <div className="bg-red-50 p-4 rounded-xl">
          <p className="text-sm text-red-700">Rejected</p>
          <h2 className="text-2xl font-bold text-red-700 mt-1">
            {clients.filter((c) => c.status === "rejected").length}
          </h2>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-3 bg-red-50 text-red-600 rounded-lg">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-500">
          Loading clients...
        </div>
      ) : clients.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <p className="text-gray-600 font-medium">No clients found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-4">S.No</th>
                <th className="p-4">Client ID</th>
                <th className="p-4">Client Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Company</th>
                <th className="p-4">Mobile</th>
                <th className="p-4">City</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client, index) => (
                <tr key={client._id} className="border-t hover:bg-gray-50">
                  <td className="p-4">{index + 1}</td>
                  <td className="p-4 font-medium text-blue-600">
                    {client.clientId}
                  </td>
                  <td className="p-4 font-medium text-gray-800">
                    {client.name}
                  </td>
                  <td className="p-4 text-gray-700">
                    {client.email || <span className="text-gray-400">—</span>}
                  </td>
                  <td className="p-4">{client.companyName}</td>
                  <td className="p-4">{client.mobile}</td>
                  <td className="p-4">{client.city}</td>
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
                        client.status
                      )}`}
                    >
                      {client.status || "pending"}
                    </span>
                    {client.isOnboarded && (
                      <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700">
                        Onboarded
                      </span>
                    )}
                    {client.paymentStatus?.toLowerCase() === "paid" && (
                      <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700">
                        Paid
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="p-4">
                    {client.status === "pending" && !client.isOnboarded ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleStatusChange(client._id, "approved")
                          }
                          disabled={updatingId === client._id}
                          className="px-3 py-2 rounded-lg bg-green-600 text-white text-xs font-medium hover:bg-green-700 disabled:opacity-50"
                        >
                          {updatingId === client._id
                            ? "Updating..."
                            : "Approve"}
                        </button>
                        <button
                          onClick={() =>
                            handleStatusChange(client._id, "rejected")
                          }
                          disabled={updatingId === client._id}
                          className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    ) : client.status === "approved" && !client.isOnboarded ? (
                      <button
                        onClick={() => openOnboardModal(client)}
                        className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
                      >
                        Onboard
                      </button>
                    ) : client.isOnboarded ? (
                      <div className="text-xs text-gray-500">
                        <p className="font-medium text-gray-700">
                          {client.email}
                        </p>
                        <button
                          onClick={() => openOnboardModal(client)}
                          className="text-blue-600 hover:underline"
                        >
                          Edit login
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-xs">
                        No action required
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 🆕 ONBOARD MODAL */}
      {onboardClient && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={closeOnboardModal}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  Onboard Client
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {onboardClient.name} · {onboardClient.clientId}
                </p>
              </div>
              <button
                onClick={closeOnboardModal}
                className="text-gray-400 hover:text-gray-700 text-xl leading-none"
              >
                ✕
              </button>
            </div>

            {onboardStatus && (
              <div
                className={`mb-4 p-3 rounded-lg text-sm font-medium ${
                  onboardStatus.startsWith("✅")
                    ? "bg-green-50 text-green-700 border border-green-200 font-mono"
                    : "bg-red-50 text-red-600 border border-red-200"
                }`}
              >
                {onboardStatus}
              </div>
            )}

            <form onSubmit={handleOnboardSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Login Email *
                </label>
                <input
                  type="email"
                  required
                  value={onboardForm.email}
                  onChange={(e) =>
                    setOnboardForm({ ...onboardForm, email: e.target.value })
                  }
                  placeholder="client@company.com"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Password *
                  </label>
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    🎲 Generate
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={onboardForm.password}
                    onChange={(e) =>
                      setOnboardForm({
                        ...onboardForm,
                        password: e.target.value,
                      })
                    }
                    placeholder="Min 6 characters"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 pr-16 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={onboardLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60"
                >
                  {onboardLoading ? "Onboarding..." : "Onboard Client"}
                </button>
                <button
                  type="button"
                  onClick={closeOnboardModal}
                  className="px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;