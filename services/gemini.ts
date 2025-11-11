import { GoogleGenerativeAI } from "@google/generative-ai";
import { StudySession } from "../types";

// IMPORTANT: Thay YOUR_API_KEY bằng Gemini API key thực
// Get free key tại: https://makersuite.google.com/app/apikey
const API_KEY = "AIzaSyBQxNosL2txvKfz2y3TmIHPrJDiNo9Ayy4";

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

export const geminiService = {
  /**
   * Generate AI study recommendation using Gemini
   * @param sessions - All study sessions
   * @param courseProgress - Course progress data
   * @returns AI-generated recommendation text
   */
  async generateRecommendation(
    sessions: StudySession[],
    courseProgress: { course: string; completionRate: number }[]
  ): Promise<string> {
    try {
      // Prepare context data
      const now = new Date();
      const overdueSessions = sessions.filter(
        (s) => !s.isCompleted && new Date(s.date) < now
      );
      const upcomingSessions = sessions.filter(
        (s) => !s.isCompleted && new Date(s.date) > now
      );
      const completedCount = sessions.filter((s) => s.isCompleted).length;
      const totalSessions = sessions.length;
      const completionRate =
        totalSessions > 0
          ? Math.round((completedCount / totalSessions) * 100)
          : 0;

      // Build prompt for Gemini
      const prompt = `
You are an AI study advisor for a learning management app. Analyze the following study data and provide a concise, motivating recommendation (maximum 2 sentences, around 50 words).

**Student Data:**
- Total Sessions: ${totalSessions}
- Completed: ${completedCount} (${completionRate}%)
- Overdue Sessions: ${overdueSessions.length}
- Upcoming Sessions: ${upcomingSessions.length}

**Course Progress:**
${courseProgress
  .map((c) => `- ${c.course}: ${c.completionRate}% completion`)
  .join("\n")}

${
  overdueSessions.length > 0
    ? `**Overdue Courses:**\n${overdueSessions
        .map(
          (s) =>
            `- ${s.courseName} (due ${new Date(s.date).toLocaleDateString()})`
        )
        .join("\n")}`
    : ""
}

${
  upcomingSessions.length > 0
    ? `**Upcoming:**\n${upcomingSessions
        .slice(0, 3)
        .map(
          (s) => `- ${s.courseName} (${new Date(s.date).toLocaleDateString()})`
        )
        .join("\n")}`
    : ""
}

**Instructions:**
1. If there are overdue sessions, prioritize them urgently
2. If a course has low completion rate (<60%), suggest focusing on it
3. Otherwise, encourage preparing for upcoming sessions
4. Be specific about course names
5. Keep it motivating and actionable
6. Maximum 2 sentences, ~50 words

Recommendation:`;

      // Call Gemini API
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return text.trim();
    } catch (error) {
      console.error("Gemini API Error:", error);
      // Fallback to simple recommendation
      return "Focus on completing your overdue sessions to stay on track with your learning goals!";
    }
  },

  /**
   * Check if API key is configured
   */
  isConfigured(): boolean {
    return (
      API_KEY !== "AIzaSyBQxNosL2txvKfz2y3TmIHPrJDiNo9Ayy4" &&
      (API_KEY as string).length > 0
    );
  },
};
