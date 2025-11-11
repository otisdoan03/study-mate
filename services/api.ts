import axios from "axios";
import { StudySession } from "../types";

const API_URL = "https://687319aac75558e273535336.mockapi.io/api/courses";

// Transform API data to app format
const transformSession = (data: any): StudySession => {
  return {
    id: data.id,
    courseName: data.courseName || data.course_name || "Unknown",
    courseIcon: data.courseIcon || "📚",
    duration: Number(data.duration) || 0,
    date: data.date,
    notes: data.notes || "",
    isCompleted:
      data.isCompleted !== undefined
        ? data.isCompleted
        : data.completion === true || data.completion === "true",
    notificationEnabled: data.notificationEnabled || false,
  };
};

export const fetchSessions = async (): Promise<StudySession[]> => {
  try {
    const response = await axios.get(API_URL);
    // Transform each session to match app format
    return response.data.map(transformSession);
  } catch (error) {
    console.error("Error fetching sessions:", error);
    throw error;
  }
};

export const createSession = async (
  session: Omit<StudySession, "id">
): Promise<StudySession> => {
  try {
    const response = await axios.post(API_URL, session);
    return response.data;
  } catch (error) {
    console.error("Error creating session:", error);
    throw error;
  }
};

export const updateSession = async (
  id: string,
  session: Partial<StudySession>
): Promise<StudySession> => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, session);
    return response.data;
  } catch (error) {
    console.error("Error updating session:", error);
    throw error;
  }
};

export const deleteSession = async (id: string): Promise<void> => {
  try {
    await axios.delete(`${API_URL}/${id}`);
  } catch (error) {
    console.error("Error deleting session:", error);
    throw error;
  }
};
