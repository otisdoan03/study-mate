import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectSessions } from "@/store/selectors";
import { addSessionAsync, updateSessionAsync } from "@/store/sessionsSlice";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const COURSE_OPTIONS = [
  { label: "Select a course...", value: "", icon: "📚" },
  { label: "Mathematics", value: "Mathematics", icon: "🔢" },
  { label: "Physics", value: "Physics", icon: "⚛️" },
  { label: "Chemistry", value: "Chemistry", icon: "🧪" },
  { label: "Biology", value: "Biology", icon: "🧬" },
  { label: "Computer Science", value: "Computer Science", icon: "💻" },
  { label: "English Literature", value: "English Literature", icon: "📖" },
  { label: "History", value: "History", icon: "📜" },
  { label: "Geography", value: "Geography", icon: "🌍" },
  { label: "Art", value: "Art", icon: "🎨" },
  { label: "Music", value: "Music", icon: "🎵" },
];

export default function ModalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const dispatch = useAppDispatch();
  const sessions = useAppSelector(selectSessions);

  const sessionId = params.sessionId as string | undefined;
  const existingSession = sessionId
    ? sessions.find((s: any) => s.id === sessionId)
    : undefined;

  const [courseName, setCourseName] = useState(
    existingSession?.courseName || ""
  );
  const [duration, setDuration] = useState(
    existingSession?.duration.toString() || ""
  );
  const [date, setDate] = useState(
    existingSession ? new Date(existingSession.date) : new Date()
  );
  const [notes, setNotes] = useState(existingSession?.notes || "");
  const [isCompleted, setIsCompleted] = useState(
    existingSession?.isCompleted || false
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const courseIcon =
    COURSE_OPTIONS.find((c) => c.value === courseName)?.icon || "📚";

  const handleSave = async () => {
    // Validation
    if (!courseName) {
      Alert.alert("Validation Error", "Please select a course");
      return;
    }

    const durationNum = parseInt(duration);
    if (!duration || isNaN(durationNum) || durationNum <= 0) {
      Alert.alert("Validation Error", "Please enter a valid duration");
      return;
    }

    try {
      const sessionData = {
        courseName,
        courseIcon,
        duration: durationNum,
        date: date.toISOString(),
        notes,
        isCompleted,
        notificationEnabled: existingSession?.notificationEnabled || false,
      };

      if (existingSession) {
        await dispatch(
          updateSessionAsync({
            id: existingSession.id,
            updates: sessionData,
          })
        ).unwrap();
      } else {
        await dispatch(addSessionAsync(sessionData)).unwrap();
      }

      router.back();
    } catch {
      Alert.alert("Error", "Failed to save session. Please try again.");
    }
  };

  const onDateChange = (_event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const onTimeChange = (_event: any, selectedDate?: Date) => {
    setShowTimePicker(false);
    if (selectedDate) {
      const newDate = new Date(date);
      newDate.setHours(selectedDate.getHours());
      newDate.setMinutes(selectedDate.getMinutes());
      setDate(newDate);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>
          {existingSession ? "Edit Study Session" : "Add Study Session"}
        </Text>

        {/* Course Selection */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Course *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={courseName}
              onValueChange={setCourseName}
              style={styles.picker}
              itemStyle={styles.pickerItem}
            >
              {COURSE_OPTIONS.map((option) => (
                <Picker.Item
                  key={option.value}
                  label={`${option.icon} ${option.label}`}
                  value={option.value}
                  color="#333"
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* Duration */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Duration (minutes) *</Text>
          <TextInput
            style={styles.input}
            value={duration}
            onChangeText={setDuration}
            keyboardType="numeric"
            placeholder="e.g., 60"
            placeholderTextColor="#999"
          />
        </View>

        {/* Date */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Date *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateIcon}>📅</Text>
            <Text style={styles.dateText}>{date.toLocaleDateString()}</Text>
          </TouchableOpacity>
        </View>

        {/* Time */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Time *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowTimePicker(true)}
          >
            <Text style={styles.dateIcon}>⏰</Text>
            <Text style={styles.dateText}>
              {date.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Notes */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Notes (optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Add any notes about this study session..."
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Completion Checkbox */}
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setIsCompleted(!isCompleted)}
        >
          <View
            style={[styles.checkbox, isCompleted && styles.checkboxChecked]}
          >
            {isCompleted && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Mark as completed</Text>
        </TouchableOpacity>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => router.back()}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>
              {existingSession ? "Update" : "Save"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Date/Time Pickers */}
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={onDateChange}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={date}
          mode="time"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={onTimeChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 24,
    textAlign: "center",
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  helperText: {
    fontSize: 13,
    color: "#666",
    marginTop: 6,
    fontStyle: "italic",
  },
  input: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    color: "#333",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  pickerContainer: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    overflow: "hidden",
  },
  picker: {
    height: Platform.OS === "ios" ? 180 : 50,
    width: "100%",
  },
  pickerItem: {
    fontSize: 16,
    height: 180,
    color: "#333",
  },
  dateButton: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  dateIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  dateText: {
    fontSize: 16,
    color: "#333",
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: "#4CAF50",
  },
  checkmark: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  checkboxLabel: {
    fontSize: 16,
    color: "#333",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#E0E0E0",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  saveButton: {
    backgroundColor: "#4CAF50",
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFF",
  },
});
