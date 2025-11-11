import { createSelector } from "@reduxjs/toolkit";
import { AIRecommendation } from "../types";
import { RootState } from "./store";

// Basic selectors
export const selectSessions = (state: RootState) => state.sessions.sessions;
export const selectLoading = (state: RootState) => state.sessions.loading;
export const selectError = (state: RootState) => state.sessions.error;

// Statistics selectors
export const selectWeeklyStats = createSelector(
  [selectSessions],
  (sessions) => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const weeklySessions = sessions.filter((session) => {
      const sessionDate = new Date(session.date);
      return sessionDate >= oneWeekAgo && sessionDate <= now;
    });

    const totalMinutes = weeklySessions.reduce(
      (sum, session) => sum + session.duration,
      0
    );
    const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

    // Most active course
    const courseCounts: Record<string, number> = {};
    weeklySessions.forEach((session) => {
      courseCounts[session.courseName] =
        (courseCounts[session.courseName] || 0) + session.duration;
    });

    const mostActiveCourse = Object.entries(courseCounts).reduce(
      (max, [course, minutes]) =>
        minutes > max.minutes ? { course, minutes } : max,
      { course: "None", minutes: 0 }
    );

    // Completion rate
    const completedCount = weeklySessions.filter((s) => s.isCompleted).length;
    const completionRate =
      weeklySessions.length > 0
        ? Math.round((completedCount / weeklySessions.length) * 100)
        : 0;

    // Average daily study time
    const avgDailyMinutes = totalMinutes / 7;
    const avgDailyHours = Math.round((avgDailyMinutes / 60) * 10) / 10;

    return {
      totalHours,
      mostActiveCourse: mostActiveCourse.course,
      completionRate,
      avgDailyHours,
      totalSessions: weeklySessions.length,
    };
  }
);

// Daily study data for charts
export const selectDailyStudyData = createSelector(
  [selectSessions],
  (sessions) => {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const dailyData: Record<string, number> = {};
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Initialize all days
    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo.getTime() + i * 24 * 60 * 60 * 1000);
      const dayName = days[date.getDay()];
      dailyData[dayName] = 0;
    }

    // Fill with actual data
    sessions.forEach((session) => {
      const sessionDate = new Date(session.date);
      if (
        sessionDate >= sevenDaysAgo &&
        sessionDate <= now &&
        session.isCompleted
      ) {
        const dayName = days[sessionDate.getDay()];
        dailyData[dayName] += session.duration;
      }
    });

    return Object.entries(dailyData).map(([day, minutes]) => ({
      day,
      minutes,
    }));
  }
);

// Course progress data
export const selectCourseProgress = createSelector(
  [selectSessions],
  (sessions) => {
    const courseData: Record<string, { total: number; completed: number }> = {};

    sessions.forEach((session) => {
      if (!courseData[session.courseName]) {
        courseData[session.courseName] = { total: 0, completed: 0 };
      }
      courseData[session.courseName].total += 1;
      if (session.isCompleted) {
        courseData[session.courseName].completed += 1;
      }
    });

    return Object.entries(courseData).map(([course, data]) => ({
      course,
      completionRate:
        data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0,
      total: data.total,
      completed: data.completed,
    }));
  }
);

// Upcoming sessions (for planner)
export const selectUpcomingSessions = createSelector(
  [selectSessions],
  (sessions) => {
    const now = new Date();
    return sessions
      .filter((session) => new Date(session.date) > now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }
);

// AI Recommendation logic
export const selectAIRecommendation = createSelector(
  [selectSessions, selectCourseProgress],
  (sessions, courseProgress): AIRecommendation | null => {
    if (sessions.length === 0) return null;

    const now = new Date();
    const incompleteSessions = sessions.filter(
      (s) => !s.isCompleted && new Date(s.date) <= now
    );

    // Priority 1: Overdue sessions
    if (incompleteSessions.length > 0) {
      const oldestOverdue = incompleteSessions.reduce((oldest, session) =>
        new Date(session.date) < new Date(oldest.date) ? session : oldest
      );

      return {
        courseId: oldestOverdue.id,
        courseName: oldestOverdue.courseName,
        reason: `You have an overdue session from ${new Date(
          oldestOverdue.date
        ).toLocaleDateString()}. Completing this will help you stay on track!`,
        priority: "high",
      };
    }

    // Priority 2: Course with lowest completion rate
    const lowestProgressCourse = courseProgress
      .filter((c) => c.completionRate < 100)
      .sort((a, b) => a.completionRate - b.completionRate)[0];

    if (lowestProgressCourse) {
      const upcomingSession = sessions
        .filter(
          (s) =>
            s.courseName === lowestProgressCourse.course &&
            new Date(s.date) > now
        )
        .sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        )[0];

      if (upcomingSession) {
        return {
          courseId: upcomingSession.id,
          courseName: lowestProgressCourse.course,
          reason: `${lowestProgressCourse.course} has the lowest completion rate (${lowestProgressCourse.completionRate}%). Focus on this to improve your overall progress.`,
          priority: "medium",
        };
      }
    }

    // Priority 3: Next upcoming session
    const nextSession = sessions
      .filter((s) => new Date(s.date) > now && !s.isCompleted)
      .sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      )[0];

    if (nextSession) {
      return {
        courseId: nextSession.id,
        courseName: nextSession.courseName,
        reason: `Your next scheduled session is ${
          nextSession.courseName
        } on ${new Date(
          nextSession.date
        ).toLocaleDateString()}. Prepare in advance for better results!`,
        priority: "low",
      };
    }

    return null;
  }
);
