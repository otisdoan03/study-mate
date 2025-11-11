import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectAIRecommendation,
  selectLoading,
  selectSessions,
  selectWeeklyStats,
} from "@/store/selectors";
import {
  fetchSessionsAsync,
  toggleSessionCompletion,
} from "@/store/sessionsSlice";
import { useGeminiRecommendation } from "@/store/useGeminiRecommendation";
import { StudySession } from "@/types";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const sessions = useAppSelector(selectSessions);
  const loading = useAppSelector(selectLoading);
  const weeklyStats = useAppSelector(selectWeeklyStats);
  const aiRecommendation = useAppSelector(selectAIRecommendation);
  const {
    recommendation: geminiRecommendation,
    loading: geminiLoading,
    useGemini,
    toggleGemini,
  } = useGeminiRecommendation();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    dispatch(fetchSessionsAsync());
  }, [dispatch]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchSessionsAsync());
    setRefreshing(false);
  }, [dispatch]);

  const handleToggleCompletion = (id: string) => {
    dispatch(toggleSessionCompletion(id));
  };

  const handleAddSession = () => {
    router.push("/modal");
  };

  const renderStatCard = (
    title: string,
    value: string | number,
    icon: string
  ) => (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  const statCards = [
    {
      key: "stat-1",
      title: "Total Hours\nThis Week",
      value: weeklyStats.totalHours,
      icon: "⏰",
    },
    {
      key: "stat-2",
      title: "Most Active\nCourse",
      value: weeklyStats.mostActiveCourse,
      icon: "🎯",
    },
    {
      key: "stat-3",
      title: "Completion\nRate",
      value: `${weeklyStats.completionRate}%`,
      icon: "✅",
    },
    {
      key: "stat-4",
      title: "Avg Daily\nStudy",
      value: `${weeklyStats.avgDailyHours}h`,
      icon: "📊",
    },
  ];

  const renderAICard = () => {
    const priorityColors = {
      high: "#FF5252",
      medium: "#FFA726",
      low: "#66BB6A",
    };

    // Use Gemini if configured, otherwise use rule-based
    const displayText = useGemini
      ? geminiRecommendation
      : aiRecommendation?.reason ||
        "Add study sessions to get AI recommendations!";
    const displayPriority = aiRecommendation?.priority || "low";

    return (
      <View
        style={[
          styles.aiCard,
          { borderLeftColor: priorityColors[displayPriority] },
        ]}
      >
        <View style={styles.aiHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
            <Text style={styles.aiIcon}>🤖</Text>
            <Text style={styles.aiTitle}>
              AI Study Recommendation{" "}
              {useGemini && <Text style={{ fontSize: 12 }}>⚡ Gemini</Text>}
            </Text>
          </View>
          <Switch
            value={useGemini}
            onValueChange={toggleGemini}
            trackColor={{ true: "#81C784", false: "#E0E0E0" }}
            thumbColor={useGemini ? "#4CAF50" : "#F5F5F5"}
            style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
          />
        </View>

        {geminiLoading && useGemini ? (
          <View style={{ paddingVertical: 20, alignItems: "center", gap: 8 }}>
            <ActivityIndicator size="small" color="#4CAF50" />
            <Text style={{ fontSize: 14, color: "#666" }}>
              Generating AI recommendation...
            </Text>
          </View>
        ) : (
          <>
            {aiRecommendation && !useGemini && (
              <Text style={styles.aiCourse}>{aiRecommendation.courseName}</Text>
            )}
            <Text style={styles.aiReason}>{displayText}</Text>
            {!useGemini && (
              <View
                style={[
                  styles.priorityBadge,
                  { backgroundColor: priorityColors[displayPriority] },
                ]}
              >
                <Text style={styles.priorityText}>
                  {displayPriority.toUpperCase()} PRIORITY
                </Text>
              </View>
            )}
          </>
        )}
      </View>
    );
  };

  const renderSessionItem = ({ item }: { item: StudySession }) => {
    const sessionDate = new Date(item.date);
    const isOverdue = sessionDate < new Date() && !item.isCompleted;

    return (
      <TouchableOpacity
        style={[styles.sessionCard, isOverdue && styles.sessionOverdue]}
        onPress={() =>
          router.push({ pathname: "/modal", params: { sessionId: item.id } })
        }
      >
        <View style={styles.sessionHeader}>
          <View style={styles.sessionTitleRow}>
            <Text style={styles.courseIcon}>{item.courseIcon || "📚"}</Text>
            <View style={styles.sessionInfo}>
              <Text style={styles.courseName}>{item.courseName}</Text>
              <Text style={styles.sessionDate}>
                {sessionDate.toLocaleDateString()} at{" "}
                {sessionDate.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.checkbox,
              item.isCompleted && styles.checkboxCompleted,
            ]}
            onPress={() => handleToggleCompletion(item.id)}
          >
            {item.isCompleted && <Text style={styles.checkmark}>✓</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.sessionDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>⏱️</Text>
            <Text style={styles.detailText}>{item.duration} minutes</Text>
          </View>
          {item.notes && (
            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>📝</Text>
              <Text style={styles.detailText} numberOfLines={2}>
                {item.notes}
              </Text>
            </View>
          )}
        </View>

        {isOverdue && (
          <View style={styles.overdueTag}>
            <Text style={styles.overdueText}>⚠️ OVERDUE</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading && sessions.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading sessions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={[...sessions].sort(
          (a: StudySession, b: StudySession) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
        )}
        renderItem={renderSessionItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#4CAF50"]}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>📚 Study Mate</Text>
              <Text style={styles.headerSubtitle}>Your Learning Dashboard</Text>
            </View>

            {/* Statistics Cards */}
            <View style={styles.statsWrapper}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.statsContent}
              >
                {statCards.map((item) => (
                  <View key={item.key}>
                    {renderStatCard(item.title, item.value, item.icon)}
                  </View>
                ))}
              </ScrollView>
            </View>

            {/* AI Recommendation Card */}
            {renderAICard()}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Study Sessions</Text>
              <Text style={styles.sessionCount}>{sessions.length} total</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📖</Text>
            <Text style={styles.emptyText}>No study sessions yet</Text>
            <Text style={styles.emptySubtext}>
              Tap the + button to add your first session
            </Text>
          </View>
        }
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={handleAddSession}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  listContent: {
    paddingBottom: 100,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#4CAF50",
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFF",
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#E8F5E9",
    marginTop: 4,
  },
  statsWrapper: {
    marginVertical: 16,
  },
  statsContent: {
    paddingHorizontal: 16,
  },
  statCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    minWidth: 120,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4CAF50",
    textAlign: "center",
  },
  statTitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
  aiCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    borderLeftWidth: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  aiHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  aiIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  aiTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  aiCourse: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4CAF50",
    marginBottom: 8,
  },
  aiReason: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 12,
  },
  priorityBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  priorityText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  sessionCount: {
    fontSize: 14,
    color: "#666",
  },
  sessionCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionOverdue: {
    borderLeftWidth: 4,
    borderLeftColor: "#FF5252",
  },
  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  sessionTitleRow: {
    flexDirection: "row",
    flex: 1,
  },
  courseIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  sessionInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  sessionDate: {
    fontSize: 14,
    color: "#666",
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxCompleted: {
    backgroundColor: "#4CAF50",
  },
  checkmark: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  sessionDetails: {
    gap: 8,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  overdueTag: {
    marginTop: 12,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: "#FFEBEE",
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  overdueText: {
    fontSize: 12,
    color: "#FF5252",
    fontWeight: "bold",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#666",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: {
    fontSize: 32,
    color: "#FFF",
    fontWeight: "bold",
  },
});
