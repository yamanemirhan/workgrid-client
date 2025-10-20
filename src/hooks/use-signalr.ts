import { useEffect, useState, useCallback, useRef } from "react";
import signalRService from "@/lib/signalr";
import type { Notification } from "@/types/api";
import { HubConnectionState } from "@microsoft/signalr";

export type ConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting";

interface UseSignalRReturn {
  connectionState: ConnectionState;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  joinWorkspace: (workspaceId: string) => Promise<void>;
  leaveWorkspace: (workspaceId: string) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  subscribeToNotifications: (
    callback: (notification: Notification) => void
  ) => void;
}

export const useSignalR = (): UseSignalRReturn => {
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("disconnected");
  const notificationCallbackRef = useRef<
    ((notification: Notification) => void) | null
  >(null);
  const isInitializedRef = useRef(false);

  // Convert SignalR state to our connection state
  const getConnectionState = useCallback((): ConnectionState => {
    const state = signalRService.getConnectionState();

    switch (state) {
      case HubConnectionState.Connected:
        return "connected";
      case HubConnectionState.Connecting:
        return "connecting";
      case HubConnectionState.Reconnecting:
        return "reconnecting";
      case HubConnectionState.Disconnected:
      case HubConnectionState.Disconnecting:
      default:
        return "disconnected";
    }
  }, []);

  // Connect to SignalR
  const connect = useCallback(async () => {
    try {
      setConnectionState("connecting");
      await signalRService.start();
      setConnectionState(getConnectionState());
    } catch (error) {
      console.error("[useSignalR] Connection error:", error);
      setConnectionState("disconnected");
    }
  }, [getConnectionState]);

  // Disconnect from SignalR
  const disconnect = useCallback(async () => {
    try {
      await signalRService.stop();
      setConnectionState("disconnected");
    } catch (error) {
      console.error("[useSignalR] Disconnection error:", error);
    }
  }, []);

  // Join workspace group
  const joinWorkspace = useCallback(async (workspaceId: string) => {
    try {
      await signalRService.joinWorkspaceGroup(workspaceId);
    } catch (error) {
      console.error("[useSignalR] Error joining workspace:", error);
    }
  }, []);

  // Leave workspace group
  const leaveWorkspace = useCallback(async (workspaceId: string) => {
    try {
      await signalRService.leaveWorkspaceGroup(workspaceId);
    } catch (error) {
      console.error("[useSignalR] Error leaving workspace:", error);
    }
  }, []);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await signalRService.markNotificationAsRead(notificationId);
    } catch (error) {
      console.error("[useSignalR] Error marking notification as read:", error);
    }
  }, []);

  // Subscribe to notifications
  const subscribeToNotifications = useCallback(
    (callback: (notification: Notification) => void) => {
      notificationCallbackRef.current = callback;
    },
    []
  );

  // Initialize SignalR service event handlers
  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    signalRService.setOnNotificationReceived((notification) => {
      notificationCallbackRef.current?.(notification);
    });

    signalRService.setOnConnected(() => {
      console.log("[useSignalR] Connected");
      setConnectionState("connected");
    });

    signalRService.setOnDisconnected(() => {
      console.log("[useSignalR] Disconnected");
      setConnectionState("disconnected");
    });

    signalRService.setOnReconnecting(() => {
      console.log("[useSignalR] Reconnecting");
      setConnectionState("reconnecting");
    });

    signalRService.setOnReconnected(() => {
      console.log("[useSignalR] Reconnected");
      setConnectionState("connected");
    });
    return () => {
      // Don't disconnect here - let the NotificationProvider manage the lifecycle
    };
  }, []);

  return {
    connectionState,
    isConnected: connectionState === "connected",
    connect,
    disconnect,
    joinWorkspace,
    leaveWorkspace,
    markAsRead,
    subscribeToNotifications,
  };
};
