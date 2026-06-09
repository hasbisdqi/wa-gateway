# PRD - WA GATEWAY

## 1. Informasi Project

### Nama Aplikasi

**WA Gateway**

### Platform

* Node.js Service
* REST API
* Webhook
* Docker Container
* Linux Server

### Tujuan

WA Gateway adalah layanan WhatsApp Gateway berbasis Baileys yang digunakan sebagai penghubung antara aplikasi eksternal dan WhatsApp.

Layanan ini menyediakan:

* Multi Device WhatsApp
* REST API
* Webhook Event
* Session Management
* Media Messaging
* Group Management
* Contact Validation

### Target Pengguna

* ERP
* CRM
* Sistem Desa
* Sistem Pemerintahan
* Aplikasi Internal Perusahaan
* Mobile Application
* SaaS Platform

### Tujuan Utama

Fokus utama aplikasi adalah menjadi connector service yang ringan, stabil, dan mudah diintegrasikan oleh aplikasi lain.

---

# 2. Technical Requirements

### Runtime

Gunakan:

```yaml
Node.js 22 LTS
```

### Language

Gunakan:

```yaml
TypeScript
```

### Framework

Gunakan:

```yaml
Fastify
```

### ORM

Gunakan:

```yaml
Prisma
```

### Database

Gunakan:

```yaml
PostgreSQL
```

### Queue

Gunakan:

```yaml
BullMQ
```

### Cache

Gunakan:

```yaml
Redis
```

### WhatsApp Engine

Gunakan:

```yaml
Baileys
```

### Validation

Gunakan:

```yaml
Zod
```

### Logging

Gunakan:

```yaml
Pino
```

---

# 3. Base Configuration

Semua konfigurasi harus menggunakan Environment Variable.

Contoh:

```env
APP_NAME=WA Gateway

PORT=3000

DATABASE_URL=postgres://postgres@127.0.0.1:5432/wagateway

REDIS_URL=

SESSION_PATH=/sessions

API_KEY=

WEBHOOK_TIMEOUT=10000

LOG_LEVEL=info
```

Tidak diperbolehkan hardcode credential.

---

# 4. Struktur Folder

```text
src/

├── config/
│
├── database/
│
├── modules/
│
│   ├── devices/
│   ├── messages/
│   ├── contacts/
│   ├── groups/
│   ├── webhooks/
│   ├── media/
│   └── health/
│
├── baileys/
│   ├── manager/
│   ├── sessions/
│   ├── events/
│   └── utils/
│
├── queue/
│
├── middleware/
│
├── routes/
│
├── types/
│
├── utils/
│
└── app.ts
```

---

# 5. Coding Standard

### Wajib Menggunakan

* TypeScript Strict Mode
* ESLint
* Prettier

### Wajib Menambahkan Komentar

Area berikut wajib memiliki komentar:

* API Route
* Service
* Repository
* Queue Worker
* Baileys Event Handler
* Session Manager
* Middleware

---

# 6. Flow Sistem

```text
Create Device
      │
      ▼
Generate QR
      │
      ▼
Scan QR
      │
      ▼
Connected
      │
      ▼
Send Message
      │
      ▼
Receive Message
      │
      ▼
Webhook
```

---

# 7. Authentication

### API Key

Semua endpoint wajib menggunakan:

```http
Authorization: Bearer API_KEY
```

### Jika API Key Tidak Valid

Response:

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

---

# 8. Device Management

## 8.1 Create Device

### Endpoint

```http
POST /devices
```

### Request

```json
{
  "name": "Marketing"
}
```

### Response

```json
{
  "id": "device_1",
  "name": "Marketing"
}
```

---

## 8.2 Get QR

### Endpoint

```http
GET /devices/{id}/qr
```

### Response

```json
{
  "qr": "base64"
}
```

---

## 8.3 Device Status

### Endpoint

```http
GET /devices/{id}/status
```

### Response

```json
{
  "status": "connected"
}
```

### Status Device

```text
connecting
connected
disconnected
reconnecting
```

---

## 8.4 Logout Device

### Endpoint

```http
POST /devices/{id}/logout
```

---

## 8.5 Delete Device

### Endpoint

```http
DELETE /devices/{id}
```

---

# 9. Send Message

## 9.1 Send Text Message

### Endpoint

```http
POST /messages/send
```

### Request

```json
{
  "device_id": "device_1",
  "to": "628123456789",
  "message": "Hello World"
}
```

---

## 9.2 Send Image

### Endpoint

```http
POST /messages/image
```

---

## 9.3 Send Video

### Endpoint

```http
POST /messages/video
```

---

## 9.4 Send Audio

### Endpoint

```http
POST /messages/audio
```

---

## 9.5 Send Document

### Endpoint

```http
POST /messages/document
```

---

## 9.6 Send Sticker

### Endpoint

```http
POST /messages/sticker
```

---

# 10. Contact API

## Check Number

### Endpoint

```http
POST /contacts/check
```

### Request

```json
{
  "number": "628123456789"
}
```

### Response

```json
{
  "exists": true
}
```

---

# 11. Group API

## Get Groups

### Endpoint

```http
GET /groups
```

---

## Get Group Detail

### Endpoint

```http
GET /groups/{id}
```

---

## Get Group Members

### Endpoint

```http
GET /groups/{id}/members
```

---

## Send Group Message

### Endpoint

```http
POST /groups/send
```

---

# 12. Webhook

## Tujuan

Mengirim event WhatsApp ke sistem eksternal.

---

## Event Message Received

```json
{
  "event": "message.received",
  "device_id": "device_1",
  "from": "628123456789",
  "message": "Halo"
}
```

---

## Event Message Sent

```json
{
  "event": "message.sent"
}
```

---

## Event Device Connected

```json
{
  "event": "device.connected"
}
```

---

## Event Device Disconnected

```json
{
  "event": "device.disconnected"
}
```

---

## Event QR Updated

```json
{
  "event": "device.qr"
}
```

---

# 13. Session Management

Session WhatsApp wajib tersimpan secara permanen.

Lokasi:

```text
/sessions
```

### Ketentuan

* Session tidak hilang saat restart service.
* Session tidak hilang saat container restart.
* Session dapat dipindahkan antar server.

---

# 14. Queue System

Menggunakan:

```yaml
BullMQ
Redis
```

### Job

```text
Send Message
Webhook Delivery
Reconnect Device
```

---

# 15. Health Check

## Endpoint

```http
GET /health
```

### Response

```json
{
  "status": "ok"
}
```

---

# 16. Error Handling

### Device Offline

```text
Device tidak terhubung
```

### Session Invalid

```text
Session tidak valid
```

### Invalid Number

```text
Nomor WhatsApp tidak valid
```

### Failed Send Message

```text
Pesan gagal dikirim
```

### Webhook Timeout

```text
Webhook timeout
```

---

# 17. Security

### Wajib

* API Key Authentication
* Request Validation
* Rate Limiting
* Webhook Signature
* Audit Logging

### Tidak Boleh

* Hardcode Credential
* Hardcode API Key
* Menyimpan Session Tanpa Enkripsi

---

# 18. Database Schema

## devices

```text
id
name
phone
status
session_id
created_at
updated_at
```

## webhooks

```text
id
url
secret
is_active
created_at
updated_at
```

## api_keys

```text
id
name
key
is_active
created_at
updated_at
```

## webhook_logs

```text
id
event
status
response_code
created_at
```

---

# 19. Docker Deployment

Container:

```text
wa-gateway
postgres
redis
```

Volume:

```text
sessions
uploads
logs
```

---

# 20. Definition of Done

Project dianggap selesai jika:

* API Key Authentication berjalan.
* Create Device berjalan.
* QR Code dapat dibuat.
* WhatsApp dapat terhubung.
* Session tersimpan permanen.
* Device reconnect otomatis.
* Send Text berjalan.
* Send Media berjalan.
* Contact Check berjalan.
* Group API berjalan.
* Webhook berjalan.
* Queue berjalan.
* Health Check berjalan.
* Docker deployment berhasil.
* Build production berjalan tanpa error.

---

# 21. Prioritas Implementasi

## Phase 1

* Setup Project
* Prisma
* PostgreSQL
* Redis
* API Key Authentication
* Device Management

## Phase 2

* QR Login
* Session Management
* Send Message
* Health Check

## Phase 3

* Contact API
* Group API
* Media API

## Phase 4

* Webhook
* Queue Worker
* Reconnect Manager

## Phase 5

* Rate Limiting
* Monitoring
* Audit Log
* Production Optimization
