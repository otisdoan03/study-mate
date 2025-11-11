import { geminiService } from "@/services/gemini";
import { StudySession } from "@/types";
import { useEffect, useState } from "react";
import { useAppSelector } from "./hooks";
import { selectCourseProgress, selectSessions } from "./selectors";

/**
 * Custom hook to get AI recommendation from Gemini
 * Falls back to rule-based recommendation if API not configured
 */
export const useGeminiRecommendation = () => {
  const sessions = useAppSelector(selectSessions);
  const courseProgress = useAppSelector(selectCourseProgress);
  const [recommendation, setRecommendation] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [useGemini, setUseGemini] = useState<boolean>(
    geminiService.isConfigured()
  );

  useEffect(() => {
    const fetchRecommendation = async () => {
      if (sessions.length === 0) {
        setRecommendation(
          "Add study sessions to get personalized AI recommendations!"
        );
        return;
      }

      if (!useGemini) {
        // Fallback: Rule-based recommendation
        const now = new Date();
        const overdue = sessions.filter(
          (s: StudySession) => !s.isCompleted && new Date(s.date) < now
        );

        if (overdue.length > 0) {
          setRecommendation(
            `You have ${overdue.length} overdue session(s). Focus on completing "${overdue[0].courseName}" to stay on track!`
          );
        } else {
          const lowest = courseProgress
            .filter((c) => c.completionRate < 100)
            .sort((a, b) => a.completionRate - b.completionRate)[0];
          if (lowest) {
            setRecommendation(
              `Focus on "${lowest.course}" with ${lowest.completionRate}% completion to improve your overall progress.`
            );
          } else {
            setRecommendation(
              "Great progress! Keep up the momentum with your upcoming sessions."
            );
          }
        }
        return;
      }

      // Use Gemini AI
      setLoading(true);
      try {
        const geminiText = await geminiService.generateRecommendation(
          sessions,
          courseProgress
        );
        setRecommendation(geminiText);
      } catch (error) {
        console.error("Error fetching Gemini recommendation:", error);
        setRecommendation(
          "Focus on your overdue sessions and maintain steady progress!"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendation();
  }, [sessions, courseProgress, useGemini]);

  return {
    recommendation,
    loading,
    useGemini,
    toggleGemini: () => setUseGemini(!useGemini),
  };
};
