import { notificationService } from "@/services/notifications";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectCourseProgress,
  selectDailyStudyData,
  selectUpcomingSessions,
} from "@/store/selectors";
import { toggleNotification } from "@/store/sessionsSlice";
import { StudySession } from "@/types";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BarChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

export default function ExploreScreen() {
  const [activeTab, setActiveTab] = useState<"analytics" | "planner">(
    "analytics"
  );
  const dailyData = useAppSelector(selectDailyStudyData);
  const courseProgress = useAppSelector(selectCourseProgress);
  const upcomingSessions = useAppSelector(selectUpcomingSessions);
  const dispatch = useAppDispatch();

  useEffect(() => {
    notificationService.requestPermissions();
  }, []);

  // Debug log
  useEffect(() => {
    const now = new Date();
    console.log("Current time:", now.toISOString());
    console.log("Upcoming Sessions:", upcomingSessions.length);
    upcomingSessions.forEach((s: StudySession) => {
      const sessionDate = new Date(s.date);
      console.log(
        `- ${s.courseName}: ${s.date} (${
          sessionDate > now ? "FUTURE" : "PAST"
        })`
      );
    });
  }, [upcomingSessions]);

  const handleTestNotification = (courseName: string) => {
    notificationService.sendTestNotification(courseName);
  };

  const renderAnalytics = () => {
    const hasData = dailyData.some((d: any) => d.minutes > 0);
    return (
      <ScrollView style={styles.tabContent}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊 Daily Study Minutes</Text>
          {hasData ? (
            <BarChart
              data={{
                labels: dailyData.map((d: any) => d.day),
                datasets: [{ data: dailyData.map((d: any) => d.minutes) }],
              }}
              width={screenWidth - 64}
              height={220}
              yAxisLabel=""
              yAxisSuffix=" min"
              chartConfig={{
                backgroundColor: "#4CAF50",
                backgroundGradientFrom: "#66BB6A",
                backgroundGradientTo: "#4CAF50",
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              }}
              style={{ marginVertical: 8, borderRadius: 16 }}
            />
          ) : (
            <View style={{ alignItems: "center", padding: 40 }}>
              <Text style={{ fontSize: 48 }}>📭</Text>
              <Text style={{ fontSize: 16, color: "#666" }}>
                No study data this week
              </Text>
            </View>
          )}
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎯 Course Progress</Text>
          {courseProgress.map((course: any, i: number) => (
            <View key={i} style={{ marginBottom: 16 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontWeight: "600" }}>{course.course}</Text>
                <Text style={{ color: "#4CAF50", fontWeight: "bold" }}>
                  {course.completionRate}%
                </Text>
              </View>
              <View
                style={{
                  height: 8,
                  backgroundColor: "#E0E0E0",
                  borderRadius: 4,
                  marginTop: 8,
                }}
              >
                <View
                  style={{
                    height: "100%",
                    width: `${course.completionRate}%`,
                    backgroundColor: "#4CAF50",
                    borderRadius: 4,
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📈 Analytics & Planner</Text>
      </View>
      <View
        style={{ flexDirection: "row", backgroundColor: "#FFF", padding: 8 }}
      >
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "analytics" && { backgroundColor: "#E8F5E9" },
          ]}
          onPress={() => setActiveTab("analytics")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "analytics" && { color: "#4CAF50" },
            ]}
          >
            Analytics
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "planner" && { backgroundColor: "#E8F5E9" },
          ]}
          onPress={() => setActiveTab("planner")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "planner" && { color: "#4CAF50" },
            ]}
          >
            Planner
          </Text>
        </TouchableOpacity>
      </View>
      {activeTab === "analytics" ? (
        renderAnalytics()
      ) : (
        <View style={{ flex: 1 }}>
          {upcomingSessions.length > 0 ? (
            <FlatList
              data={upcomingSessions}
              renderItem={({ item }: { item: StudySession }) => (
                <View style={styles.card}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={{ fontSize: 40, marginRight: 12 }}>
                      {item.courseIcon}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: "700",
                          color: "#333",
                          marginBottom: 4,
                        }}
                      >
                        {item.courseName}
                      </Text>
                      <Text style={{ color: "#666", fontSize: 14 }}>
                        📅{" "}
                        {new Date(item.date).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}
                      </Text>
                      <Text style={{ color: "#666", fontSize: 14 }}>
                        ⏰{" "}
                        {new Date(item.date).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        • {item.duration} mins
                      </Text>
                    </View>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 16,
                      paddingTop: 16,
                      borderTopWidth: 1,
                      borderTopColor: "#F0F0F0",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: "#333",
                      }}
                    >
                      🔔 Remind me
                    </Text>
                    <Switch
                      value={item.notificationEnabled || false}
                      onValueChange={() =>
                        void dispatch(toggleNotification(item.id))
                      }
                      trackColor={{ true: "#81C784", false: "#E0E0E0" }}
                      thumbColor={
                        item.notificationEnabled ? "#4CAF50" : "#F5F5F5"
                      }
                    />
                  </View>
                  {/* Test notification button */}
                  <TouchableOpacity
                    style={{
                      backgroundColor: "#E8F5E9",
                      padding: 12,
                      borderRadius: 8,
                      marginTop: 12,
                      alignItems: "center",
                    }}
                    onPress={() => handleTestNotification(item.courseName)}
                  >
                    <Text style={{ color: "#4CAF50", fontWeight: "600" }}>
                      🔔 Test Notification Now
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: 16 }}
            />
          ) : (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                padding: 40,
              }}
            >
              <Text style={{ fontSize: 80, marginBottom: 16 }}>📆</Text>
              <Text
                style={{
                  fontSize: 20,
                  color: "#666",
                  fontWeight: "600",
                  marginBottom: 8,
                }}
              >
                No upcoming sessions
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: "#999",
                  textAlign: "center",
                }}
              >
                Add a session with a future date to see it here
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  header: { padding: 20, paddingTop: 60, backgroundColor: "#4CAF50" },
  headerTitle: { fontSize: 32, fontWeight: "bold", color: "#FFF" },
  tab: { flex: 1, padding: 12, alignItems: "center", borderRadius: 12 },
  tabText: { fontSize: 16, fontWeight: "600", color: "#666" },
  tabContent: { flex: 1, padding: 16 },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 16 },
});
