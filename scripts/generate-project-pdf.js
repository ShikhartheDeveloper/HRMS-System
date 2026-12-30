import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputPath = path.join(__dirname, '..', 'HRMS_Project_Documentation.pdf');

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 50, bottom: 50, left: 55, right: 55 },
  info: {
    Title: 'HRMS Project Documentation',
    Author: 'HRMS Team',
    Subject: 'Complete project overview, tech stack, architecture, and approach'
  }
});

doc.pipe(fs.createWriteStream(outputPath));

const PAGE_WIDTH = doc.page.width - doc.page.margins.left - doc.page.margins.right;
const COLORS = {
  primary: '#1e3a5f',
  accent: '#2563eb',
  muted: '#64748b',
  line: '#e2e8f0'
};

function ensureSpace(needed = 60) {
  if (doc.y + needed > doc.page.height - doc.page.margins.bottom) {
    doc.addPage();
  }
}

function drawTitle(text) {
  ensureSpace(50);
  doc.moveDown(0.5);
  doc.font('Helvetica-Bold').fontSize(20).fillColor(COLORS.primary).text(text);
  doc.moveDown(0.3);
  doc.strokeColor(COLORS.accent).lineWidth(2)
    .moveTo(doc.page.margins.left, doc.y)
    .lineTo(doc.page.margins.left + PAGE_WIDTH, doc.y)
    .stroke();
  doc.moveDown(0.6);
}

function drawSection(text) {
  ensureSpace(40);
  doc.font('Helvetica-Bold').fontSize(14).fillColor(COLORS.primary).text(text);
  doc.moveDown(0.35);
}

function drawSubsection(text) {
  ensureSpace(30);
  doc.font('Helvetica-Bold').fontSize(11).fillColor(COLORS.accent).text(text);
  doc.moveDown(0.2);
}

function drawParagraph(text) {
  ensureSpace(24);
  doc.font('Helvetica').fontSize(10).fillColor('#1e293b').text(text, {
    width: PAGE_WIDTH,
    align: 'justify',
    lineGap: 3
  });
  doc.moveDown(0.35);
}

function drawBullet(text, indent = 0) {
  ensureSpace(18);
  const x = doc.page.margins.left + indent;
  doc.font('Helvetica').fontSize(10).fillColor('#1e293b')
    .text(`• ${text}`, x, doc.y, { width: PAGE_WIDTH - indent, lineGap: 2 });
  doc.moveDown(0.15);
}

function drawTable(headers, rows) {
  const colCount = headers.length;
  const colWidth = PAGE_WIDTH / colCount;
  const startX = doc.page.margins.left;
  const rowHeight = 22;
  const headerHeight = 26;

  ensureSpace(headerHeight + rows.length * rowHeight + 10);

  let y = doc.y;

  doc.rect(startX, y, PAGE_WIDTH, headerHeight).fill(COLORS.primary);
  headers.forEach((header, i) => {
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#ffffff')
      .text(header, startX + i * colWidth + 6, y + 8, { width: colWidth - 10 });
  });
  y += headerHeight;

  rows.forEach((row, rowIndex) => {
    if (y + rowHeight > doc.page.height - doc.page.margins.bottom) {
      doc.addPage();
      y = doc.page.margins.top;
    }
    const bg = rowIndex % 2 === 0 ? '#f8fafc' : '#ffffff';
    doc.rect(startX, y, PAGE_WIDTH, rowHeight).fill(bg);
    row.forEach((cell, i) => {
      doc.font('Helvetica').fontSize(8.5).fillColor('#1e293b')
        .text(String(cell), startX + i * colWidth + 6, y + 6, { width: colWidth - 10 });
    });
    y += rowHeight;
  });

  doc.y = y + 8;
}

// Cover page
doc.font('Helvetica-Bold').fontSize(28).fillColor(COLORS.primary)
  .text('HRMS Portal', { align: 'center' });
doc.moveDown(0.4);
doc.font('Helvetica').fontSize(14).fillColor(COLORS.muted)
  .text('Complete Project Documentation', { align: 'center' });
doc.moveDown(1.2);
doc.font('Helvetica').fontSize(11).fillColor('#334155')
  .text('Human Resource Management System — Multi-Tenant SaaS Platform', { align: 'center' });
doc.moveDown(2);
doc.font('Helvetica').fontSize(10).fillColor(COLORS.muted)
  .text(`Generated: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`, { align: 'center' });

doc.addPage();

// Table of Contents
drawTitle('Table of Contents');
const toc = [
  '1. Project Overview — What It Does',
  '2. Technology Stack — What We Use For What',
  '3. Architecture & Development Approach',
  '4. Project Directory Structure',
  '5. Core Modules & Features',
  '6. Premium Modules',
  '7. AI Advisory Module',
  '8. Database Models (MongoDB)',
  '9. API Endpoints Summary',
  '10. Frontend Pages & Routing',
  '11. Authentication, Security & RBAC',
  '12. Third-Party Services & Integrations',
  '13. Environment Variables',
  '14. Local Setup & Development Workflow',
  '15. Deployment (Render)',
  '16. What Is NOT Used',
  '17. Future Considerations'
];
toc.forEach((item) => drawBullet(item));
doc.addPage();

// 1. Overview
drawTitle('1. Project Overview — What It Does');
drawParagraph(
  'HRMS Portal is a production-ready, multi-tenant Human Resource Management System (SaaS). ' +
  'Multiple organizations (tenants) can register, each with a unique subdomain workspace. ' +
  'The platform manages the full employee lifecycle: registration, attendance, leave, documents, ' +
  'payroll analytics, recruitment, onboarding, training, expenses, assets, support tickets, and AI-powered HR insights.'
);
drawParagraph(
  'The application is built as a monorepo: a React single-page application (SPA) frontend served by ' +
  'an Express.js REST API backend. In production, the Express server serves both the API and the built React static files from a single deployment.'
);

drawSection('Key Business Capabilities');
[
  'Multi-tenant workspace isolation — each company has its own subdomain and data boundary',
  'Self-serve company registration with OTP email verification',
  'Role-based access for HR Admin, Manager, Employee, and Leadership',
  'Attendance punch-in/out with regularization approval workflow',
  'Leave application, balance tracking, and manager approvals',
  'Employee directory, org chart, and bulk CSV import',
  'Document vault with AWS S3 presigned URLs',
  'HR email broadcasts to employees',
  'Reports: headcount, attendance, leave usage, attrition, salary flow',
  'Premium HR modules: payroll, performance, recruitment, onboarding, expenses, training, assets, tickets',
  'AI Advisory: smart search, employee summaries, workforce planning, attrition prediction, resume screening'
].forEach((item) => drawBullet(item));

doc.addPage();

// 2. Tech Stack
drawTitle('2. Technology Stack — What We Use For What');

drawTable(
  ['Technology', 'Purpose in HRMS'],
  [
    ['React 19', 'Frontend UI framework — component-based SPA'],
    ['Vite 8', 'Frontend build tool — fast dev server and production bundling'],
    ['Tailwind CSS 3', 'Utility-first CSS styling — dark glassmorphism UI theme'],
    ['Zustand 5', 'Global client state — authentication and user session state'],
    ['React Router 7', 'Client-side routing — protected and role-based routes'],
    ['Axios', 'HTTP client — API calls to Express backend'],
    ['Recharts', 'Data visualization — dashboard charts and reports'],
    ['Lucide React', 'Icon library — UI icons across the application'],
    ['Node.js + Express 4', 'Backend REST API server'],
    ['MongoDB + Mongoose 8', 'Primary database — all persistent data storage'],
    ['JWT (jsonwebtoken)', 'Authentication — access and refresh tokens'],
    ['bcryptjs', 'Password hashing — secure credential storage'],
    ['Joi', 'Environment variable validation on server startup'],
    ['Helmet', 'HTTP security headers'],
    ['express-rate-limit', 'API rate limiting — in-memory store per instance'],
    ['CORS + cookie-parser', 'Cross-origin requests and HTTP cookie handling'],
    ['Nodemailer', 'SMTP email delivery — OTP, password reset, HR broadcasts'],
    ['Resend / Brevo APIs', 'Alternative email providers for production'],
    ['AWS SDK (S3)', 'File storage — profile images, documents, onboarding files'],
    ['Multer', 'Multipart file upload handling on the server'],
    ['OpenAI SDK + NVIDIA API', 'AI Advisory — Nemotron model for HR insights'],
    ['node-cron', 'Scheduled background tasks on the server'],
    ['pdfkit', 'PDF report generation for exports'],
    ['Render (render.yaml)', 'Cloud deployment — build and host the monorepo']
  ]
);

doc.addPage();

// 3. Architecture
drawTitle('3. Architecture & Development Approach');

drawSection('Architectural Pattern');
drawParagraph(
  'The project follows a modular monorepo architecture with clear separation between frontend (client/) and backend (server/). ' +
  'The backend uses a domain-driven module structure — each business area (auth, employees, attendance, leave, etc.) has its own routes, controller, service, model, and validation files.'
);

drawSubsection('Multi-Tenancy Approach');
[
  'Each organization is a Tenant document with a unique subdomain',
  'All data queries are scoped by tenantId via tenantScope middleware',
  'Users belong to exactly one tenant; JWT tokens carry tenantId',
  'Tenant lookup resolves workspace settings before login via subdomain'
].forEach((item) => drawBullet(item));

drawSubsection('Request Flow');
[
  '1. Client sends request with Bearer JWT token and tenant context',
  '2. apiRateLimiter checks request frequency per IP',
  '3. authenticate middleware verifies JWT and loads user + employee',
  '4. tenantScope middleware attaches tenantId to the request',
  '5. authorize middleware checks role permissions (HR_ADMIN, MANAGER, etc.)',
  '6. Controller validates input (Joi), calls service layer',
  '7. Service interacts with Mongoose models and returns data',
  '8. Global errorHandler formats errors consistently'
].forEach((item) => drawBullet(item));

drawSubsection('Frontend Approach');
[
  'React SPA with route-based code splitting by page',
  'PrivateRoute guards authenticated pages; RoleRoute restricts by role',
  'Zustand store holds auth tokens and user profile',
  'Axios service layer centralizes API base URL and interceptors',
  'AppLayout provides Sidebar + Topbar shell for all protected pages'
].forEach((item) => drawBullet(item));

drawSubsection('Data Layer Approach');
[
  'MongoDB as single source of truth — no Redis or secondary cache',
  'Mongoose schemas with tenantId on all tenant-scoped collections',
  'MongoDB transactions (sessions) for multi-document operations (e.g. create employee + user)',
  'In-memory Map for temporary OTP registration data (not persisted)',
  'mongodb-memory-server for local dev when MONGODB_URI=memory'
].forEach((item) => drawBullet(item));

doc.addPage();

// 4. Structure
drawTitle('4. Project Directory Structure');
const structure = `HRMS/
├── client/                    React frontend SPA
│   ├── src/
│   │   ├── components/layout/ Sidebar, Topbar, AppLayout, AuthLayout
│   │   ├── pages/             Feature pages (auth, dashboard, employees, etc.)
│   │   ├── routes/            AppRouter, PrivateRoute, RoleRoute
│   │   ├── services/          Axios API client
│   │   └── store/             Zustand auth store
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                    Express backend API
│   ├── src/
│   │   ├── config/            db.js, env.js, s3Client.js, seed.js
│   │   ├── middleware/        auth, authorize, tenantScope, rateLimiter
│   │   ├── models/            User, Tenant, Document, Notification, AuditLog
│   │   ├── modules/           Domain modules (auth, employees, attendance...)
│   │   └── utils/             sendEmail, auditLogger, paginate, uploads
│   └── server.js              Entry point
├── scripts/                   Utility scripts (this PDF generator)
├── package.json               Monorepo root scripts
├── render.yaml                Render deployment blueprint
└── README.md                  Project documentation`;
doc.font('Courier').fontSize(8.5).fillColor('#334155').text(structure, { width: PAGE_WIDTH, lineGap: 2 });
doc.moveDown(0.5);

doc.addPage();

// 5. Core Modules
drawTitle('5. Core Modules & Features');

drawTable(
  ['Module', 'What It Does', 'Key Roles'],
  [
    ['Auth', 'Login, logout, JWT refresh, OTP registration, forgot/reset password, SSO stubs', 'Public + All'],
    ['Employees', 'CRUD, bulk CSV import, org chart, send email to employee', 'HR_ADMIN, LEADERSHIP'],
    ['Attendance', 'Punch in/out, my/team records, regularization requests & approvals', 'All + Managers'],
    ['Leave', 'Apply leave, balance, history, team calendar, pending approvals', 'All + Managers'],
    ['Uploads', 'Profile images and document vault (S3)', 'All (scoped)'],
    ['Reports', 'Headcount, attendance, leave, attrition, salary flow, PDF export', 'HR_ADMIN, LEADERSHIP'],
    ['Notifications', 'In-app notifications — read, mark all read, delete', 'All authenticated']
  ]
);

doc.addPage();

// 6. Premium
drawTitle('6. Premium Modules');

drawTable(
  ['Module', 'What It Does', 'Who Can Access'],
  [
    ['Payroll', 'View payroll runs, execute payroll, mark as paid', 'HR_ADMIN, LEADERSHIP'],
    ['Performance', 'Goals, reviews, performance tracking', 'HR_ADMIN, MANAGER, LEADERSHIP'],
    ['Recruitment', 'Job postings, candidate pipeline, public job board', 'HR_ADMIN + Public jobs page'],
    ['Onboarding', 'New hire checklists, document uploads, task tracking', 'HR_ADMIN, LEADERSHIP'],
    ['Expenses', 'Submit expense claims, manager/HR approval', 'All + Managers'],
    ['Training', 'Courses, enrollment, progress tracking', 'All'],
    ['Assets', 'Company asset inventory and allocation to employees', 'HR_ADMIN, LEADERSHIP'],
    ['Tickets', 'HR/IT support ticket creation and resolution', 'All + Managers']
  ]
);

doc.addPage();

// 7. AI
drawTitle('7. AI Advisory Module');
drawParagraph(
  'The AI module uses the OpenAI-compatible SDK pointed at NVIDIA Nemotron API. It reads live HR data from MongoDB ' +
  '(employees, attendance, leave, performance) and generates natural-language insights. All AI responses are advisory — ' +
  'human approval is required before any action is taken.'
);
drawSubsection('AI Capabilities');
[
  'Smart Search — natural language queries against the employee directory',
  'Employee Summary — 30-day attendance, leave, and performance overview per employee',
  'Workforce Planning — headcount and department analysis recommendations',
  'Attrition Prediction — risk scoring based on attendance and leave patterns',
  'Attendance Anomalies — detect unusual attendance patterns',
  'Resume Screening — AI evaluation of candidate resumes against job requirements',
  'Action Approval — HR admin approves or rejects AI-suggested actions'
].forEach((item) => drawBullet(item));
drawSubsection('Required Environment Variables');
drawBullet('NVIDIA_API_KEY — API key for NVIDIA integrate API');
drawBullet('NVIDIA_BASE_URL — defaults to https://integrate.api.nvidia.com/v1');
drawBullet('NVIDIA_MODEL — defaults to nvidia/nemotron-3-ultra-550b-a55b');

doc.addPage();

// 8. Database
drawTitle('8. Database Models (MongoDB)');

drawTable(
  ['Model', 'Collection Purpose'],
  [
    ['Tenant', 'Company workspace — subdomain, settings, shift rules, grace periods'],
    ['User', 'Login credentials, role, OTP fields, failed login tracking'],
    ['Employee', 'Full profile — name, department, salary, manager, employeeId'],
    ['Attendance', 'Daily punch records — in/out times, status, overtime, location'],
    ['Leave', 'Leave applications — dates, type, reason, approval status'],
    ['Document', 'S3 file metadata — keys, mime types, owner employee'],
    ['Notification', 'In-app notification messages per user'],
    ['AuditLog', 'Immutable audit trail of system changes'],
    ['Payroll', 'Payroll run records and payment status'],
    ['Performance', 'Goals and performance review data'],
    ['Recruitment', 'Job postings and candidate pipeline stages'],
    ['Onboarding', 'New hire onboarding tasks and documents'],
    ['Expense', 'Expense claims and approval workflow'],
    ['Training', 'Courses and employee enrollment progress'],
    ['Asset', 'Company assets and allocation history'],
    ['Ticket', 'Support tickets and resolution status'],
    ['AI Advisory', 'AI query history and suggested actions']
  ]
);

doc.addPage();

// 9. API
drawTitle('9. API Endpoints Summary');

drawSubsection('/api/auth');
[
  'GET /tenant-lookup — resolve tenant by subdomain',
  'POST /register-send-otp, /register-verify-otp — new company registration',
  'POST /login, /refresh, /logout — session management',
  'POST /forgot-password, /reset-password — password recovery via OTP',
  'GET /sso/google, /sso/microsoft — SSO redirect stubs',
  'POST /sso/send-otp, /sso/verify-otp — SSO OTP flow'
].forEach((item) => drawBullet(item));

drawSubsection('/api/employees');
['GET /, GET /:id, POST /, PUT /:id, DELETE /:id', 'GET /org-chart, POST /bulk-import', 'POST /:id/send-email'].forEach((item) => drawBullet(item));

drawSubsection('/api/attendance');
['POST /punch-in, /punch-out', 'GET /my-records, /team-records', 'POST /regularization', 'PUT /regularization/:id/approve'].forEach((item) => drawBullet(item));

drawSubsection('/api/leave');
['POST /apply', 'GET /balance, /history, /team-calendar, /pending-approvals', 'PUT /:id/approve, /:id/cancel'].forEach((item) => drawBullet(item));

drawSubsection('/api/reports');
['GET /headcount, /attendance-summary, /leave-usage, /attrition, /salary-flow', 'POST /export, GET /export-status/:jobId'].forEach((item) => drawBullet(item));

drawSubsection('/api/uploads');
['POST/GET /profile-image/:employeeId', 'POST/GET/DELETE /documents/:employeeId and /documents/url/:documentId'].forEach((item) => drawBullet(item));

drawSubsection('/api/premium');
['Payroll, Performance, Recruitment, Onboarding, Expenses, Training, Assets, Tickets — full CRUD and workflow endpoints', 'GET /public/recruitment/jobs — public job board (no auth)'].forEach((item) => drawBullet(item));

drawSubsection('/api/ai');
['GET /history, /search, /summary/:employeeId, /workforce, /attrition, /attendance-anomalies', 'POST /screen-resume, /:id/action'].forEach((item) => drawBullet(item));

drawSubsection('/api/notifications');
['GET /, PUT /read-all, PUT /:id/read, DELETE /:id'].forEach((item) => drawBullet(item));

doc.addPage();

// 10. Frontend
drawTitle('10. Frontend Pages & Routing');

drawTable(
  ['Route', 'Page', 'Access'],
  [
    ['/login', 'Login & Registration', 'Public'],
    ['/jobs/:subdomain', 'Public Job Board', 'Public'],
    ['/dashboard', 'Main Dashboard', 'All authenticated'],
    ['/profile', 'User Profile', 'All authenticated'],
    ['/documents', 'Document Vault', 'All authenticated'],
    ['/employees', 'Employee Directory', 'HR_ADMIN, LEADERSHIP'],
    ['/org-chart', 'Organization Chart', 'HR_ADMIN, LEADERSHIP'],
    ['/attendance', 'Attendance Records', 'All authenticated'],
    ['/leave', 'Leave Manager', 'All authenticated'],
    ['/approvals', 'Approvals Queue', 'MANAGER, HR_ADMIN, LEADERSHIP'],
    ['/reports', 'Analytics & Reports', 'HR_ADMIN, LEADERSHIP'],
    ['/settings', 'Tenant Settings', 'HR_ADMIN only'],
    ['/payroll', 'Payroll Module', 'All authenticated'],
    ['/performance', 'Performance Reviews', 'All authenticated'],
    ['/recruitment', 'Recruitment Pipeline', 'All authenticated'],
    ['/onboarding', 'Employee Onboarding', 'All authenticated'],
    ['/expenses', 'Expense Claims', 'All authenticated'],
    ['/training', 'Training & Courses', 'All authenticated'],
    ['/assets', 'Asset Management', 'All authenticated'],
    ['/tickets', 'Support Tickets', 'All authenticated'],
    ['/ai-advisory', 'AI HR Insights', 'HR_ADMIN, LEADERSHIP']
  ]
);

doc.addPage();

// 11. Security
drawTitle('11. Authentication, Security & RBAC');

drawSubsection('Authentication Flow');
[
  'User logs in with email + password scoped to tenant subdomain',
  'Server returns JWT access token (15m default) and refresh token (7d default) in HTTP-only cookies',
  'Frontend stores auth state in Zustand; Axios sends Bearer token on API calls',
  'Refresh endpoint rotates tokens without re-login',
  'Registration and password reset use 6-digit OTP sent via email (stored in-memory Map or User document)'
].forEach((item) => drawBullet(item));

drawSubsection('Role-Based Access Control');
drawTable(
  ['Role', 'Permissions'],
  [
    ['HR_ADMIN', 'Full control — employees, settings, imports, approvals, documents, all modules'],
    ['MANAGER', 'Team management — leave/attendance approvals, direct reports, communications'],
    ['EMPLOYEE', 'Self-service — profile, attendance, leave, documents, tickets, expenses'],
    ['LEADERSHIP', 'Read-only analytics — reports, org data, payroll views; no write operations']
  ]
);

drawSubsection('Security Measures');
[
  'Helmet — CSP and security HTTP headers',
  'express-rate-limit — 10 auth attempts / 15 min; 1000 API requests / 15 min (prod)',
  'bcryptjs password hashing',
  'Joi env validation — server refuses to start with invalid config',
  'Tenant isolation — all queries filtered by tenantId',
  'AWS S3 presigned URLs — time-limited document access',
  'Audit logging — sensitive actions recorded in AuditLog collection'
].forEach((item) => drawBullet(item));

doc.addPage();

// 12. Third party
drawTitle('12. Third-Party Services & Integrations');

drawTable(
  ['Service', 'Used For', 'Configuration'],
  [
    ['MongoDB Atlas / Local MongoDB', 'Primary database', 'MONGODB_URI in server/.env'],
    ['AWS S3', 'Profile images, HR documents, onboarding files', 'AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, AWS_S3_BUCKET'],
    ['Gmail SMTP / Nodemailer', 'OTP emails, password reset, HR broadcasts', 'SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS'],
    ['Resend API', 'Production email alternative', 'RESEND_API_KEY, RESEND_FROM_EMAIL'],
    ['Brevo API', 'Production email alternative', 'BREVO_API_KEY, BREVO_FROM_EMAIL, BREVO_FROM_NAME'],
    ['NVIDIA Nemotron API', 'AI Advisory insights', 'NVIDIA_API_KEY, NVIDIA_BASE_URL, NVIDIA_MODEL'],
    ['Render', 'Cloud hosting and deployment', 'render.yaml + dashboard env vars']
  ]
);

doc.addPage();

// 13. Env
drawTitle('13. Environment Variables');

drawTable(
  ['Variable', 'Purpose', 'Default / Notes'],
  [
    ['NODE_ENV', 'Runtime mode', 'development | production | test'],
    ['PORT', 'Server port', '5000 (local), 10000 (Render)'],
    ['MONGODB_URI', 'MongoDB connection', 'memory = in-memory dev DB'],
    ['JWT_SECRET', 'Access token signing', 'Required'],
    ['JWT_REFRESH_SECRET', 'Refresh token signing', 'Required'],
    ['JWT_ACCESS_EXPIRY', 'Access token TTL', '15m'],
    ['JWT_REFRESH_EXPIRY', 'Refresh token TTL', '7d'],
    ['SMTP_* / EMAIL_*', 'Email delivery', 'Gmail or Mailtrap'],
    ['AWS_*', 'S3 file storage', 'Required for uploads'],
    ['CLIENT_URL', 'Frontend URL for CORS/links', 'Render production URL'],
    ['SERVER_BASE_URL', 'Backend base URL', 'Render production URL'],
    ['NVIDIA_API_KEY', 'AI module', 'Required for AI features']
  ]
);

doc.addPage();

// 14. Setup
drawTitle('14. Local Setup & Development Workflow');

drawSubsection('Prerequisites');
drawBullet('Node.js v18 or higher');
drawBullet('MongoDB (optional — set MONGODB_URI=memory for in-memory DB)');

drawSubsection('Setup Steps');
[
  '1. Clone repository and run: npm run install-all',
  '2. Create server/.env with required variables (see Section 13)',
  '3. Build frontend: npm run build',
  '4. Start server: npm start → http://localhost:5000',
  '5. Optional dev mode: npm run dev --prefix client → http://localhost:5173 (API on :5000)'
].forEach((item) => drawBullet(item));

drawSubsection('Monorepo Scripts (root package.json)');
drawBullet('npm run install-all — install server + client dependencies');
drawBullet('npm run build — install-all + build React client to client/dist');
drawBullet('npm start — start Express server (serves API + static client in production)');

doc.addPage();

// 15. Deployment
drawTitle('15. Deployment (Render)');

drawParagraph(
  'The project includes a render.yaml blueprint for one-click deployment on Render. ' +
  'Render runs npm run build (installs dependencies and builds the React client) then npm start (launches the Express server). ' +
  'In production (NODE_ENV=production), Express serves the built React app from client/dist for all non-API routes.'
);

drawSubsection('Render Configuration');
[
  'Build Command: npm run build',
  'Start Command: npm start',
  'JWT_SECRET and JWT_REFRESH_SECRET auto-generated by Render',
  'MONGODB_URI, AWS keys, and email credentials set manually in Render dashboard',
  'Production URL: https://hrms-system-qkyv.onrender.com'
].forEach((item) => drawBullet(item));

doc.addPage();

// 16. Not used
drawTitle('16. What Is NOT Used');

drawParagraph('The following technologies are commonly found in similar projects but are NOT part of this HRMS codebase:');

drawTable(
  ['Technology', 'Status', 'What We Use Instead'],
  [
    ['Redis', 'Not used', 'In-memory Map for OTP cache; MongoDB for all persistent data'],
    ['PostgreSQL / MySQL', 'Not used', 'MongoDB with Mongoose ODM'],
    ['GraphQL', 'Not used', 'REST API with Express routes'],
    ['WebSockets / Socket.io', 'Not used', 'Polling-based notifications API'],
    ['Docker', 'Not configured', 'Direct Node.js deployment on Render'],
    ['Kubernetes', 'Not used', 'Single Render web service'],
    ['Bull / RabbitMQ', 'Not used', 'node-cron for scheduled tasks'],
    ['Passport.js sessions', 'Not used', 'JWT tokens in cookies + Bearer header']
  ]
);

doc.addPage();

// 17. Future
drawTitle('17. Future Considerations');

[
  'Add Redis for shared OTP cache and rate limiting when scaling to multiple server instances',
  'Implement real WebSocket notifications for live updates',
  'Complete Google/Microsoft SSO integration (stubs exist in auth routes)',
  'Add automated test suite (unit + integration tests)',
  'Docker Compose for local dev with MongoDB and optional Redis',
  'CI/CD pipeline (GitHub Actions) for automated testing and deployment',
  'Mobile-responsive PWA or native mobile app for attendance punch-in',
  'Multi-region S3 and CDN for faster document delivery'
].forEach((item) => drawBullet(item));

doc.moveDown(2);
doc.font('Helvetica-Oblique').fontSize(9).fillColor(COLORS.muted)
  .text('— End of HRMS Project Documentation —', { align: 'center' });

doc.end();

console.log(`PDF generated: ${outputPath}`);
