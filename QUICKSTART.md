# 🚀 HƯỚNG DẪN CHẠY ỨNG DỤNG STUDY MATE

## Bước 1: Cài Đặt Dependencies

```bash
cd study-mate
npm install
```

## Bước 2: Chạy Ứng Dụng

### Chạy trên Web (Quickest)

```bash
npm run web
```

Ứng dụng sẽ mở tại: http://localhost:8081

### Chạy trên iOS Simulator

```bash
npm run ios
```

### Chạy trên Android Emulator

```bash
npm run android
```

### Chạy với Expo Go

```bash
npx expo start
```

Sau đó quét QR code bằng Expo Go app trên điện thoại

## Bước 3: Test Chức Năng

### 1. Dashboard (Tab Home)

- ✅ Xem statistics header
- ✅ Xem AI Recommendation card
- ✅ Thêm session mới bằng FAB button (+)
- ✅ Toggle completion checkbox
- ✅ Pull-to-refresh để reload data

### 2. Add/Edit Session (Modal)

- ✅ Chọn course từ dropdown
- ✅ Nhập duration (ví dụ: 60)
- ✅ Chọn date và time
- ✅ Nhập notes (optional)
- ✅ Check "Mark as completed" nếu muốn
- ✅ Tap Save để lưu

### 3. Analytics (Tab Explore > Analytics)

- ✅ Xem bar chart daily study minutes
- ✅ Xem course progress bars
- ✅ Check empty state nếu chưa có data

### 4. Planner (Tab Explore > Planner)

- ✅ Xem upcoming sessions
- ✅ Toggle notification switch
- ✅ Check days until indicator

### 5. Notifications (Chỉ test trên device/simulator thật)

- ✅ Grant notification permission
- ✅ Enable notification cho session
- ✅ Đợi đến thời gian session
- ✅ Nhận notification: "📚 Time to Study! It's time to study..."

## Bước 4: Chụp Screenshots

Chụp màn hình theo yêu cầu:

1. **Dashboard Screenshot:**

   - Header với Study Mate title
   - 4 statistics cards
   - AI Recommendation card
   - Session list với checkboxes
   - FAB button

2. **Add/Edit Form Screenshot:**

   - Course picker
   - Duration input
   - Date/Time pickers
   - Notes field
   - Completion checkbox
   - Cancel/Save buttons

3. **Analytics Screenshot:**

   - Tab bar (Analytics/Planner)
   - Bar chart
   - Course progress bars

4. **Planner Screenshot:**

   - Upcoming sessions
   - Notification toggles
   - Days until indicator

5. **Notification Screenshot:**
   - Notification banner (chụp khi có notification thật)

## Troubleshooting

### Lỗi: "Cannot find module '@/store/store'"

```bash
# Restart TypeScript server
# VS Code: Cmd+Shift+P > TypeScript: Restart TS Server
```

### Lỗi: Charts không hiển thị

```bash
# Cài lại dependencies
rm -rf node_modules
npm install
```

### Lỗi: Notifications không hoạt động

- Kiểm tra permissions trong device settings
- Test trên simulator/device thật (không hoạt động trên web)
- Check console logs

### Lỗi: API fetch failed

```bash
# Test API endpoint
curl https://687319aac75558e273535336.mockapi.io/api/courses
```

## Demo Data

Nếu API trống, bạn có thể thêm data mẫu bằng cách:

1. Tap FAB button (+)
2. Tạo vài sessions với thông tin:
   - Course: Mathematics, Physics, Computer Science
   - Duration: 30-120 minutes
   - Date: Hôm nay và ngày mai
   - Completion: Check một số sessions

## Tips

- **Test AI Recommendation:** Tạo sessions với completion rates khác nhau
- **Test Analytics:** Mark một số sessions as completed để thấy charts
- **Test Notifications:** Set session time = 1-2 minutes sau để test nhanh
- **Test Planner:** Tạo sessions trong tương lai

## Kiểm Tra Hoàn Thành

### Question 1 - Dashboard ✓

- [ ] Header với 4 statistics
- [ ] AI Recommendation card
- [ ] Session list với FlatList
- [ ] Pull-to-refresh
- [ ] FAB button
- [ ] Completion toggle

### Question 2 - Add/Edit ✓

- [ ] Course picker với icons
- [ ] Duration input
- [ ] Date/Time pickers
- [ ] Notes textarea
- [ ] Validation
- [ ] Save/Update

### Question 3 - Planner + Notifications ✓

- [ ] Upcoming sessions list
- [ ] Notification toggles
- [ ] Expo Notifications integration
- [ ] Schedule/cancel notifications

### Question 4 - Analytics ✓

- [ ] Bar chart (daily minutes)
- [ ] Course progress bars
- [ ] Empty state
- [ ] Redux selectors

### Question 5 - AI Recommendation ✓

- [ ] AI logic (3-tier priority)
- [ ] AI card on dashboard
- [ ] Priority badges (red/orange/green)
- [ ] Smart suggestions

## Xem Full Documentation

Đọc file [DOCUMENTATION.md](./DOCUMENTATION.md) để biết chi tiết về:

- Kiến trúc ứng dụng
- Redux store structure
- API documentation
- Code quality
- Future enhancements

---

**Good luck! 🎓**
