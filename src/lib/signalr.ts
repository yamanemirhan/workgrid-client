import * as signalR from "@microsoft/signalr";
import { safeLocalStorage } from "./storage";
import type { Notification } from "@/types/api";

const SIGNALR_HUB_URL = process.env.NEXT_PUBLIC_SIGNALR_HUB_URL;

class SignalRService {
  private connection: signalR.HubConnection | null = null;
  private isConnecting = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;

  // Event handlers
  private onNotificationReceived:
    | ((notification: Notification) => void)
    | null = null;
  private onConnected: (() => void) | null = null;
  private onDisconnected: (() => void) | null = null;
  private onReconnecting: (() => void) | null = null;
  private onReconnected: (() => void) | null = null;

  constructor() {
    // Don't initialize connection in constructor
  }

  private cleanSignalRStorage() {
    if (typeof window === "undefined") return;

    try {
      const signalRKeys = Object.keys(localStorage).filter(
        (key) =>
          key.includes("signalr") ||
          key.includes("aspnetcore") ||
          key.includes("Microsoft.AspNetCore.SignalR")
      );

      signalRKeys.forEach((key) => {
        try {
          const value = localStorage.getItem(key);
          if (value) {
            if (value.startsWith("{") || value.startsWith("[")) {
              JSON.parse(value);
            }
          }
        } catch (e) {
          console.warn(`[SignalR] Removing corrupted key: ${key}`);
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error("[SignalR] Error cleaning storage:", error);
    }
  }

  private initializeConnection() {
    if (!SIGNALR_HUB_URL) {
      console.error("SIGNALR_HUB_URL is not configured");
      return;
    }

    if (typeof window === "undefined") {
      console.warn("[SignalR] Cannot initialize on server side");
      return;
    }

    try {
      this.cleanSignalRStorage();

      const builder = new signalR.HubConnectionBuilder()
        .withUrl(SIGNALR_HUB_URL, {
          accessTokenFactory: () => {
            const token = safeLocalStorage.getItem("auth_token");
            return token || "";
          },
          skipNegotiation: false,
          transport:
            signalR.HttpTransportType.WebSockets |
            signalR.HttpTransportType.ServerSentEvents |
            signalR.HttpTransportType.LongPolling,
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount < 3) {
              return 3000;
            } else if (retryContext.previousRetryCount < 6) {
              return 5000;
            }
            return 10000;
          },
        });

      if (process.env.NODE_ENV === "development") {
        try {
          builder.configureLogging(signalR.LogLevel.Warning);
        } catch (e) {
          console.warn("[SignalR] Could not configure logging:", e);
        }
      }

      this.connection = builder.build();

      // Setup event handlers
      this.connection.on(
        "ReceiveNotification",
        (notification: Notification) => {
          try {
            this.onNotificationReceived?.(notification);
          } catch (error) {
            console.error("[SignalR] Error handling notification:", error);
          }
        }
      );

      // Connection lifecycle events
      this.connection.onclose((error) => {
        console.log("[SignalR] Connection closed", error);
        this.onDisconnected?.();
      });

      this.connection.onreconnecting((error) => {
        console.log("[SignalR] Reconnecting...", error);
        this.onReconnecting?.();
      });

      this.connection.onreconnected((connectionId) => {
        console.log("[SignalR] Reconnected:", connectionId);
        this.reconnectAttempts = 0;
        this.onReconnected?.();
      });
    } catch (error) {
      console.error("[SignalR] Error initializing connection:", error);
      this.connection = null;
    }
  }

  async start(): Promise<void> {
    if (typeof window === "undefined") {
      console.warn("[SignalR] Cannot start on server side");
      return;
    }

    // Initialize connection if not exists
    if (!this.connection) {
      this.initializeConnection();
    }

    if (!this.connection) {
      console.error("[SignalR] Connection not initialized");
      return;
    }

    // Check if token exists
    const token = safeLocalStorage.getItem("auth_token");
    if (!token) {
      console.warn("[SignalR] No auth token found, skipping connection");
      return;
    }

    if (
      this.connection.state === signalR.HubConnectionState.Connected ||
      this.isConnecting
    ) {
      return;
    }

    try {
      this.isConnecting = true;
      await this.connection.start();
      console.log("[SignalR] Connected successfully");
      this.reconnectAttempts = 0;
      this.onConnected?.();
    } catch (error) {
      console.error("[SignalR] Connection failed:", error);
      this.handleConnectionError();
    } finally {
      this.isConnecting = false;
    }
  }

  private async handleConnectionError() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(
        `[SignalR] Retry attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`
      );

      setTimeout(() => {
        this.start();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error("[SignalR] Max reconnect attempts reached");
      this.cleanSignalRStorage();
      this.connection = null;
    }
  }

  async stop(): Promise<void> {
    if (!this.connection) {
      return;
    }

    try {
      await this.connection.stop();
      console.log("[SignalR] Disconnected");
    } catch (error) {
      console.error("[SignalR] Error disconnecting:", error);
    }
  }

  async joinWorkspaceGroup(workspaceId: string): Promise<void> {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      console.warn("[SignalR] Cannot join workspace group - not connected");
      return;
    }

    try {
      await this.connection.invoke("JoinWorkspaceGroup", workspaceId);
      console.log(`[SignalR] Joined workspace group: ${workspaceId}`);
    } catch (error) {
      console.error("[SignalR] Error joining workspace group:", error);
    }
  }

  async leaveWorkspaceGroup(workspaceId: string): Promise<void> {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      console.warn("[SignalR] Cannot leave workspace group - not connected");
      return;
    }

    try {
      await this.connection.invoke("LeaveWorkspaceGroup", workspaceId);
      console.log(`[SignalR] Left workspace group: ${workspaceId}`);
    } catch (error) {
      console.error("[SignalR] Error leaving workspace group:", error);
    }
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      console.warn(
        "[SignalR] Cannot mark notification as read - not connected"
      );
      return;
    }

    try {
      await this.connection.invoke("MarkNotificationAsRead", notificationId);
      console.log(`[SignalR] Marked notification as read: ${notificationId}`);
    } catch (error) {
      console.error("[SignalR] Error marking notification as read:", error);
    }
  }

  // Event handler setters
  setOnNotificationReceived(handler: (notification: Notification) => void) {
    this.onNotificationReceived = handler;
  }

  setOnConnected(handler: () => void) {
    this.onConnected = handler;
  }

  setOnDisconnected(handler: () => void) {
    this.onDisconnected = handler;
  }

  setOnReconnecting(handler: () => void) {
    this.onReconnecting = handler;
  }

  setOnReconnected(handler: () => void) {
    this.onReconnected = handler;
  }

  getConnectionState(): signalR.HubConnectionState {
    return this.connection?.state ?? signalR.HubConnectionState.Disconnected;
  }

  isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}

let signalRServiceInstance: SignalRService | null = null;

const getSignalRService = (): SignalRService => {
  if (typeof window === "undefined") {
    return {
      start: async () => {},
      stop: async () => {},
      joinWorkspaceGroup: async () => {},
      leaveWorkspaceGroup: async () => {},
      markNotificationAsRead: async () => {},
      setOnNotificationReceived: () => {},
      setOnConnected: () => {},
      setOnDisconnected: () => {},
      setOnReconnecting: () => {},
      setOnReconnected: () => {},
      getConnectionState: () => signalR.HubConnectionState.Disconnected,
      isConnected: () => false,
    } as any;
  }

  if (!signalRServiceInstance) {
    signalRServiceInstance = new SignalRService();
  }

  return signalRServiceInstance;
};

export default getSignalRService();
