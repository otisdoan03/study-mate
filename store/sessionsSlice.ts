import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import * as api from "../services/api";
import { notificationService } from "../services/notifications";
import { storageService } from "../services/storage";
import { SessionsState, StudySession } from "../types";

const initialState: SessionsState = {
  sessions: [],
  loading: false,
  error: null,
  lastFetched: null,
};

// Async thunks
export const fetchSessionsAsync = createAsyncThunk(
  "sessions/fetchSessions",
  async (_, { rejectWithValue }) => {
    try {
      // Fetch from API
      const sessions = await api.fetchSessions();

      // Save to cache
      await storageService.saveSessions(sessions);

      return sessions;
    } catch (error: any) {
      // If API fails, return cached data
      const cachedSessions = await storageService.getSessions();
      if (cachedSessions) {
        return cachedSessions;
      }
      return rejectWithValue(error.message || "Failed to fetch sessions");
    }
  }
);

export const addSessionAsync = createAsyncThunk(
  "sessions/addSession",
  async (session: Omit<StudySession, "id">, { rejectWithValue }) => {
    try {
      const newSession = await api.createSession(session);

      // Schedule notification if enabled
      if (newSession.notificationEnabled) {
        await notificationService.scheduleSessionNotification(newSession);
      }

      return newSession;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to add session");
    }
  }
);

export const updateSessionAsync = createAsyncThunk(
  "sessions/updateSession",
  async (
    { id, updates }: { id: string; updates: Partial<StudySession> },
    { rejectWithValue }
  ) => {
    try {
      const updatedSession = await api.updateSession(id, updates);

      // Update notification
      if (updatedSession.notificationEnabled) {
        await notificationService.scheduleSessionNotification(updatedSession);
      } else {
        await notificationService.cancelNotification(updatedSession.id);
      }

      return updatedSession;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to update session");
    }
  }
);

export const deleteSessionAsync = createAsyncThunk(
  "sessions/deleteSession",
  async (id: string, { rejectWithValue }) => {
    try {
      await api.deleteSession(id);
      await notificationService.cancelNotification(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to delete session");
    }
  }
);

// Slice
const sessionsSlice = createSlice({
  name: "sessions",
  initialState,
  reducers: {
    toggleSessionCompletion: (state, action: PayloadAction<string>) => {
      const session = state.sessions.find((s) => s.id === action.payload);
      if (session) {
        session.isCompleted = !session.isCompleted;
        // Save to cache
        storageService.saveSessions(state.sessions);
      }
    },
    toggleNotification: (state, action: PayloadAction<string>) => {
      const session = state.sessions.find((s) => s.id === action.payload);
      if (session) {
        session.notificationEnabled = !session.notificationEnabled;

        // Create plain object to avoid Redux proxy issues
        const plainSession = {
          id: session.id,
          courseName: session.courseName,
          courseIcon: session.courseIcon,
          duration: session.duration,
          date: session.date,
          notes: session.notes,
          isCompleted: session.isCompleted,
          notificationEnabled: session.notificationEnabled,
        };

        // Update notification
        if (session.notificationEnabled) {
          notificationService.scheduleSessionNotification(plainSession);
        } else {
          notificationService.cancelNotification(session.id);
        }

        // Save to cache
        storageService.saveSessions(state.sessions);
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch sessions
    builder.addCase(fetchSessionsAsync.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchSessionsAsync.fulfilled, (state, action) => {
      state.loading = false;
      state.sessions = action.payload;
      state.lastFetched = new Date().toISOString();
    });
    builder.addCase(fetchSessionsAsync.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Add session
    builder.addCase(addSessionAsync.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(addSessionAsync.fulfilled, (state, action) => {
      state.loading = false;
      state.sessions.push(action.payload);
      // Save to cache
      storageService.saveSessions(state.sessions);
    });
    builder.addCase(addSessionAsync.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update session
    builder.addCase(updateSessionAsync.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateSessionAsync.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.sessions.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.sessions[index] = action.payload;
      }
      // Save to cache
      storageService.saveSessions(state.sessions);
    });
    builder.addCase(updateSessionAsync.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Delete session
    builder.addCase(deleteSessionAsync.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteSessionAsync.fulfilled, (state, action) => {
      state.loading = false;
      state.sessions = state.sessions.filter((s) => s.id !== action.payload);
      // Save to cache
      storageService.saveSessions(state.sessions);
    });
    builder.addCase(deleteSessionAsync.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { toggleSessionCompletion, toggleNotification, clearError } =
  sessionsSlice.actions;
export default sessionsSlice.reducer;
