"use client";

import React, { useState } from "react";
import { useNotifications } from "@/contexts/notification-context";
import {
  Bell,
  Loader2,
  ExternalLink,
  Check,
  X,
  CheckCheck,
  Filter,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const {
    notifications,
    unreadCount,
    connectionState,
    markAsRead,
    markAllAsRead,
    clearNotification,
  } = useNotifications();

  const filteredNotifications = showUnreadOnly
    ? notifications.filter((n) => !n.isRead)
    : notifications;

  const recentNotifications = filteredNotifications.slice(0, 5);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative">
      <button
        onClick={handleToggle}
        type="button"
        className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-red-500 text-white text-xs font-medium rounded-full flex items-center justify-center">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}

        {connectionState === "connecting" && (
          <Loader2 className="absolute -top-1 -right-1 w-3 h-3 text-blue-500 animate-spin" />
        )}
        {connectionState === "reconnecting" && (
          <Loader2 className="absolute -top-1 -right-1 w-3 h-3 text-orange-500 animate-spin" />
        )}
        {connectionState === "connected" && (
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[100]"
            onClick={() => {
              setIsOpen(false);
            }}
          />

          <div className="absolute right-0 mt-2 w-[450px] bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-[101] max-h-[600px] flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">Notifications</h3>
                  <p className="text-xs text-gray-500">
                    {showUnreadOnly
                      ? `${unreadCount} unread`
                      : `${unreadCount} unread • ${notifications.length} total`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {connectionState === "connected" && (
                    <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      Live
                    </span>
                  )}
                  {connectionState === "connecting" && (
                    <span className="flex items-center gap-1 text-xs text-blue-600">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Connecting...
                    </span>
                  )}
                </div>
              </div>

              {/* Filter and Actions Row */}
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => setShowUnreadOnly(!showUnreadOnly)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    showUnreadOnly
                      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  <Filter className="w-3 h-3" />
                  {showUnreadOnly ? "Show All" : "Unread Only"}
                </button>

                {unreadCount > 0 && (
                  <button
                    onClick={() => {
                      markAllAsRead();
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
                  >
                    <CheckCheck className="w-3 h-3" />
                    Mark All Read
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {recentNotifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">
                    {showUnreadOnly
                      ? "No unread notifications"
                      : "No notifications yet"}
                  </p>
                  <p className="text-sm mt-1">
                    {showUnreadOnly
                      ? "All caught up! 🎉"
                      : "We'll notify you when something happens"}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                        !notification.isRead
                          ? "bg-blue-50 dark:bg-blue-900/10 border-l-4 border-blue-500"
                          : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {!notification.isRead && (
                          <div className="mt-1.5">
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          {notification.title && (
                            <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-1">
                              {notification.title}
                            </p>
                          )}

                          <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                            {notification.message}
                          </p>

                          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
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
                                <span className="truncate font-medium">
                                  {notification.workspaceName}
                                </span>
                              </>
                            )}
                          </div>

                          {(notification.boardTitle ||
                            notification.listTitle ||
                            notification.cardTitle) && (
                            <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1 flex-wrap">
                              {notification.boardTitle && (
                                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">
                                  📋 {notification.boardTitle}
                                </span>
                              )}
                              {notification.listTitle && (
                                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">
                                  📝 {notification.listTitle}
                                </span>
                              )}
                              {notification.cardTitle && (
                                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">
                                  🎯 {notification.cardTitle}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {!notification.isRead && (
                            <button
                              onClick={() => markAsRead(notification.id)}
                              className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 hover:text-green-600 transition-colors"
                              title="Mark as read"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => clearNotification(notification.id)}
                            className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 hover:text-red-600 transition-colors"
                            title="Delete"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="border-t border-gray-200 dark:border-gray-700">
                <Link
                  href="/notifications"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 p-3 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium"
                >
                  <span>View All Notifications</span>
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
