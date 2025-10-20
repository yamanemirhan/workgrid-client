export const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return null;

      if (item.trim() === "") {
        localStorage.removeItem(key);
        return null;
      }

      if (typeof item !== "string") {
        localStorage.removeItem(key);
        return null;
      }

      return item;
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error);
      try {
        localStorage.removeItem(key);
      } catch (e) {}
      return null;
    }
  },

  setItem: (key: string, value: string): boolean => {
    try {
      if (typeof value !== "string") {
        console.error(`Invalid value type for ${key}:`, typeof value);
        return false;
      }

      if (value.trim() === "") {
        console.error(`Empty value for ${key}`);
        return false;
      }

      localStorage.setItem(key, value);

      const saved = localStorage.getItem(key);
      if (saved !== value) {
        console.error(`Verification failed for ${key}`);
        localStorage.removeItem(key);
        return false;
      }

      return true;
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
      return false;
    }
  },

  removeItem: (key: string): boolean => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing ${key} from localStorage:`, error);
      return false;
    }
  },

  clear: (): boolean => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error("Error clearing localStorage:", error);
      return false;
    }
  },

  validateAndClean: (): void => {
    try {
      const keys: string[] = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) keys.push(key);
      }

      keys.forEach((key) => {
        try {
          const value = localStorage.getItem(key);

          if (value === null) return;

          if (
            typeof value !== "string" ||
            value.trim() === "" ||
            value === "undefined" ||
            value === "null" ||
            value === "[object Object]"
          ) {
            console.warn(`Cleaning invalid ${key} from localStorage:`, value);
            localStorage.removeItem(key);
            return;
          }

          // eslint-disable-next-line no-control-regex
          if (/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(value)) {
            console.warn(`Cleaning key with control characters: ${key}`);
            localStorage.removeItem(key);
            return;
          }

          if (key.includes("signalr") || key.includes("aspnetcore")) {
            try {
              if (value.startsWith("{") || value.startsWith("[")) {
                JSON.parse(value);
              }
            } catch (e) {
              console.warn(`Cleaning invalid SignalR data for ${key}`);
              localStorage.removeItem(key);
            }
          }
        } catch (error) {
          console.error(`Error validating ${key}:`, error);
          try {
            localStorage.removeItem(key);
          } catch (e) {}
        }
      });
    } catch (error) {
      console.error("Error during localStorage validation:", error);
      try {
        const safeKeys = ["auth_token", "returnUrl", "theme"];
        const backup: { [key: string]: string } = {};

        safeKeys.forEach((key) => {
          const value = localStorage.getItem(key);
          if (value) backup[key] = value;
        });

        localStorage.clear();

        Object.entries(backup).forEach(([key, value]) => {
          try {
            localStorage.setItem(key, value);
          } catch (e) {
            console.error(`Failed to restore ${key}:`, e);
          }
        });

        console.warn("localStorage was corrupted and has been cleaned");
      } catch (e) {
        console.error("Failed to clean localStorage:", e);
      }
    }
  },

  getJSON: <T = any>(key: string): T | null => {
    const value = safeLocalStorage.getItem(key);
    if (!value) return null;

    try {
      return JSON.parse(value) as T;
    } catch (error) {
      console.error(`Error parsing JSON for ${key}:`, error);
      safeLocalStorage.removeItem(key);
      return null;
    }
  },

  setJSON: <T = any>(key: string, value: T): boolean => {
    try {
      const jsonString = JSON.stringify(value);
      return safeLocalStorage.setItem(key, jsonString);
    } catch (error) {
      console.error(`Error stringifying JSON for ${key}:`, error);
      return false;
    }
  },
};
