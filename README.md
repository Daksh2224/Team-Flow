# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

# 🚀 Team Flow – Team & Project Management System

Team Flow is a full-stack web application designed to simplify team collaboration and project management. It allows administrators and managers to create projects, assign tasks, set deadlines, track progress, and manage team activities through a centralized dashboard.

## 📌 Features

- **Authentication:** Secure login system using JWT authentication.
- **Role-Based Access:** Separate access for Admin, Manager, and Team Members.
- **Project Management:** Create, update, and manage projects.
- **Task Assignment:** Assign projects and tasks to team members.
- **Deadline Management:** Set project duration, deadlines, and priorities.
- **Progress Tracking:** Monitor project progress and completion status.
- **Priority Management:** Categorize projects as High, Medium, or Low priority.
- **Dashboard:** View project information and team activities.
- **Responsive Design:** Accessible across desktop, tablet, and mobile devices.

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Bootstrap / Tailwind CSS (if used)

### Backend
- Node.js
- Express.js
- REST API
- JWT Authentication

### Database
- MongoDB / SQLite (mention the database actually used)

## 📂 Project Structure

```text
Team-Flow/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
├── .gitignore
└── README.md
```

*Note: Adjust the folder structure according to your actual project.*

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Daksh2224/Team-Flow.git
```

### 2. Navigate to the Project

```bash
cd Team-Flow
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
```

### 4. Install Backend Dependencies

```bash
cd ../server
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the server folder.

Add the required environment variables:

```env
PORT=5000
DATABASE_URL=your_database_connection
JWT_SECRET=your_secret_key
```

Use the actual variable names required by your backend.

### 6. Run the Backend

```bash
cd server
npm run dev
```

### 7. Run the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

## 🔐 Security

- JWT-based authentication.
- Protected API routes.
- Role-based authorization.
- Environment variables for sensitive credentials.

## 🎯 Project Objective

The main objective of Team Flow is to improve team productivity, simplify project allocation, and provide a transparent way to monitor project progress and deadlines.

## 👨‍💻 Developer

**Daksh Rathi**

- GitHub: https://github.com/Daksh2224

## 📄 License

This project is developed for learning and portfolio purposes.
