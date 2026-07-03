# Society Maintenance Tracker

A production-ready, highly polished, and fully responsive **MERN Stack** Society Maintenance Tracker. This application enables apartment co-operatives to automate maintenance complaint workflows, coordinate administrative noticed pins, track status histories, trigger automated email notifications, and dynamically identify overdue Service Level Agreement (SLA) tickets.

---

## 🏗️ Folder Structure

```text
├── data/
│   └── db.json               # Lightweight, file-persistent local database (live evaluation)
├── server/
│   ├── db.ts                 # Database adapter with local-JSON storage and production Mongoose mappings
│   └── mailer.ts             # Nodemailer dispatcher with grace-full console logging fallbacks
├── src/
│   ├── components/
│   │   ├── AdminDashboard.tsx   # Admin dashboard: statistics, gauges, search filters, and SLA controls
│   │   ├── AuthScreen.tsx       # Secure registration and login panel with prefilled demo credentials
│   │   ├── ComplaintForm.tsx    # Drag-and-drop file uploader and validator to submit maintenance tickets
│   │   ├── Navbar.tsx           # Global navigation with theme selectors and session controls
│   │   ├── NoticeBoard.tsx      # Announcements timeline with pinned notices and deletion workflows
│   │   ├── ProfileEditor.tsx    # User display coordinate editor
│   │   └── Toast.tsx            # Micro-animated toast alerts
│   ├── context/
│   │   └── AuthContext.tsx      # React Context engine coordinating sessions, tokens, and storage
│   ├── App.tsx                  # Master routing orchestrator and layout manager
│   ├── index.css                # Global Tailwind CSS configurations and Google Font definitions
│   ├── main.tsx                 # Core application entrypoint
│   └── types.ts                 # Shared system interfaces and TypeScript definitions
├── server.ts                 # Main full-stack Express REST API endpoints and Vite dev-server compiler
├── package.json              # System configuration and compilation commands
└── tsconfig.json             # TypeScript project compiler directives
```

---

## 🗄️ MongoDB Database Schemas (Production Mongoose)

Below are the exact database schema structures mapped to Mongoose models for a production MongoDB deployment:

### 1. User Model
```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface IUserModel extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'resident' | 'admin';
  flatNumber?: string;
  phoneNumber?: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUserModel>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['resident', 'admin'], default: 'resident' },
  flatNumber: { type: String },
  phoneNumber: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export const UserModel = mongoose.model<IUserModel>('User', UserSchema);
```

### 2. Complaint Model (Workflow Lifecycle + Status History)
```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface IComplaintModel extends Document {
  title: string;
  description: string;
  category: 'Plumbing' | 'Electrical' | 'Security' | 'Cleanliness' | 'Carpentry' | 'Others';
  photo?: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  priority: 'Low' | 'Medium' | 'High';
  createdBy: mongoose.Types.ObjectId;
  createdByName: string;
  flatNumber: string;
  statusHistory: Array<{
    status: string;
    note?: string;
    actorName: string;
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintSchema = new Schema<IComplaintModel>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true, enum: ['Plumbing', 'Electrical', 'Security', 'Cleanliness', 'Carpentry', 'Others'] },
  photo: { type: String }, // Base64 image payload or Cloudinary secure URL
  status: { type: String, required: true, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
  priority: { type: String, required: true, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdByName: { type: String, required: true },
  flatNumber: { type: String, required: true },
  statusHistory: [{
    status: { type: String, required: true },
    note: { type: String },
    actorName: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const ComplaintModel = mongoose.model<IComplaintModel>('Complaint', ComplaintSchema);
```

### 3. Notice Board Model
```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface INoticeModel extends Document {
  title: string;
  content: string;
  isImportant: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdByName: string;
  createdAt: Date;
}

const NoticeSchema = new Schema<INoticeModel>({
  title: { type: String, required: true },
  content: { type: String, required: true },
  isImportant: { type: Boolean, default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdByName: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const NoticeModel = mongoose.model<INoticeModel>('Notice', NoticeSchema);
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

### 2. Overdue SLA Detection (Dynamic Thresholding)
SLA compliance is calculated dynamically at query time rather than being hardcoded. The system uses a centralized database parameter: `settings.overdueThresholdDays` (defaulting to 5 days, but configurable on-the-fly by administrators in their dashboard settings panel).

During complaint queries, the backend evaluates complaints whose status is not yet `'Resolved'`. It computes the duration elapsed since `createdAt`:
$$\text{Days Open} = \left\lceil \frac{\text{Current Time} - \text{Created At}}{1000 \times 60 \times 60 \times 24} \right\rceil$$
If $\text{Days Open} > \text{SLA Threshold}$, the backend injects an active `isOverdue: true` boolean field. On the admin dashboard:
*   Overdue items are sorted using a multi-tiered comparison algorithm that positions all **SLA Overdue** complaints at the absolute top of the queue.
*   Priority weightings (*High*, *Medium*, *Low*) are evaluated next, followed by creation timestamps.
*   This sorting guarantees that overdue complaints are never lost beneath newer tickets.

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

## 🚀 Deployment Instructions

### 1. Preparing the Environment Variable Declarations
Create a `.env` file in the root directory (based on `.env.example`):
```env
PORT=3000
NODE_ENV=production
JWT_SECRET=specify_a_strong_random_secret_here
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
SMTP_FROM=noreply@yourdomain.com
```

### 2. Deployment on Render / Railway / Heroku
To deploy this project to an external full-stack Node container provider:
1.  **Repository Setup**: Push this complete codebase to a Git repository (GitHub / GitLab).
2.  **Service Type**: Create a new **Web Service** on Render or Railway.
3.  **Build Command**: Configure the service to execute:
    ```bash
    npm run build
    ```
    *This runs `vite build` to bundle the React frontend, and bundles the Node server.ts file into `dist/server.cjs` via esbuild.*
4.  **Start Command**: Configure the service to execute:
    ```bash
    npm run start
    ```
    *This launches the compiled Node server on port 3000.*
5.  **Environment Variables**: Input your production `JWT_SECRET` and SMTP mail credentials in the host's environment settings panel.
