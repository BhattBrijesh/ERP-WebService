# 🏢 ERP Web Service — Frontend

> Education & Institution Management System (ERP) Single Page Application built with React 19, TypeScript, Vite, Material UI, Redux Toolkit, and TanStack Query.

---

## 📑 Table of Contents

- [🎯 About the Project](#-about-the-project)
- [🛠 Tech Stack](#-tech-stack)
- [📁 Folder Structure](#-folder-structure)
- [✨ Key Features](#-key-features)
- [🏢 Modules](#-modules)
- [🔌 API Routes & Proxies](#-api-routes--proxies)
- [🚀 Getting Started](#-getting-started)
- [📜 Available Scripts](#-available-scripts)
- [🔐 Authentication & Route Protection](#-authentication--route-protection)
- [🗄 State Management](#-state-management)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)
- [📞 Contact / Support](#-contact--support)

---

## 🎯 About the Project

**ERP Web Service** (JPWeb / Jiffy Pay ERP) is a comprehensive **Education & Institution Management System** frontend application. It provides administrators, staff, and institution operators with a centralized dashboard to manage institutes, branches, academic sessions, student admissions, employees, fee structures, transactions, approvals, and system configurations.

It solves the problem of fragmented campus/institution workflows by delivering a role-based, high-performance SPA with secure JWT authentication, persistent state, cached server data, and responsive Material UI views.

---

## 🛠 Tech Stack

| Layer                 | Technology          | Version | Purpose                                       |
| --------------------- | ------------------- | ------- | --------------------------------------------- |
| **UI Library**        | React               | 19      | Component-based SPA framework                 |
| **Language**          | TypeScript          | 5.x     | Type-safe development                         |
| **Build Tool**        | Vite                | 6.x     | Fast dev server & production bundler          |
| **Component Library** | Material UI (MUI)   | v9      | Prebuilt accessible UI components & charts    |
| **Global State**      | Redux Toolkit       | 2.x     | Auth, user, and app-level state               |
| **State Persistence** | redux-persist       | 6.x     | Persisting auth/session state across reloads  |
| **Server State**      | TanStack Query      | v5      | API caching, background refetching, mutations |
| **HTTP Client**       | Axios               | 1.x     | API requests with interceptors                |
| **Routing**           | React Router DOM    | v7      | Client-side routing & route guards            |
| **Language / Lint**   | ESLint + TypeScript | Latest  | Code quality & type checking                  |

---

## 📁 Folder Structure

```text
ERP-WebService/
├── public/                     # Static assets (favicon, icons, manifests)
├── src/
│   ├── api/                    # API service modules & endpoint definitions
│   ├── Components/             # Reusable UI components (tables, dialogs, forms, charts)
│   ├── Constant/               # Static constants, enums, roles, route keys
│   ├── css-config/             # Global CSS / MUI style overrides
│   ├── axios/                  # Axios instance & request/response interceptors
│   ├── config/                 # App configuration & environment bindings
│   ├── hooks/                  # Custom React hooks
│   ├── layouts/                # Dashboard / Auth / Main layout wrappers
│   ├── lib/                    # Utility libraries & helpers
│   ├── pages/                  # Route-level page components for all ERP modules
│   ├── routes/                 # Route definitions, PublicRoute, ProtectedRoute, RoleRoute
│   ├── store/                  # Redux Toolkit store, slices, and redux-persist config
│   ├── theme/                  # Material UI theme customization
│   ├── types/                  # TypeScript interfaces & types
│   ├── utils/                  # Formatting, validation, and helper utilities
│   ├── App.tsx                 # Root application component
│   └── main.tsx                # Application entry point
├── .env                        # Local environment variables (gitignored)
├── .env.example                # Example environment template
├── index.html                  # Vite HTML entry
├── package.json                # Dependencies & npm scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite config & backend API proxies
└── README.md
```
