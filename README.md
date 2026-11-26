# GOPAL TRANSPORT — Full System Starter v3 (No Razorpay)

This version includes a React dashboard, Express API, PostgreSQL/Prisma database, role-based JWT login, consignment management, one Code 128 barcode per shop consignment, Bluetooth HID scanning, offline scan queue, trip and accounts foundations, POD uploads, GPS location capture, map display, WhatsApp sharing and an optional WhatsApp Cloud API endpoint. **Razorpay/payment gateway is intentionally excluded.** Payments are recorded manually as cash, UPI, bank transfer, cheque or other mode.

## Requirements and setup
- Node.js 20+
- PostgreSQL 14+
- npm

1. Extract this ZIP and open a terminal in the project folder.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` plus a long random `JWT_SECRET`.
3. Create an empty PostgreSQL database named `gopal_transport`.
4. Run:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run dev
   ```
5. Open `http://localhost:5173`.

### Demo login
- Admin: `admin@gopaltransport.local`
- Password: `ChangeMe123!`

Change the demo password before any real use. The sample shop ID is `demo-shop-1`.

## Barcode scanning
- One unique barcode identifies one entire shop consignment (not each package).
- Use a Bluetooth scanner in HID keyboard mode; configure it to append Enter.
- Pair the scanner with the Android device/computer, open **Barcode Scanning**, focus the input and scan.
- The barcode is Code 128. Offline scans are queued in browser local storage and can be manually synchronized.

## WhatsApp
- Each consignment detail has a **WhatsApp update** action. It opens WhatsApp with a prefilled tracking update; the user reviews and sends it.
- For server-side WhatsApp Cloud API sending, configure `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_API_VERSION` in `.env`. The authenticated endpoint is `POST /api/integrations/whatsapp/send` with `{ "to": "91XXXXXXXXXX", "message": "..." }`.
- Meta business verification, an approved WhatsApp Business number, applicable templates/opt-in and messaging policy compliance may be required. Free-form messages are subject to WhatsApp's customer-service window. Credentials are not included in this ZIP.

## GPS and maps
- Open **GPS & Maps** on the driver's phone, select the active trip and tap **Start tracking**. Allow location permission. The browser sends periodic GPS updates while that page remains open; tap Stop when the trip ends.
- Latest location is displayed on an OpenStreetMap embed and can be opened in Google Maps.
- GPS requires HTTPS on a deployed site (localhost is generally permitted). The phone must have location services and data connectivity. Browser tracking is not guaranteed to continue in the background or when the page is closed. For reliable background tracking, build and test a native Android driver app.

## Included foundations
- Admin, Munshi, Driver and Shop roles
- Consignment records, status history and barcode generation/scanning
- Trip, vehicle, driver and shop database models
- Proof of delivery photo and signature-image uploads
- Manual bill/payment records; no payment gateway
- Reports API, Socket.IO events and offline scan queue
- Vehicle document expiry date fields in the database
- GPS trip-location records and map display
- WhatsApp share link and optional Cloud API send endpoint

## Important implementation limits
This is a starter build, not a certified production logistics system. The GPS screen currently captures the phone running the page; it is not a background Android tracker and does not yet show a fleet-wide historical route dashboard. WhatsApp Cloud API needs your Meta credentials and compliance setup; the click-to-chat option requires a person to press Send. Admin screens for complete shop/vehicle/driver CRUD, automated document-expiry reminders, advanced per-truck profitability, GST-ready invoice layouts, a full drawn signature pad, robust encrypted offline sync, fine-grained driver/shop access, automated cloud backups, monitoring and a full security review still need completion/testing. File uploads use local disk by default.

Before real customer or driver use, deploy behind HTTPS, configure private object storage and database backups, change demo credentials, review access controls, test backup restoration and obtain appropriate consent for employee/driver location tracking.

## Key API routes
- `POST /api/auth/login`
- `GET/POST /api/consignments`
- `POST /api/consignments/:id/scan`
- `POST /api/consignments/:id/pod`
- `GET/POST /api/trips`, `POST /api/trips/:id/assign`
- `GET/POST /api/accounts/bills`, `POST /api/accounts/bills/:id/payments`
- `POST /api/integrations/gps/:tripId`, `GET /api/integrations/gps/:tripId`
- `POST /api/integrations/whatsapp/send`
