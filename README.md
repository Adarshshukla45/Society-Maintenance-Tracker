# Society Maintenance Tracker

A production-ready, highly polished, and fully responsive **MERN Stack** Society Maintenance Tracker. This application enables apartment co-operatives to automate maintenance complaint workflows, coordinate administrative noticed pins, track status histories, trigger automated email notifications, and dynamically identify overdue Service Level Agreement (SLA) tickets.

---

## 🏗️ Folder Structure

```text
├── data/
│   └── db.json               # Lightweight, file-persistent local database (live evaluation)
├── server/
│   ├── db.js                 # Database adapter with local-JSON storage and production Mongoose mappings
│   └── mailer.js             # Nodemailer dispatcher with grace-full console logging fallbacks
├── src/
│   ├── components/
│   │   ├── AdminDashboard.jsx   # Admin dashboard: statistics, gauges, search filters, and SLA controls
│   │   ├── AuthScreen.jsx       # Secure registration and login panel with prefilled demo credentials
│   │   ├── ComplaintForm.jsx    # Drag-and-drop file uploader and validator to submit maintenance tickets
│   │   ├── Navbar.jsx           # Global navigation with theme selectors and session controls
│   │   ├── NoticeBoard.jsx      # Announcements timeline with pinned notices and deletion workflows
│   │   ├── ProfileEditor.jsx    # User display coordinate editor
│   │   └── Toast.jsx            # Micro-animated toast alerts
│   ├── context/
│   │   └── AuthContext.jsx      # React Context engine coordinating sessions, tokens, and storage
│   ├── App.jsx                  # Master routing orchestrator and layout manager
│   ├── index.css                # Global Tailwind CSS configurations and Google Font definitions
│   ├── main.jsx                 # Core application entrypoint
│   └── types.js                 # Shared system interfaces and TypeScript definitions
├── server.js                 # Main full-stack Express REST API endpoints and Vite dev-server compiler
├── package.json              # System configuration and compilation commands
└── tsconfig.json             # TypeScript project compiler directives
```

---


## ⚡ REST API Documentation

All routes (except `/api/auth/register` and `/api/auth/login`) require a JWT in the header:
`Authorization: Bearer <your_jwt_token>`

| Method | Endpoint | Description | Request Body / Query | Role Access |
|:---|:---|:---|:---|:---|
| **POST** | `/api/auth/register` | Create a new user account (Resident / Admin) | `{ name, email, password, role, flatNumber?, phoneNumber? }` | Public |
| **POST** | `/api/auth/login` | Sign in with email and password | `{ email, password }` | Public |
| **GET** | `/api/auth/me` | Fetch active user's details | *None* | Authenticated |
| **PUT** | `/api/profile` | Update profile information | `{ name?, flatNumber?, phoneNumber? }` | Authenticated |
| **POST** | `/api/complaints` | Raise a maintenance complaint | `{ title, description, category, photo? }` | Resident |
| **GET** | `/api/complaints` | Fetch complaints list | *None* | Resident (Own) / Admin (All) |
| **GET** | `/api/complaints/:id` | Get individual complaint details | *None* | Resident (Own) / Admin (All) |
| **PUT** | `/api/complaints/:id` | Update status, priority, and add note | `{ status?, priority?, note? }` | Admin Only |
| **GET** | `/api/notices` | Fetch announcements timeline | *None* | Authenticated |
| **POST** | `/api/notices` | Pin a new announcement notice | `{ title, content, isImportant }` | Admin Only |
| **DELETE** | `/api/notices/:id` | Delete an announcement notice | *None* | Admin Only |
| **GET** | `/api/admin/analytics` | Fetch summary statistics and category counts | *None* | Admin Only |
| **GET** | `/api/admin/settings` | Get current SLA Overdue day threshold | *None* | Admin Only |
| **PUT** | `/api/admin/settings` | Update SLA Overdue day threshold | `{ overdueThresholdDays }` | Admin Only |

---

## 📘 System Design Write-Up

### 1. Complaint History Model
A maintenance complaint is not a static state, but a dynamic, multi-actor workflow lifecycle. To maintain auditing precision, we implemented a sub-document array structure (`statusHistory` array) nested directly inside each `Complaint` document. Each update made by an administrator—whether changing status (e.g. from *Open* to *In Progress*) or adding check notes—generates a distinct status audit payload. This payload logs:
*   The exact `status` value transition.
*   The descriptive `note` or remarks inputted by the administrator.
*   The `actorName` (identifying the administrator who performed the update).
*   The high-resolution ISO-8601 `timestamp`.

By nesting this timeline directly inside the parent complaint, we achieve high-efficiency reads, avoiding expensive table joins. On the client-side, this list is rendered in chronological order as a micro-animated vertical timeline. This ensures total transparency for residents monitoring their tickets.


### 3. File & Photo Attachment Handling
To make raising a complaint smooth inside sandboxed environments (such as browser iframes), the application supports binary image uploading. 
1.  **Client-Side Capture**: Residents can drag-and-drop or select an image file. The browser reads it as a `Data URL` Base64 string using the `FileReader` API.
2.  **Size Validation**: Client-side validation checks that files do not exceed 5MB to preserve performance.
3.  **Backend Ingestion**: The Express server accommodates large base64 strings by scaling payload capacities up to 50MB using `express.json({ limit: '50mb' })`.
4.  **Production Migration (Cloudinary)**: In production environments, this base64 string can be piped directly into Cloudinary using the SDK:
    ```typescript
    import { v2 as cloudinary } from 'cloudinary';
    const uploadResponse = await cloudinary.uploader.upload(base64Image, {
      folder: 'society_complaints',
    });
    const photoUrl = uploadResponse.secure_url;
    ```
    This securely separates heavy file assets from transactional data records.

### 4. Notification Flow
Automating communication keeps residents updated without administrative overhead. This system features real-time notifications via **Nodemailer**:
*   **Trigger Points**: When an administrator updates a complaint's status, or posts a new notice marked as **Urgent / Pinned**, the system queues an email.
*   **Aesthetic Styling**: The dispatch engine compiles responsive HTML email templates with clean layout structures, custom theme colors, and clear status labels.
*   **SMTP Fallback Protection**: In development/evaluation environments, if the `.env` variables for SMTP servers are not configured, the mailer fails gracefully. It prints a beautifully formatted representation of the email to the server's console. This ensures developers can test and inspect email flows locally without any external dependencies.

---



