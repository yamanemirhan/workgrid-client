import * as signalR from "@microsoft/signalr";
import { safeLocalStorage } from "./storage";
import type { Notification } from "@/types/api";

const SIGNALR_HUB_URL = process.env.NEXT_PUBLIC_SIGNALR_HUB_URL;

class SignalRService {
  private connection: signalR.HubConnection | null = null;
  private isConnecting = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectDelay = 2000;
  private connectionPromise: Promise<void> | null = null;
  private isManuallyDisconnected = false;

  // Event handlers
  private onNotificationReceived:
    | ((notification: Notification) => void)
    | null = null;
  private onConnected: (() => void) | null = null;
  private onDisconnected: (() => void) | null = null;
  private onReconnecting: (() => void) | null = null;
  private onReconnected: (() => void) | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      window.addEventListener("beforeunload", () => {
        this.isManuallyDisconnected = true;
        this.stop();
      });
    }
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
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      // Silent fail
    }
  }

  private initializeConnection() {
    if (!SIGNALR_HUB_URL) {
      console.warn("[SignalR] Hub URL not configured - notifications disabled");
      return;
    }

    if (typeof window === "undefined") {
      return;
    }

    if (this.connection) {
      try {
        if (this.connection.state !== signalR.HubConnectionState.Disconnected) {
          this.connection.stop();
        }
      } catch (e) {
        // Silent fail
      }
      this.connection = null;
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
          timeout: 15000,
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount < 2) {
              return 2000;
            } else if (retryContext.previousRetryCount < 4) {
              return 5000;
            }
            return null;
          },
        });

      if (process.env.NODE_ENV === "development") {
        builder.configureLogging(signalR.LogLevel.Error);
      }

      this.connection = builder.build();
      this.connection.serverTimeoutInMilliseconds = 30000;

      // Event handlers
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

      this.connection.onclose((error) => {
        if (!this.isManuallyDisconnected && error) {
          console.warn("[SignalR] Connection closed:", error.message);
        }
        this.connectionPromise = null;
        this.isConnecting = false;
        this.onDisconnected?.();
      });

      this.connection.onreconnecting((error) => {
        console.log("[SignalR] Reconnecting...");
        this.onReconnecting?.();
      });

      this.connection.onreconnected((connectionId) => {
        console.log("[SignalR] Reconnected successfully");
        this.reconnectAttempts = 0;
        this.connectionPromise = null;
        this.onReconnected?.();
      });
    } catch (error) {
      console.error("[SignalR] Initialization error:", error);
      this.connection = null;
      this.connectionPromise = null;
    }
  }

  async start(): Promise<void> {
    if (typeof window === "undefined") {
      return;
    }

    if (!SIGNALR_HUB_URL) {
      return;
    }

    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    // Initialize connection if not exists
    if (!this.connection) {
      this.initializeConnection();
    }

    if (!this.connection) {
      return;
    }

    const token = safeLocalStorage.getItem("auth_token");
    if (!token) {
      return;
    }

    if (this.connection.state === signalR.HubConnectionState.Connected) {
      return;
    }

    if (this.isConnecting) {
      return;
    }

    this.isManuallyDisconnected = false;

    try {
      this.isConnecting = true;

      this.connectionPromise = this.connection
        .start()
        .then(() => {
          console.log("[SignalR] ✓ Connected successfully");
          this.reconnectAttempts = 0;
          this.isConnecting = false;
          this.onConnected?.();
        })
        .catch((error) => {
          console.warn(
            "[SignalR] Connection failed (notifications disabled):",
            error.message
          );
          this.isConnecting = false;
          this.connectionPromise = null;

          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
          }
        });

      await this.connectionPromise;
    } catch (error) {
      this.connectionPromise = null;
    }
  }

  async stop(): Promise<void> {
    this.isManuallyDisconnected = true;
    this.connectionPromise = null;
    this.isConnecting = false;

    if (!this.connection) {
      return;
    }

    try {
      if (this.connection.state !== signalR.HubConnectionState.Disconnected) {
        await this.connection.stop();
      }
    } catch (error) {
      // Silent fail
    }
  }

  async joinWorkspaceGroup(workspaceId: string): Promise<void> {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      return;
    }

    try {
      await this.connection.invoke("JoinWorkspaceGroup", workspaceId);
      console.log(`[SignalR] Joined workspace: ${workspaceId}`);
    } catch (error) {
      console.warn("[SignalR] Could not join workspace group");
    }
  }

  async leaveWorkspaceGroup(workspaceId: string): Promise<void> {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      return;
    }

    try {
      await this.connection.invoke("LeaveWorkspaceGroup", workspaceId);
      console.log(`[SignalR] Left workspace: ${workspaceId}`);
    } catch (error) {
      console.warn("[SignalR] Could not leave workspace group");
    }
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    if (
      !this.connection ||
      this.connection.state !== signalR.HubConnectionState.Connected
    ) {
      return;
    }

    try {
      await this.connection.invoke("MarkNotificationAsRead", notificationId);
    } catch (error) {
      console.warn("[SignalR] Could not mark notification as read");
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
