import AsyncStorage from "@react-native-async-storage/async-storage";
import { StudySession } from "../types";

const SESSIONS_KEY = "@study_mate_sessions";
const NOTIFICATION_SETTINGS_KEY = "@study_mate_notifications";

export const storageService = {
  // Sessions
  async saveSessions(sessions: StudySession[]): Promise<void> {
    try {
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error("Error saving sessions:", error);
    }
  },

  async getSessions(): Promise<StudySession[] | null> {
    try {
      const data = await AsyncStorage.getItem(SESSIONS_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Error getting sessions:", error);
      return null;
    }
  },

  async clearSessions(): Promise<void> {
    try {
      await AsyncStorage.removeItem(SESSIONS_KEY);
    } catch (error) {
      console.error("Error clearing sessions:", error);
    }
  },

  // Notification Settings
  async saveNotificationSettings(
    settings: Record<string, boolean>
  ): Promise<void> {
    try {
      await AsyncStorage.setItem(
        NOTIFICATION_SETTINGS_KEY,
        JSON.stringify(settings)
      );
    } catch (error) {
      console.error("Error saving notification settings:", error);
    }
  },

  async getNotificationSettings(): Promise<Record<string, boolean> | null> {
    try {
      const data = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Error getting notification settings:", error);
      return null;
    }
  },
};
