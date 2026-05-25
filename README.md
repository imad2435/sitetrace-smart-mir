# SiteTrace Smart MIR 🏗️

> **Enterprise-Grade Material Inspection Request (MIR) & Material Traceability Workspace**

SiteTrace Smart MIR is a professional **MERN stack** (MongoDB, Express, React, Node.js) web application designed for construction, MEP, oil & gas, and industrial projects. The system digitizes the entire material quality control cycle—from warehouse receiving to engineer inspection checklists and consultant sign-offs—and implements robust, printable QR-code traceability to track materials as they are installed on-site [1].

---

## 🚀 Core Features

### 🔒 1. Secure Role-Based Access Control (RBAC)
* Secured with encrypted server-side password hashing (`bcryptjs`) and secure **JSON Web Tokens (JWT)**.
* Role-based workspace permissions for five user classes: **Admin**, **Project Manager**, **Storekeeper**, **QA/QC Engineer**, and **Consultant**.

### 📁 2. Projects Setup & Material Submittals (MAS)
* Admin and Project Managers can register active project workspaces.
* Link approved engineering materials—known as **Approved Material Submittals (MAS)**—defining the approved manufacturer, technical specification standards, and verified supplier.

### 📦 3. Site Material Receiving Log
* Storekeepers can log incoming deliveries against the approved MAS list.
* Prompts input for delivery note numbers, received quantities, and on-site storage locations, preventing unapproved materials from being recorded.

### 📝 4. Material Inspection Requests (MIR)
* QA/QC Engineers can raise MIRs on any pending delivery.
* Includes a 4-point technical checklist (visual check, quantity check, documentation check, and dimension compliance check) and links factory heat/batch numbers and Material Test Certificates (MTC).

### ✍️ 5. Consultant Review Portal
* Consultants can review inspection requests, leave engineering remarks, print initials as a digital signature, and mark the inspection as **Approved**, **Conditionally Approved**, or **Rejected**.

### 🔍 6. QR Code Traceability Label Generation
* On consultant approval, the system auto-generates a unique traceability code [1].
* Renders a printable, custom-styled sticker label complete with a **scannable QR Code**, project parameters, and inspection reference numbers [1].
* On-site workers can scan and log exactly which zone, room, or level the material was installed in, completing the life cycle [1].

### 📜 7. Immutable System Audit Logs
* Automatically records every transaction (user registrations, project setups, material arrivals, MIR submissions, and approvals).
* Presents an immutable, real-time vertical activity timeline showing who performed what action, when, and where.

---

## 🛠️ Technology Stack

* **Frontend:** React.js, Vite, Tailwind CSS, React Router DOM, Axios
* **Backend:** Node.js, Express.js, JSON Web Tokens (JWT)
* **Database:** MongoDB, Mongoose ORM
* **Security:** Bcrypt.js, Dotenv Configuration

---

## 📂 Project Structure

```text
sitetrace-smart-mir/
├── backend/
│   ├── middleware/
│   │   └── authMiddleware.js      # JWT authentication & role authorization
│   ├── models/
│   │   ├── User.js                # Encrypted User profile model
│   │   ├── Project.js             # Project contract parameters
│   │   ├── MaterialSubmittal.js   # Approved material specifications (MAS)
│   │   ├── MaterialReceipt.js     # Received delivery note logger
│   │   ├── MIR.js                 # Inspection checklists & signature reports
│   │   ├── QRTrace.js             # Material installation tracking records
│   │   └── AuditLog.js            # Immutable system actions
│   ├── routes/
│   │   ├── auth.js                # Login & register REST endpoints
│   │   ├── project.js             # Project & MAS REST endpoints
│   │   ├── receipt.js             # Delivery receipts REST endpoints
│   │   ├── mir.js                 # Inspection & approval REST endpoints
│   │   └── trace.js               # Trace lookups & installations REST endpoints
│   ├── .env                       # Backend database configuration file
│   ├── server.js                  # Express.js main server & database connector
│   └── package.json
└── frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx    # Global React security state & API manager
    │   ├── pages/
    │   │   ├── Login.jsx          # SaaS login card component
    │   │   ├── Register.jsx       # Registration & role select form
    │   │   ├── Projects.jsx       # Project list grid & creator
    │   │   ├── ProjectDetails.jsx # Core multi-tab engineering workstation
    │   │   └── Trace.jsx          # QR Lookup searcher & installation logger
    │   ├── App.jsx                # Layout navigation & Protected member routes
    │   ├── main.jsx               # Auth state wrapper
    │   └── index.css              # Tailwind imports
    ├── index.html
    ├── vite.config.js
    └── package.json

⚙️ Installation & Local Setup Guide
Follow these instructions to clone, configure, and boot up this project locally on your machine.
Prerequisites
Ensure you have Node.js (LTS Version) installed.
Ensure you have MongoDB Community Server installed and running locally.
1. Configure the Backend Server
Open a terminal in your project root and run:
code
Bash
# Move into the backend directory
cd backend

# Install dependencies
npm install

# Create the .env configuration file (Done automatically inside VS Code)
# Ensure your .env has the following variables:
# PORT=5000
# MONGO_URI=mongodb://127.0.0.1:27017/sitetrace_smart_mir
# JWT_SECRET=super_secret_sitetrace_key_2026

# Start the Node.js server in development watch mode
npm run dev
2. Configure the Frontend App
Open a second terminal in your project root and run:
code
Bash
# Move into the frontend directory
cd frontend

# Install dependencies
npm install

# Start the Vite React development server
npm run dev
Open your browser and navigate to http://localhost:5173 to access the system!
🛡️ License
Distributed under the MIT License. See LICENSE for more information.
code
Code
---

