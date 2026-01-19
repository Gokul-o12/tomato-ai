import React, { useState } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import axios from "axios"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "./components/AppSidebar"
import Dashboard from "./pages/Dashboard"
import Detector from "./pages/Detector"
import History from "./pages/History"
import LeafDetector from "./pages/LeafDetector"
import Login from "./pages/Login"

// --- NEW IMPORTS ---
import OriginalImages from "./pages/OriginalImages"
import DetectionImages from "./pages/DetectionImages"

import "./index.css"

// --- FIX: Set Token IMMEDIATELY (Outside Component) ---
const token = localStorage.getItem("token");
if (token) {
  axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

export default function App() {
  // Initialize state based on whether token exists
  const [isAuthenticated, setIsAuthenticated] = useState(!!token);

  const handleLogin = () => {
    const newToken = localStorage.getItem("token");
    if (newToken) {
        axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
        setIsAuthenticated(true);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete axios.defaults.headers.common["Authorization"];
    setIsAuthenticated(false);
  }

  return (
    <Router>
      {!isAuthenticated ? (
        <Routes>
          <Route path="*" element={<Login onLogin={handleLogin} />} />
        </Routes>
      ) : (
        <SidebarProvider>
          <AppSidebar onLogout={handleLogout} />
          
          <SidebarInset>
            <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
              <SidebarTrigger className="-ml-1" />
              <div className="h-4 w-[1px] bg-slate-200 mx-2" />
              <span className="font-semibold text-sm">Labagro Dashboard</span>
            </header>

            <div className="flex flex-1 flex-col gap-4 p-4 pt-0 bg-slate-50/50">
              <div className="min-h-[100vh] flex-1 rounded-xl bg-white md:min-h-min p-6">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/detector" element={<Detector />} />
                  <Route path="/leaf-detector" element={<LeafDetector />} />
                  <Route path="/history" element={<History />} />
                  
                  {/* --- NEW ROUTES --- */}
                  <Route path="/dataset/original" element={<OriginalImages />} />
                  <Route path="/dataset/detected" element={<DetectionImages />} />

                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </div>
            </div>
          </SidebarInset>
        </SidebarProvider>
      )}
    </Router>
  )
}