"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useLogout } from "@/hooks/use-auth";
import { useUserWorkspaces } from "@/hooks/use-workspace";
import { toast } from "react-hot-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/contexts/auth-context";
import { CreateWorkspaceModal } from "@/components/workspace/create-workspace-modal";
import { NotificationBell } from "@/components/layout/notification-bell";
import type { UserWorkspace } from "@/types/api";

export default function Navbar() {
  const router = useRouter();
  const params = useParams();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const { user } = useAuth();
  const { data: userWorkspacesResponse, isLoading: isLoadingWorkspaces } =
    useUserWorkspaces();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [isCreateWorkspaceModalOpen, setIsCreateWorkspaceModalOpen] =
    useState(false);

  const userWorkspaces = userWorkspacesResponse?.data || [];
  const [currentWorkspace, setCurrentWorkspace] =
    useState<UserWorkspace | null>(null);

  const currentWorkspaceId = params?.workspaceId as string;

  useEffect(() => {
    if (userWorkspaces.length > 0) {
      if (currentWorkspaceId) {
        const workspaceFromUrl = userWorkspaces.find(
          (ws) => ws.id === currentWorkspaceId
        );
        if (workspaceFromUrl && workspaceFromUrl.id !== currentWorkspace?.id) {
          setCurrentWorkspace(workspaceFromUrl);
        }
      } else {
        if (currentWorkspace) {
          setCurrentWorkspace(null);
        }
      }
    }
  }, [userWorkspaces, currentWorkspaceId]);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const workspaceMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
      if (
        workspaceMenuRef.current &&
        !workspaceMenuRef.current.contains(event.target as Node)
      ) {
        setIsWorkspaceMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        toast.success("Logged out successfully!");
      },
      onError: () => {
        toast.error("Logout failed, but you will be redirected");
      },
    });
  };

  const handleWorkspaceChange = (workspace: UserWorkspace) => {
    setCurrentWorkspace(workspace);
    setIsWorkspaceMenuOpen(false);
    router.push(`/workspace/${workspace.id}`);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3 z-50">
      <div className="flex items-center justify-between">
        {/* Left side - Logo and Workspace selector */}
        <div className="flex items-center space-x-4">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">W</span>
            </div>
            <span className="font-semibold text-gray-900 dark:text-white text-lg">
              WorkGrid
            </span>
          </Link>

          {/* Workspace Selector */}
          <div className="relative" ref={workspaceMenuRef}>
            <button
              onClick={() => setIsWorkspaceMenuOpen(!isWorkspaceMenuOpen)}
              className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <span>
                {currentWorkspace?.name ||
                  (currentWorkspaceId ? "Select Workspace" : "All Workspaces")}
              </span>
              <svg
                className={`w-4 h-4 transition-transform ${
                  isWorkspaceMenuOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {isWorkspaceMenuOpen && (
              <div className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Your Workspaces
                  </div>
                  {isLoadingWorkspaces ? (
                    <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                      Loading workspaces...
                    </div>
                  ) : userWorkspaces.length === 0 ? (
                    <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                      No workspaces found
                    </div>
                  ) : (
                    userWorkspaces.map((workspace: UserWorkspace) => (
                      <button
                        key={workspace.id}
                        onClick={() => handleWorkspaceChange(workspace)}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-between ${
                          currentWorkspace?.id === workspace.id
                            ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        <span>{workspace.name}</span>
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full">
                          {workspace.ownerId === user?.id ? "Owner" : "Member"}
                        </span>
                      </button>
                    ))
                  )}
                  <div className="border-t border-gray-100 mt-1">
                    <button
                      onClick={() => {
                        setIsCreateWorkspaceModalOpen(true);
                        setIsWorkspaceMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      <span>Create new workspace</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right side - User menu and notifications */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <NotificationBell />

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {user?.name
                      ?.split(" ")
                      ?.map((n: string) => n[0])
                      ?.join("") || "U"}
                  </span>
                </div>
              )}
              <div className="hidden md:block text-left">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {user?.name || "User"}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {user?.email || ""}
                </div>
              </div>
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 top-full mt-1 w-56 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="py-1">
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {user?.name || "User"}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {user?.email || ""}
                    </div>
                  </div>
                  <Link
                    href="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Profile Settings
                  </Link>
                  <Link
                    href="/account"
                    className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Account Settings
                  </Link>
                  <Link
                    href="/billing"
                    className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Billing
                  </Link>
                  <div className="border-t border-gray-100 dark:border-gray-700">
                    <button
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoggingOut ? "Signing out..." : "Sign out"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className="md:hidden mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard"
            className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
          >
            Dashboard
          </Link>
          <Link
            href={
              currentWorkspace
                ? `/workspace/${currentWorkspace.id}`
                : "/dashboard"
            }
            className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
          >
            Boards
          </Link>
          <Link
            href={
              currentWorkspace
                ? `/workspace/${currentWorkspace.id}/members`
                : "/dashboard"
            }
            className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
          >
            Members
          </Link>
          <Link
            href={
              currentWorkspace
                ? `/workspace/${currentWorkspace.id}/settings`
                : "/dashboard"
            }
            className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
          >
            Settings
          </Link>
        </div>
      </div>

      {/* Create Workspace Modal */}
      <CreateWorkspaceModal
        isOpen={isCreateWorkspaceModalOpen}
        onClose={() => setIsCreateWorkspaceModalOpen(false)}
        onSuccess={(workspaceId) => {
          setIsCreateWorkspaceModalOpen(false);
          router.push(`/workspace/${workspaceId}`);
        }}
      />
    </nav>
  );
}
