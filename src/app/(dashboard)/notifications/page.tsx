"use client";

import { useState } from "react";
import { useNotifications } from "@/contexts/notification-context";
import { Bell, Check, CheckCheck, X, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/route-guards";
import DashboardLayout from "@/components/layout/dashboard-layout";

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    connectionState,
    markAsRead,
    markAllAsRead,
    clearNotification,
  } = useNotifications();

  const [filter, setFilter] = useState<"all" | "unread">("all");

  const filteredNotifications =
    filter === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="max-w-5xl mx-auto p-6">
          <div className="max-w-4xl mx-auto px-4">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Notifications
                  </h1>
                  <p className="text-gray-500 dark:text-gray-400 mt-1">
                    Stay updated with your workspace activities
                  </p>
                </div>

                {/* Connection Status */}
                <div className="flex items-center gap-3">
                  {connectionState === "connected" && (
                    <span className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      Live
                    </span>
                  )}
                  {connectionState === "connecting" && (
                    <span className="flex items-center gap-2 text-sm text-blue-600">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Connecting...
                    </span>
                  )}
                </div>
              </div>

              {/* Stats and Actions */}
              <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {notifications.length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Total
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-600">
                      {unreadCount}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Unread
                    </p>
                  </div>
                </div>

                {unreadCount > 0 && (
                  <Button
                    onClick={markAllAsRead}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <CheckCheck className="w-4 h-4" />
                    Mark All as Read
                  </Button>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setFilter("all")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === "all"
                    ? "bg-blue-600 text-white"
                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                onClick={() => setFilter("unread")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === "unread"
                    ? "bg-blue-600 text-white"
                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>

            {/* Notifications List */}
            <div className="space-y-3">
              {filteredNotifications.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center">
                  <Bell className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No notifications
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    {filter === "unread"
                      ? "You're all caught up!"
                      : "We'll notify you when something happens"}
                  </p>
                </div>
              ) : (
                filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm transition-all hover:shadow-md ${
                      !notification.isRead
                        ? "border-l-4 border-blue-500"
                        : "border-l-4 border-transparent"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Unread Indicator */}
                      {!notification.isRead && (
                        <div className="mt-1.5">
                          <div className="w-3 h-3 bg-blue-500 rounded-full" />
                        </div>
                      )}

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        {/* Title */}
                        {notification.title && (
                          <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">
                            {notification.title}
                          </h3>
                        )}

                        {/* Message */}
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                          {notification.message}
                        </p>

                        {/* Metadata */}
                        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-3">
                          <span>
                            {formatDistanceToNow(
                              new Date(notification.createdAt),
                              {
                                addSuffix: true,
                              }
                            )}
                          </span>
                          {notification.workspaceName && (
                            <>
                              <span>•</span>
                              <span className="font-medium">
                                {notification.workspaceName}
                              </span>
                            </>
                          )}
                          {notification.relatedUserName && (
                            <>
                              <span>•</span>
                              <span>by {notification.relatedUserName}</span>
                            </>
                          )}
                        </div>

                        {/* Related Entities */}
                        {(notification.boardTitle ||
                          notification.listTitle ||
                          notification.cardTitle) && (
                          <div className="flex items-center gap-2 flex-wrap">
                            {notification.boardTitle && (
                              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm">
                                📋 {notification.boardTitle}
                              </span>
                            )}
                            {notification.listTitle && (
                              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm">
                                📝 {notification.listTitle}
                              </span>
                            )}
                            {notification.cardTitle && (
                              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm">
                                🎯 {notification.cardTitle}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {!notification.isRead && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="p-2 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 text-gray-500 hover:text-green-600 transition-colors"
                            title="Mark as read"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                        )}
                        <button
                          onClick={() => clearNotification(notification.id)}
                          className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-500 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Back to Dashboard */}
            <div className="mt-8 text-center">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline"
              >
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
