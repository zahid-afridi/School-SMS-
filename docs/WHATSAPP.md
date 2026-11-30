# Messaging (SMSGate) — School (SmS)

School-SMS sends all automated and manual messages (Compose, Attendance, Fee Reminders, Fee Receipts, Exam Results, Announcements) through **SMSGate** (`sms-gate.app`) running on an Android phone.

## Setup

1. Install **SMSGate** on your Android phone.
2. Open the app, go to **Home**, turn on **Local Server**, and tap **Start Service** (or enable **Cloud Server**).
3. In School-SMS, open **Messages → Connection** (`/dashboard/messages/connection`).
4. Enter the **Server URL** (e.g. `http://192.168.1.50:8080` or `https://api.sms-gate.app/3rdparty/v1`), **Username**, and **Password** shown in the app, then click **Save & Test Connection**.

Optional fallback in `backend/.env`:
```env
SMSGATE_URL=http://192.168.1.50:8080
SMSGATE_USERNAME=your_username
SMSGATE_PASSWORD=your_password
```
