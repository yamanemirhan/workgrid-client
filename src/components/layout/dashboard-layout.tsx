"use client";

import { useState } from "react";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
  workspaceId?: string;
}

export default function DashboardLayout({
  children,
  workspaceId,
}: DashboardLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="min-h-screen dark:bg-gray-900 bg-gray-50">
      {/* Navbar */}
      <Navbar />

      {/* Sidebar */}
      <Sidebar
        workspaceId={workspaceId}
        isCollapsed={isSidebarCollapsed}
        onToggle={toggleSidebar}
      />

      {/* Main content */}
      <main
        className={`pt-16 transition-all duration-300 ${
          isSidebarCollapsed ? "ml-16" : "ml-64"
        }`}
      >
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
