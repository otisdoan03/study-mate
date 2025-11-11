# 🤖 GEMINI AI INTEGRATION GUIDE

## 📋 Tổng quan

App đã tích hợp **Google Gemini AI** để tạo AI recommendations thông minh hơn, cá nhân hóa hơn so với rule-based algorithm.

### So sánh:

| Feature             | Rule-Based (Default) | Gemini AI (Optional)   |
| ------------------- | -------------------- | ---------------------- |
| **Logic**           | If-else conditions   | AI-generated text      |
| **Personalization** | Basic (3 priorities) | Advanced (contextual)  |
| **Setup**           | No config needed     | Requires API key       |
| **Cost**            | Free                 | Free tier (60 req/min) |
| **Response**        | Instant              | ~1-2 seconds           |

---

## 🚀 CÁCH BẬT GEMINI AI

### Bước 1: Lấy API Key (FREE)

1. Truy cập: https://makersuite.google.com/app/apikey
2. Đăng nhập Google account
3. Click **"Create API Key"**
4. Copy API key (dạng: `AIzaSy...`)

### Bước 2: Cấu hình trong Code

Mở file: `services/gemini.ts`

```typescript
// BEFORE:
const API_KEY = "YOUR_GEMINI_API_KEY_HERE";

// AFTER: (thay YOUR_KEY bằng key thực)
const API_KEY = "AIzaSyABC123XYZ...";
```

### Bước 3: Reload App

```bash
# Stop app (Ctrl+C)
npm start
# Press 'w' for web or 'i' for iOS
```

### Bước 4: Bật Gemini trong Dashboard

1. Mở Dashboard
2. Trong AI Recommendation Card
3. **Toggle switch** ở góc phải → BẬT
4. Chờ 1-2s → AI text xuất hiện!

---

## 🎯 CÁCH HOẠT ĐỘNG

### Flow:

```
User toggle Gemini ON
    ↓
useGeminiRecommendation hook triggered
    ↓
Collect context data:
  - All sessions (total, completed, overdue)
  - Course progress (completion rates)
  - Upcoming sessions
    ↓
Build prompt for Gemini
    ↓
API call: geminiService.generateRecommendation()
    ↓
Gemini analyzes data và tạo text
    ↓
Display recommendation (1-2 sentences, ~50 words)
```

### Prompt Template:

```
You are an AI study advisor. Analyze:
- Total Sessions: 15
- Completed: 10 (67%)
- Overdue: 2
- Course Progress:
  - Mathematics: 50%
  - Physics: 80%
- Overdue: Math (Nov 8), Physics (Nov 9)

Provide 2-sentence recommendation (~50 words).
Priority: Overdue > Low completion > Upcoming
```

### Example Output:

**Gemini:**

> "Focus on completing your overdue Mathematics session from Nov 8 to get back on track. Once caught up, dedicate time to improving your Math completion rate which is currently at 50%."

**Rule-Based:**

> "You have an overdue session from 11/8/2025. Completing this will help you stay on track!"

---

## 💡 DEMO CHO GIÁO VIÊN

### Scenario 1: Gemini OFF (Rule-based)

**Show:**

1. Toggle OFF
2. AI card hiển thị rule-based text
3. Có priority badge (HIGH/MEDIUM/LOW)
4. Instant response

**Giải thích:**

> "Mặc định app dùng rule-based algorithm với 3-tier priority logic. Đơn giản nhưng nhanh và không cần API."

### Scenario 2: Gemini ON

**Show:**

1. Toggle ON
2. Loading indicator (1-2s)
3. AI card hiển thị Gemini-generated text
4. Text dài hơn, contextual hơn
5. "⚡ Gemini" badge

**Giải thích:**

> "Khi bật Gemini AI, app gửi toàn bộ context (sessions, progress) lên Google Gemini API. AI phân tích và tạo recommendation cá nhân hóa, có tính đến nhiều yếu tố hơn."

---

## 🔧 CHI TIẾT KỸ THUẬT

### Files Liên Quan:

```
services/
├── gemini.ts                      ← Gemini API service
store/
├── useGeminiRecommendation.ts     ← Custom hook
app/
└── (tabs)/
    └── index.tsx                  ← Dashboard with toggle
```

### gemini.ts

```typescript
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

export const geminiService = {
  async generateRecommendation(sessions, courseProgress) {
    // 1. Build prompt with context
    const prompt = `...`;

    // 2. Call Gemini API
    const result = await model.generateContent(prompt);
    const text = await result.response.text();

    return text.trim();
  },

  isConfigured() {
    return API_KEY !== "YOUR_GEMINI_API_KEY_HERE";
  },
};
```

### useGeminiRecommendation.ts

```typescript
export const useGeminiRecommendation = () => {
  const sessions = useAppSelector(selectSessions);
  const courseProgress = useAppSelector(selectCourseProgress);
  const [recommendation, setRecommendation] = useState("");
  const [loading, setLoading] = useState(false);
  const [useGemini, setUseGemini] = useState(
    geminiService.isConfigured()
  );

  useEffect(() => {
    if (useGemini) {
      // Call Gemini API
      const text = await geminiService.generateRecommendation(...);
      setRecommendation(text);
    } else {
      // Use rule-based
      setRecommendation("Focus on overdue sessions...");
    }
  }, [sessions, courseProgress, useGemini]);

  return {
    recommendation,
    loading,
    useGemini,
    toggleGemini: () => setUseGemini(!useGemini)
  };
};
```

### Dashboard Integration:

```tsx
export default function HomeScreen() {
  const {
    recommendation: geminiRecommendation,
    loading: geminiLoading,
    useGemini,
    toggleGemini,
  } = useGeminiRecommendation();

  const renderAICard = () => (
    <View style={styles.aiCard}>
      <View style={styles.aiHeader}>
        <Text>🤖 AI Recommendation</Text>
        <Switch value={useGemini} onValueChange={toggleGemini} />
      </View>

      {geminiLoading ? (
        <ActivityIndicator />
      ) : (
        <Text>{useGemini ? geminiRecommendation : ruleBasedText}</Text>
      )}
    </View>
  );
}
```

---

## ⚠️ LƯU Ý QUAN TRỌNG

### 1. API Key Security

**❌ KHÔNG commit API key lên GitHub!**

Giải pháp production:

```typescript
// Use environment variables
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
```

File `.env`:

```
EXPO_PUBLIC_GEMINI_API_KEY=AIzaSy...
```

### 2. Rate Limits

Gemini Free Tier:

- **60 requests/minute**
- **1500 requests/day**

Cho demo: Đủ dư!

### 3. Fallback Strategy

```typescript
try {
  const text = await geminiService.generateRecommendation(...);
  return text;
} catch (error) {
  console.error("Gemini API Error:", error);
  // Fallback to rule-based
  return "Focus on completing overdue sessions!";
}
```

App **LUÔN hoạt động** ngay cả khi:

- API key không config
- Network lỗi
- Rate limit exceeded

---

## 🎓 CÂU HỎI GIÁO VIÊN CÓ THỂ HỎI

### Q: "Tại sao dùng Gemini thay vì rule-based?"

**A:**

- **Rule-based:** Đơn giản, nhanh, nhưng rigid (if-else cố định)
- **Gemini AI:** Contextual, cá nhân hóa, hiểu ngữ cảnh phức tạp
- Ví dụ: Gemini có thể nói "Since you've completed Math well, focus on Physics which is lagging" → Phân tích comparative, không chỉ single priority

### Q: "Gemini API hoạt động như nào?"

**A:**

1. Client gửi prompt (text) + context data
2. Gemini model (transformer-based) phân tích
3. Generate response theo instructions
4. Return text về client
5. Flow: REST API call → JSON response

### Q: "Prompt engineering là gì?"

**A:**
Cách viết prompt để AI cho kết quả tốt:

- **Clear instructions:** "Provide 2 sentences, ~50 words"
- **Context:** Provide all data (sessions, progress)
- **Constraints:** "Focus on overdue first, then low completion"
- **Examples:** (Optional) Show desired format

### Q: "Làm sao handle errors?"

**A:**

```typescript
try {
  const text = await geminiService.generateRecommendation(...);
  return text;
} catch (error) {
  // Log error
  console.error(error);

  // Fallback
  return ruleBased recommendation;
}
```

- Try-catch wrapper
- Fallback to rule-based
- User không thấy error, vẫn có recommendation

### Q: "Toggle switch làm gì?"

**A:**

- **OFF:** Dùng local rule-based algorithm (fast, offline)
- **ON:** Call Gemini API (smart, personalized)
- State management: `useState(useGemini)`
- Trigger re-fetch: `useEffect([useGemini])`

---

## 📊 METRICS

### Performance:

| Metric          | Rule-Based | Gemini AI           |
| --------------- | ---------- | ------------------- |
| Response Time   | <10ms      | 1-2 seconds         |
| Offline Support | ✅ Yes     | ❌ No               |
| Quality         | Good       | Excellent           |
| Cost            | Free       | Free (rate limited) |

### API Usage (Demo):

- **Test cycles:** ~20 toggle switches
- **API calls:** ~20 requests
- **Rate limit:** 60/min → Safe ✅

---

## ✅ CHECKLIST TÍCH HỢP

### Code:

- [x] Install `@google/generative-ai` package
- [x] Create `services/gemini.ts`
- [x] Create `store/useGeminiRecommendation.ts`
- [x] Integrate toggle in Dashboard
- [x] Loading state
- [x] Error handling (fallback)

### Features:

- [x] Rule-based algorithm (default)
- [x] Gemini AI (optional)
- [x] Toggle switch UI
- [x] Loading indicator
- [x] Graceful fallback
- [x] No API key → Auto OFF

### Demo Ready:

- [x] Works without API key (rule-based)
- [x] Works with API key (Gemini)
- [x] Toggle between modes
- [x] Smooth UX (loading state)

---

## 🎯 HƯỚNG DẪN DEMO

### Demo Flow:

1. **Show Rule-Based (Default):**

   - "Đây là AI recommendation dựa trên rule-based algorithm"
   - Toggle OFF
   - Show instant response
   - Explain 3-tier priority logic

2. **Show Gemini Toggle:**

   - "App hỗ trợ Google Gemini AI integration"
   - Toggle ON
   - Show loading indicator
   - Show Gemini-generated text

3. **Compare:**

   - "Rule-based: fast, simple, deterministic"
   - "Gemini: contextual, personalized, AI-powered"
   - "Toggle để switch giữa 2 modes"

4. **Explain Technical:**
   - Custom hook (`useGeminiRecommendation`)
   - API service (`geminiService`)
   - Prompt engineering
   - Error handling (fallback)

---

**📅 Last Updated:** 11/11/2025  
**🔑 API Key Required:** Yes (free from Google)  
**💯 Demo Ready:** YES ✅
