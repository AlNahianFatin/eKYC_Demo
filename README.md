# 🏦 eKYC Demo | BASIC BANK LIMITED

<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Application-00C853?style=for-the-badge&logo=vercel&logoColor=white)](https://ekycdemofrontend.vercel.app)
[![GitHub Stars](https://img.shields.io/github/stars/AlNahianFatin/eKYC_Demo?style=for-the-badge)](https://github.com/AlNahianFatin/eKYC_Demo/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/AlNahianFatin/eKYC_Demo?style=for-the-badge)](https://github.com/AlNahianFatin/eKYC_Demo/network)
[![GitHub Issues](https://img.shields.io/github/issues/AlNahianFatin/eKYC_Demo?style=for-the-badge)](https://github.com/AlNahianFatin/eKYC_Demo/issues)
[![Last Commit](https://img.shields.io/github/last-commit/AlNahianFatin/eKYC_Demo?style=for-the-badge)](https://github.com/AlNahianFatin/eKYC_Demo/commits/main)

**A full-stack Electronic Know Your Customer (eKYC) application demonstrating a digital bank account opening process with OTP verification, National ID processing, facial verification, document management, and application submission.**

**BASIC BANK LIMITED — Serving people for progress**

🚀 [Live Demo](https://ekycdemofrontend.vercel.app) • [GitHub Repository](https://github.com/AlNahianFatin/eKYC_Demo) • [API Documentation](#-api-documentation) • [Report an Issue](https://github.com/AlNahianFatin/eKYC_Demo/issues)

</div>

---

## 📖 Overview

The **eKYC Demo | BASIC BANK LIMITED** is a full-stack electronic Know Your Customer application designed to demonstrate a digital customer onboarding and bank account opening workflow.

The application digitizes the traditional account opening process by allowing customers to provide their information, verify their mobile numbers, upload National Identity Card (NID) documents, complete facial verification, select banking products, and submit their applications electronically.

The system is developed using Next.js, React, TypeScript, Node.js, Express.js, Prisma ORM, and Python-based face recognition technology.

### Project Objectives

- Digitize the traditional bank account opening process.
- Reduce manual data entry through NID information extraction.
- Verify customers through mobile OTP authentication.
- Introduce facial verification and biometric matching.
- Provide secure document and image upload functionality.
- Maintain application progress across multiple onboarding steps.
- Prevent users from exceeding permitted application and account limits.

## ✨ Features

### Customer Onboarding
- Mobile number verification through OTP.
- OTP expiration and resend functionality.
- Application continuation.
- Step-by-step account opening workflow.
- Application and account creation restrictions.

### National ID Verification
- Front and back NID image uploads.
- English and Bengali OCR processing.
- Tesseract.js integration.
- NID information extraction.
- Existing document preservation when images remain unchanged.

### Facial Verification
- Browser-based selfie capture.
- MediaPipe-based liveness verification.
- Python Face Recognition SDK integration.
- Facial feature extraction and comparison.
- Configurable face-matching threshold.
- Signed liveness session verification.

### Banking Information
- Banking product selection.
- Contact information.
- Personal information.
- Account information.
- Nominee information and document uploads.
- Signature submission.
- Application preview and final submission.

### Backend and Security
- RESTful API architecture.
- Express.js and TypeScript.
- Prisma ORM.
- SQLite and Turso/libSQL support.
- JWT authentication.
- HTTP-only authentication cookies.
- bcryptjs password hashing.
- Zod request validation.
- Multer file uploads.
- Cloudinary image storage.
- Centralized error handling.

## 🖥️ Screenshots

Add application screenshots under `screenshots/`:

```text
screenshots/
├── HomePage.png
├── MobileVerification.png
├── OTPVerification.png
├── NIDVerification.png
├── FaceVerification.png
├── ProductSelection.png
├── PersonalInformation.png
├── AccountInformation.png
├── NomineeInformation.png
├── SignatureSubmission.png
└── ApplicationPreview.png
```

Example:

```markdown
![Home Page](./screenshots/HomePage.png)
```

## 🛠️ Technology Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui
- Base UI
- Lucide Icons
- Sonner

### Backend
- Node.js
- Express.js 5
- TypeScript
- Prisma ORM 7
- Zod
- JWT
- bcryptjs
- Multer
- Sharp
- Cookie Parser
- CORS

### Database and Storage
- SQLite
- Turso / libSQL
- Cloudinary

### OCR and Facial Verification
- Tesseract.js 6
- English OCR language data
- Bengali OCR language data
- MediaPipe Tasks Vision
- Python Face Recognition SDK

### Development Tools
- npm
- Biome
- Git
- Visual Studio Code
- Postman

---

## 🏗️ System Architecture

```text
                       CUSTOMER
                          |
                          v
                    WEB BROWSER
                          |
                          v
                  NEXT.JS FRONTEND
                     Port 3000
                          |
                     REST API
                          |
                          v
                  EXPRESS.JS BACKEND
                     Port 5000
                          |
           +--------------+--------------+
           |              |              |
           v              v              v
        PRISMA        CLOUDINARY     TESSERACT.JS
           |                             |
           v                             v
      SQLITE/TURSO                 ENGLISH/BENGALI
                                         OCR

                FACIAL VERIFICATION
                          |
                          v
                   MEDIAPIPE VISION
                          |
                          v
                  LIVENESS EVIDENCE
                          |
                          v
                  EXPRESS BACKEND
                          |
                          v
                  PYTHON FACE SDK
                          |
                          v
                    FACE MATCHING
```

### Application Workflow

1. Create an account opening session.
2. Submit a mobile number.
3. Verify the mobile number using OTP.
4. Upload NID front and back images.
5. Extract and verify NID information.
6. Complete facial liveness verification.
7. Perform face matching.
8. Select a banking product.
9. Submit contact information.
10. Submit personal information.
11. Submit account information.
12. Provide nominee information.
13. Submit a signature.
14. Review the application.
15. Confirm and submit the application.

---

## 📁 Project Structure

```text
eKYC_Demo/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── scripts/
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── lib/
│   │   ├── middlewares/
│   │   ├── modules/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── public/
│   ├── scripts/
│   ├── .env.example
│   └── package.json
│
├── README.md
└── .gitignore
```

---

# 🚀 Getting Started

## 1. Prerequisites

| Software | Purpose |
|---|---|
| Node.js 22 LTS | JavaScript runtime |
| npm | Package management |
| Git | Version control |
| Python 3.9+ | Face Recognition SDK |
| Visual Studio Code | Code editor |
| Tesseract language data | OCR language support |

Download:

- [Node.js](https://nodejs.org/)
- [Python](https://www.python.org/)
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)
- [Tesseract OCR](https://github.com/tesseract-ocr/tessdata)

Verify installation:

```bash
node --version
npm --version
git --version
python --version
```

## 2. Clone the Repository

```bash
git clone https://github.com/AlNahianFatin/eKYC_Demo.git

cd eKYC_Demo
```

---

# 🖥️ Frontend Setup — Next.js

## 3. Install Frontend Dependencies

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

### Create Environment File

**CMD:**

```cmd
copy .env.example .env.local
```

**PowerShell:**

```powershell
Copy-Item .env.example .env.local
```

### Configure `frontend/.env.local`

```env
PORT=3000

NEXT_PUBLIC_NODE_ENV=development

MOCK_PROJECT=true

BACKEND_URL=http://localhost:5000

LIVENESS_SECRET=your_shared_liveness_secret

JWT_ACCESS_SECRET=your_access_secret

JWT_REFRESH_SECRET=your_refresh_secret

JWT_ACCESS_EXPIRES_IN=1d

JWT_REFRESH_EXPIRES_IN=7d
```

The frontend and backend must use matching shared authentication and liveness secrets where required by the implementation.

### Configure Liveness Assets

```bash
npm run setup:liveness
```

### Start Frontend

```bash
npm run dev
```

Frontend:

```text
http://localhost:3000
```

### Frontend Commands

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run setup:liveness` | Configure liveness assets |
| `npm run format:check` | Check formatting |
| `npm run format:fix` | Fix formatting |
| `npm run lint:check` | Check linting |
| `npm run lint:fix` | Fix lint issues |

---

# ⚙️ Backend Setup — Express.js

## 4. Install Backend Dependencies

Open another terminal.

```bash
cd eKYC_Demo/backend
```

Install dependencies:

```bash
npm install
```

### Create Environment File

**CMD:**

```cmd
copy .env.example .env
```

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

### Configure `backend/.env`

```env
# DATABASE
LOCAL_DATABASE_URL="file:./dev.db"

TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=

# SERVER
PORT=5000

NODE_ENV=DEVELOPMENT

MOCK_PROJECT=true

APP_URL=http://localhost:3000

# CLOUDINARY
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# JWT
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

JWT_ACCESS_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=7d

BCRYPT_SALT_ROUNDS=12

# GOVERNMENT API
GOVERNMENT_API_URL=your_government_api_url
GOVERNMENT_MOCK_API_KEY=your_government_mock_api_key

GOVERNMENT_PHOTO_ALLOWED_HOSTS=res.cloudinary.com

# FACIAL VERIFICATION
LIVENESS_SECRET=your_shared_liveness_secret

FACE_RECOGNITION_PYTHON=E:/eKYC/Open-Source-Face-Recognition-SDK/.venv/Scripts/python.exe

FACE_RECOGNITION_SDK_PATH=E:/eKYC/Open-Source-Face-Recognition-SDK

FACE_MATCH_THRESHOLD=75

# TESTER ADMIN
TESTER_ADMIN_NAME=Tester Admin
TESTER_ADMIN_EMAIL=admin@example.com
TESTER_ADMIN_PASSWORD=ChangeThisPassword123!
```

Replace placeholders with your actual values. Refer to `.env.example` for the authoritative list of required variables.

### Generate Prisma Client

```bash
npm run db:generate
```

### Initialize Database

```bash
npm run db:migrate:dev
```

For an initial migration when none exists:

```bash
npm run db:migrate:dev -- --name init
```

Alternatively:

```bash
npm run db:push
```

### Prisma Studio

```bash
npm run db:studio
```

### Start Backend

```bash
npm run dev
```

Backend:

```text
http://localhost:5000
```

### Backend Commands

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Build backend |
| `npm run start` | Start production server |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate:dev` | Development migrations |
| `npm run db:migrate:turso` | Turso migrations |
| `npm run db:push` | Synchronize schema |
| `npm run db:studio` | Open Prisma Studio |
| `npm run typecheck` | TypeScript checking |
| `npm run format:check` | Formatting check |
| `npm run format:fix` | Format source |
| `npm run lint:check` | Lint check |
| `npm run lint:fix` | Fix lint issues |

---

# 🐍 Python Setup — Face Recognition SDK

## 5. Configure Python Virtual Environment

The backend integrates a separate Python-based face recognition SDK.

Repository:

[Open-Source Face Recognition SDK](https://github.com/Faceplugin-ltd/Open-Source-Face-Recognition-SDK)

### Step 1. Create Workspace

**CMD:**

```cmd
mkdir E:\eKYC
cd /d E:\eKYC
```

**PowerShell:**

```powershell
New-Item -ItemType Directory -Force E:\eKYC
Set-Location E:\eKYC
```

### Step 2. Clone SDK

```bash
git clone https://github.com/Faceplugin-ltd/Open-Source-Face-Recognition-SDK.git
```

### Step 3. Navigate to SDK

```bash
cd Open-Source-Face-Recognition-SDK
```

### Step 4. Create Virtual Environment

```bash
python -m venv .venv
```

Alternatively:

```bash
py -m venv .venv
```

### Step 5. Activate Environment

**CMD:**

```cmd
.venv\Scripts\activate.bat
```

**PowerShell:**

```powershell
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Activate again:

```powershell
.\.venv\Scripts\Activate.ps1
```

### Step 6. Upgrade pip

```bash
python -m pip install --upgrade pip
```

### Step 7. Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 8. Verify Python

```bash
python --version
pip --version
```

### Step 9. Configure Backend Environment

```env
FACE_RECOGNITION_PYTHON=E:/eKYC/Open-Source-Face-Recognition-SDK/.venv/Scripts/python.exe

FACE_RECOGNITION_SDK_PATH=E:/eKYC/Open-Source-Face-Recognition-SDK

FACE_MATCH_THRESHOLD=75
```

Use the actual absolute paths on your machine.

Restart the backend after updating these values.

---

# 🔍 OCR Configuration

## 6. Tesseract OCR

The backend uses Tesseract.js for Optical Character Recognition.

Supported language data:

| Language | Code |
|---|---|
| English | `eng` |
| Bengali | `ben` |

The OCR engine processes NID document images and extracts relevant information.

Tesseract.js is installed through the backend npm dependencies. It does not require the separate Python virtual environment.

---

# 🗄️ Database Configuration

## 7. SQLite and Turso

### Local SQLite

```env
LOCAL_DATABASE_URL="file:./dev.db"
```

Use Prisma migrations during local development:

```bash
npm run db:generate

npm run db:migrate:dev
```

### Turso / libSQL

```env
TURSO_DATABASE_URL=libsql://your-database-your-org.turso.io

TURSO_AUTH_TOKEN=your_turso_auth_token
```

Install and configure the Turso CLI:

[Turso Documentation](https://docs.turso.tech/)

Retrieve database URL:

```bash
turso db show your-database-name --url
```

Create authentication token:

```bash
turso db tokens create your-database-name
```

Apply remote migrations:

```bash
npm run db:migrate:turso
```

---

# ☁️ Cloudinary Configuration

## 8. Image Storage

Create an account:

[Cloudinary](https://cloudinary.com/)

Configure:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name

CLOUDINARY_API_KEY=your_api_key

CLOUDINARY_API_SECRET=your_api_secret
```

Cloudinary is used for storing customer documents and images.

Never expose the API secret through frontend environment variables.

---

# 📡 API Documentation

## 9. Postman Collection

The project includes a Postman collection containing API requests for the following modules:

- Government Response — NID Record
- Branch Management
- Admin Management

### Import Postman Collection

Import the collection into Postman using the following link:

[Open eKYC Demo Postman Collection](https://go.postman.co/collection/48953828-87a5e18a-5a25-4e2a-85da-ae8663ec881d?source=collection_link)

Alternatively, import the `eKYC Demo.postman_collection.json` file into Postman.

### Configure Base URL

The collection uses a variable named `baseUrl`.

Create a Postman collection variable:

| Variable | Local Development Value |
|---|---|
| `baseUrl` | `http://localhost:5000/api/v1` |

Use the actual backend API prefix configured in your application. If your backend routes are mounted differently, update this variable accordingly.

### API Endpoint Overview

| Module | Method | Endpoint | Description |
|---|---|---|---|
| Government Response | POST | `/governmentResponse/addNidRecord` | Add NID record |
| Government Response | GET | `/governmentResponse/getNidRecord/:nationalId` | Retrieve NID record |
| Government Response | PUT | `/governmentResponse/updateNidRecord/:id` | Update NID record |
| Branch | GET | `/branch` | Retrieve all branches |
| Branch | POST | `/branch` | Create a branch |
| Admin | POST | `/admin/admin-login` | Admin login |
| Admin | PATCH | `/admin/approve-application/:applicationId` | Approve application |

---

## 10. Government Response — NID Record API

These endpoints simulate government-side NID record management.

### 10.1 Add NID Record

**Method:** `POST`

**Endpoint:**

```http
{{baseUrl}}/governmentResponse/addNidRecord
```

**Content-Type:** `multipart/form-data`

**Request Body:**

| Field | Type | Description |
|---|---|---|
| `nationalId` | Text | National ID number |
| `nameEn` | Text | Name in English |
| `nameBn` | Text | Name in Bengali |
| `fatherName` | Text | Father's name |
| `motherName` | Text | Mother's name |
| `dateOfBirth` | Text | Date of birth |
| `photo` | File | NID photograph |
| `presentHouse` | Text | Present house information |
| `presentRoad` | Text | Present road information |
| `presentPostOffice` | Text | Present post office |
| `presentDistrict` | Text | Present district |
| `permanentHouse` | Text | Permanent house information |
| `permanentRoad` | Text | Permanent road information |
| `permanentPostOffice` | Text | Permanent post office |
| `permanentDistrict` | Text | Permanent district |
| `bloodGroup` | Text | Blood group |
| `gender` | Text | Gender |
| `birthplace` | Text | Birthplace |
| `country` | Text | Disabled in the supplied collection |

**Postman Instructions:**

1. Select `POST`.
2. Enter the endpoint.
3. Select Body.
4. Select `form-data`.
5. Add the required fields.
6. Select the `photo` field as File.
7. Send the request.

### 10.2 Get NID Record

**Method:** `GET`

**Endpoint:**

```http
{{baseUrl}}/governmentResponse/getNidRecord/:nationalId
```

**Path Parameter:**

| Parameter | Description |
|---|---|
| `nationalId` | National ID number |

**Required Header:**

```http
x-government-api-key: YOUR_GOVERNMENT_API_KEY
```

**Example:**

```http
GET {{baseUrl}}/governmentResponse/getNidRecord/1234567890
```

The API key must be configured securely and should not be committed to the repository.

### 10.3 Update NID Record

**Method:** `PUT`

**Endpoint:**

```http
{{baseUrl}}/governmentResponse/updateNidRecord/:id
```

**Path Parameter:**

| Parameter | Description |
|---|---|
| `id` | NID record identifier |

**Content-Type:** `multipart/form-data`

**Request Body:**

Uses the same form-data fields as the Add NID Record endpoint:

- `nationalId`
- `nameEn`
- `nameBn`
- `fatherName`
- `motherName`
- `dateOfBirth`
- `photo`
- `presentHouse`
- `presentRoad`
- `presentPostOffice`
- `presentDistrict`
- `permanentHouse`
- `permanentRoad`
- `permanentPostOffice`
- `permanentDistrict`
- `bloodGroup`
- `gender`
- `birthplace`

The `country` field is disabled in the supplied collection.

---

## 11. Branch Management API

### 11.1 Get All Branches

**Method:** `GET`

**Endpoint:**

```http
{{baseUrl}}/branch
```

**Description:**

Retrieves the available branch records.

**Request Body:** None.

**Example:**

```http
GET {{baseUrl}}/branch
```

### 11.2 Create Branch

**Method:** `POST`

**Endpoint:**

```http
{{baseUrl}}/branch
```

**Content-Type:** `application/json`

**Request Body:**

```json
{
    "name": "Dhaka Main Branch",
    "contactNumber": "01700000000",
    "house": "36",
    "road": "Dilkusha",
    "postOffice": "Motijheel",
    "district": "Dhaka"
}
```

**Request Fields:**

| Field | Type | Description |
|---|---|---|
| `name` | String | Branch name |
| `contactNumber` | String | Branch contact number |
| `house` | String | House information |
| `road` | String | Road information |
| `postOffice` | String | Post office |
| `district` | String | District |

**Example:**

```http
POST {{baseUrl}}/branch
```

---

## 12. Admin Management API

### 12.1 Admin Login

**Method:** `POST`

**Endpoint:**

```http
{{baseUrl}}/admin/admin-login
```

**Content-Type:** `application/json`

**Request Body:**

```json
{
    "email": "admin@example.com",
    "password": "YOUR_ADMIN_PASSWORD"
}
```

**Request Fields:**

| Field | Type | Description |
|---|---|---|
| `email` | String | Administrator email |
| `password` | String | Administrator password |

**Example:**

```http
POST {{baseUrl}}/admin/admin-login
```

Use valid administrator credentials configured for your backend environment.

### 12.2 Approve Application

**Method:** `PATCH`

**Endpoint:**

```http
{{baseUrl}}/admin/approve-application/:applicationId
```

**Path Parameter:**

| Parameter | Description |
|---|---|
| `applicationId` | Application identifier |

**Content-Type:** `application/json`

The supplied Postman request contains the following body fields:

```json
{
    "email": "YOUR_ADMIN_EMAIL",
    "password": "YOUR_ADMIN_PASSWORD"
}
```

Replace these placeholders with authorized credentials only if the current backend implementation requires them.

**Example:**

```http
PATCH {{baseUrl}}/admin/approve-application/your-application-id
```

**Security:** Do not hardcode administrator credentials in Postman collections, Git repositories, or shared request examples. Prefer the authentication mechanism implemented by the backend.

---

## 13. API Testing Guidelines

Recommended testing sequence:

1. Configure the `baseUrl` collection variable.
2. Configure the government API key.
3. Add an NID record.
4. Retrieve the NID record using its national ID.
5. Update the NID record.
6. Retrieve all branches.
7. Create a branch.
8. Log in as an administrator.
9. Approve an application using a valid application ID.

### API Request Guidelines

- Use the correct HTTP method for each endpoint.
- Use `form-data` for NID image uploads.
- Use raw JSON for branch creation and admin requests.
- Include the government API key for NID retrieval.
- Supply valid path parameters.
- Use valid administrator credentials.
- Verify backend environment configuration before testing.

**Note:** The supplied Postman collection does not include saved response examples, response schemas, or explicit status-code documentation. Refer to the actual backend implementation for response formats, validation rules, and authentication requirements.

---

# ▶️ Running the Complete Application

## 14. Start Frontend and Backend

Use two separate terminals.

**Terminal 1 — Backend**

```bash
cd eKYC_Demo/backend

npm run dev
```

**Terminal 2 — Frontend**

```bash
cd eKYC_Demo/frontend

npm run dev
```

### Local Application URLs

| Component | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |
| Prisma Studio | Local URL provided by Prisma |
| Live Demo | https://ekycdemofrontend.vercel.app |

---

# 🧪 Testing and Quality Checks

## 15. Frontend

```bash
npm run format:check

npm run lint:check

npm run build
```

Automatic fixes:

```bash
npm run format:fix

npm run lint:fix
```

## Backend

```bash
npm run typecheck

npm run format:check

npm run lint:check

npm run build
```

Automatic fixes:

```bash
npm run format:fix

npm run lint:fix
```

The current package scripts do not define a dedicated automated test suite. Test the complete onboarding workflow manually.

---

# 🚀 Deployment

## 16. Production Deployment

### Frontend

```bash
npm install

npm run build

npm run start
```

### Backend

```bash
npm install

npm run build

npm run start
```

### Deployment Checklist

- Configure production database credentials.
- Apply Prisma migrations.
- Configure Cloudinary.
- Configure Python SDK paths.
- Set strong JWT secrets.
- Set the shared liveness secret.
- Configure production frontend origins.
- Configure secure cookies.
- Enable HTTPS.
- Verify document uploads.
- Verify facial verification.
- Protect customer information and uploaded documents.

---

# 🛠️ Troubleshooting

## 17. Common Issues

### Node.js or npm not recognized

```bash
node --version

npm --version
```

Reinstall Node.js and restart the terminal if necessary.

### Prisma Client generation fails

```bash
npm install

npm run db:generate
```

### Database connection fails

Check `LOCAL_DATABASE_URL`, Prisma Client generation, and migration status.

```bash
npm run db:generate

npm run db:migrate:dev
```

### Frontend cannot communicate with backend

Verify:

```env
BACKEND_URL=http://localhost:5000
```

And:

```env
APP_URL=http://localhost:3000
```

### Python virtual environment activation fails

PowerShell:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

.\.venv\Scripts\Activate.ps1
```

CMD:

```cmd
.venv\Scripts\activate.bat
```

### Face Recognition SDK not found

Verify:

```env
FACE_RECOGNITION_PYTHON=absolute_path_to_python.exe

FACE_RECOGNITION_SDK_PATH=absolute_path_to_sdk
```

### Liveness verification fails

Check browser camera permissions, liveness assets, session proof, and matching liveness secrets.

```bash
npm run setup:liveness
```

### Cloudinary upload fails

Verify Cloudinary credentials and restart the backend.

### Port already in use

CMD:

```cmd
netstat -ano | findstr :3000

netstat -ano | findstr :5000
```

PowerShell:

```powershell
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue

Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
```

---

# 🔐 Security Considerations

## 18. Security Practices

Because the application processes identity documents and biometric information:

- Never commit environment files containing credentials.
- Never expose JWT secrets to the browser.
- Keep Cloudinary API secrets on the backend.
- Use HTTP-only cookies for authentication.
- Validate uploaded files.
- Enforce file-size and file-type restrictions.
- Validate API requests.
- Protect application routes with appropriate authorization.
- Use HTTPS in production.
- Protect identity documents and biometric information.
- Avoid storing sensitive information in application logs.
- Rotate credentials if they are accidentally exposed.

**Disclaimer:** This repository is a demonstration project. A production banking deployment requires additional security assessments, regulatory review, privacy controls, operational monitoring, and institutional approval.

---

# 🤝 Contributing

Contributions, suggestions, and bug reports are welcome!

1. Fork the repository.
2. Clone your fork:

   ```bash
   git clone https://github.com/YOUR_USERNAME/eKYC_Demo.git

   cd eKYC_Demo
   ```

3. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

4. Make your changes.
5. Run frontend and backend quality checks.
6. Commit:

   ```bash
   git add .

   git commit -m "feat: describe your changes"
   ```

7. Push:

   ```bash
   git push origin feature/your-feature-name
   ```

8. Open a Pull Request against `main`.

---

# 📄 License

The repository currently does not provide an explicit `LICENSE` file.

Until a license is added, permission to use, modify, or redistribute the project should not be assumed.

---

# 🙏 Acknowledgments

Special thanks to the developers and maintainers of:

- [Next.js](https://nextjs.org/)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- [Prisma](https://www.prisma.io/)
- [SQLite](https://www.sqlite.org/)
- [Turso](https://turso.tech/)
- [Cloudinary](https://cloudinary.com/)
- [Tesseract.js](https://tesseract.projectnaptha.com/)
- [MediaPipe](https://ai.google.dev/edge/mediapipe/solutions/guide)
- [Faceplugin](https://github.com/Faceplugin-ltd/Open-Source-Face-Recognition-SDK)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Biome](https://biomejs.dev/)
- [Postman](https://www.postman.com/)

---

# 📞 Support & Contact

- **Live Demo:** [eKYC Demo](https://ekycdemofrontend.vercel.app)
- **GitHub Repository:** [eKYC_Demo](https://github.com/AlNahianFatin/eKYC_Demo)
- **GitHub Issues:** [Report an Issue](https://github.com/AlNahianFatin/eKYC_Demo/issues)
- **Developer:** [Al Nahian Fatin](https://github.com/AlNahianFatin)
- **Email:** [fatinnahnahian@gmail.com](mailto:fatinnahnahian@gmail.com)

---

<div align="center">

**⭐ Star this repository if you find it useful!**

**BASIC BANK LIMITED**

*Serving people for progress*

Made with ❤️ by [Al Nahian Fatin](https://github.com/AlNahianFatin)

</div>