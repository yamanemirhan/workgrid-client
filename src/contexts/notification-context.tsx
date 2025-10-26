"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useSignalR } from "@/hooks/use-signalr";
import { useAuth } from "@/contexts/auth-context";
import { notificationService } from "@/services/notification";
import type { Notification } from "@/types/api";

interface NotificationContextValue {
  notifications: Notification[];
  unreadCount: number;
  connectionState: "disconnected" | "connecting" | "connected" | "reconnecting";
  isConnected: boolean;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearNotification: (notificationId: string) => Promise<void>;
  clearAll: () => void;
  joinWorkspace: (workspaceId: string) => Promise<void>;
  leaveWorkspace: (workspaceId: string) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within NotificationProvider"
    );
  }
  return context;
};

interface NotificationProviderProps {
  children: React.ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const hasInitializedRef = useRef(false);
  const notificationIdsRef = useRef(new Set<string>());
  const isSubscribedRef = useRef(false);

  const {
    connectionState,
    isConnected,
    connect,
    disconnect,
    joinWorkspace: signalrJoinWorkspace,
    leaveWorkspace: signalrLeaveWorkspace,
    markAsRead: signalrMarkAsRead,
    subscribeToNotifications,
  } = useSignalR();

  // Calculate unread count
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Handle incoming notifications - stable reference
  const handleNotificationReceived = useCallback(
    (notification: Notification) => {
      // Duplicate check using ref
      if (notificationIdsRef.current.has(notification.id)) {
        return;
      }

      setNotifications((prev) => {
        // Double check in state
        const exists = prev.some((n) => n.id === notification.id);
        if (exists) return prev;

        // Add to tracking set
        notificationIdsRef.current.add(notification.id);

        // Add to beginning of list
        return [notification, ...prev];
      });

      // Show browser notification if permitted
      if ("Notification" in window && Notification.permission === "granted") {
        try {
          new Notification("New Notification", {
            body: notification.message || "You have a new notification",
            icon: "/favicon.ico",
            tag: notification.id,
            requireInteraction: false,
          });
        } catch (error) {
          // Silent fail for browser notifications
        }
      }
    },
    []
  );

  useEffect(() => {
    if (isSubscribedRef.current) {
      return;
    }

    console.log("[NotificationProvider] Setting up notification subscription");
    subscribeToNotifications(handleNotificationReceived);
    isSubscribedRef.current = true;
  }, [subscribeToNotifications, handleNotificationReceived]);

  // Mark notification as read
  const markAsRead = useCallback(
    async (notificationId: string) => {
      try {
        // Optimistic update
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, isRead: true } : n
          )
        );

        // API call
        await notificationService.markAsRead(notificationId);

        if (isConnected) {
          try {
            await signalrMarkAsRead(notificationId);
          } catch (e) {
            // Silent fail for SignalR
          }
        }
      } catch (error) {
        console.error("[NotificationProvider] Error marking as read:", error);

        // Revert on error
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, isRead: false } : n
          )
        );
      }
    },
    [isConnected, signalrMarkAsRead]
  );

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    const previousNotifications = [...notifications];
    try {
      // Optimistic update
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));

      // API call
      await notificationService.markAllAsRead();
    } catch (error) {
      console.error("[NotificationProvider] Error marking all as read:", error);

      // Revert on error
      setNotifications(previousNotifications);
    }
  }, [notifications]);

  // Clear single notification
  const clearNotification = useCallback(
    async (notificationId: string) => {
      const previousNotifications = [...notifications];
      try {
        // Optimistic update
        setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
        notificationIdsRef.current.delete(notificationId);

        // API call
        await notificationService.deleteNotification(notificationId);
      } catch (error) {
        console.error(
          "[NotificationProvider] Error deleting notification:",
          error
        );

        // Revert on error
        setNotifications(previousNotifications);
        notificationIdsRef.current.add(notificationId);
      }
    },
    [notifications]
  );

  // Clear all notifications
  const clearAll = useCallback(() => {
    setNotifications([]);
    notificationIdsRef.current.clear();
  }, []);

  // Join workspace
  const joinWorkspace = useCallback(
    async (workspaceId: string) => {
      if (isConnected) {
        try {
          await signalrJoinWorkspace(workspaceId);
        } catch (error) {
          // Silent fail
        }
      }
    },
    [isConnected, signalrJoinWorkspace]
  );

  // Leave workspace
  const leaveWorkspace = useCallback(
    async (workspaceId: string) => {
      if (isConnected) {
        try {
          await signalrLeaveWorkspace(workspaceId);
        } catch (error) {
          // Silent fail
        }
      }
    },
    [isConnected, signalrLeaveWorkspace]
  );

  // Load notifications and connect to SignalR when user is authenticated
  useEffect(() => {
    // Don't run if already initialized and user hasn't changed
    if (hasInitializedRef.current && user) {
      return;
    }

    let isMounted = true;

    const initializeNotifications = async () => {
      if (isAuthenticated && user) {
        console.log("[NotificationProvider] Initializing...");

        try {
          // Connect to SignalR (non-blocking)
          connect().catch((error) => {
            console.warn(
              "[NotificationProvider] SignalR connection failed (will continue without real-time notifications):",
              error
            );
          });

          if (!isMounted) return;

          // Load notifications
          if (!isLoadingNotifications) {
            setIsLoadingNotifications(true);

            try {
              const response = await notificationService.getUserNotifications(
                50
              );

              if (!isMounted) return;

              if (response.success && response.data) {
                setNotifications(response.data);

                // Update tracking set
                notificationIdsRef.current.clear();
                response.data.forEach((n) =>
                  notificationIdsRef.current.add(n.id)
                );

                console.log(`📬 Loaded ${response.data.length} notifications`);
              }
            } catch (error) {
              console.error(
                "[NotificationProvider] Failed to load notifications:",
                error
              );
            } finally {
              if (isMounted) {
                setIsLoadingNotifications(false);
              }
            }
          }

          hasInitializedRef.current = true;
        } catch (error) {
          console.error("[NotificationProvider] Initialization error:", error);
        }
      } else if (!isAuthenticated && hasInitializedRef.current) {
        console.log("[NotificationProvider] Cleaning up...");

        try {
          await disconnect();
        } catch (error) {
          // Silent fail
        }

        if (isMounted) {
          setNotifications([]);
          notificationIdsRef.current.clear();
          hasInitializedRef.current = false;
        }
      }
    };

    const timeoutId = setTimeout(initializeNotifications, 100);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [isAuthenticated, user, connect, disconnect, isLoadingNotifications]);

  // Request browser notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {
        // Silent fail
      });
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (hasInitializedRef.current) {
        disconnect().catch(() => {
          // Silent fail
        });
      }
    };
  }, [disconnect]);

  const value: NotificationContextValue = {
    notifications,
    unreadCount,
    connectionState,
    isConnected,
    markAsRead,
    markAllAsRead,
    clearNotification,
    clearAll,
    joinWorkspace,
    leaveWorkspace,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
