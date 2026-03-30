import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import App from "./App.jsx";
import AddProperty from "./pages/addProperty";
import AdvertismentDashboard from "./pages/advertismentDashboard";
import TenantDashboard from "./pages/tenantDashboard";
import PropertyDashboard from "./pages/propertyDashboard";
import PropertyDetail from "./pages/propertyDetail";
import Login from "./pages/Login";
import Sidebar from "./pages/sidebar";
import { supabase } from "./supabaseClient";
import "./index.css";

const Root = () => {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    async function init() {
      const {
        data: { session }
      } = await supabase.auth.getSession();
      setSession(session);
      setLoading(false);
    }

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    init();

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
        Loading...
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  return (
    <BrowserRouter>
      <div className="relative min-h-screen bg-slate-950">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        {/* Hamburger button — mobile only */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed top-4 left-4 z-30 flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 lg:hidden"
          aria-label="Open navigation"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/add-property" element={<AddProperty />} />
          <Route path="/ads" element={<AdvertismentDashboard />} />
          <Route path="/tenants" element={<TenantDashboard />} />
          <Route path="/properties" element={<PropertyDashboard />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
