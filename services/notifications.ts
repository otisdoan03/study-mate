import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { StudySession } from "../types";

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const notificationService = {
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#4CAF50",
      });
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === "granted";
  },

  async scheduleSessionNotification(
    session: StudySession
  ): Promise<string | null> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      console.log("Notification permission not granted");
      return null;
    }

    try {
      // Safely extract session properties to avoid proxy issues
      const sessionId = String(session?.id || "");
      const sessionDate = new Date(session?.date || new Date());
      const courseName = String(session?.courseName || "Unknown Course");
      const now = new Date();

      // Cancel existing notification for this session
      if (sessionId) {
        await this.cancelNotification(sessionId);
      }

      // Only schedule if the session is in the future
      if (sessionDate > now && sessionId) {
        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: "📚 Time to Study!",
            body: `It's time to study your planned course: ${courseName}`,
            data: { sessionId },
            sound: true,
          },
          trigger: {
            type: "date" as const,
            date: sessionDate,
          } as any,
        });

        return notificationId;
      }
    } catch (error) {
      console.error("Error scheduling notification:", error);
    }

    return null;
  },

  // Test immediate notification (works in Expo Go)
  async sendTestNotification(courseName: string): Promise<void> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      console.log("Notification permission not granted");
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "📚 Time to Study!",
          body: `It's time to study your planned course: ${courseName}`,
          sound: true,
        },
        trigger: null, // Immediate notification
      });
      console.log("Test notification sent!");
    } catch (error) {
      console.error("Error sending test notification:", error);
    }
  },

  async cancelNotification(sessionId: string): Promise<void> {
    try {
      const notifications =
        await Notifications.getAllScheduledNotificationsAsync();
      const notification = notifications.find(
        (n) => n.content.data?.sessionId === sessionId
      );

      if (notification) {
        await Notifications.cancelScheduledNotificationAsync(
          notification.identifier
        );
      }
    } catch (error) {
      console.error("Error canceling notification:", error);
    }
  },

  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error("Error canceling all notifications:", error);
    }
  },
};
