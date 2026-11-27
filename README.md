# InternMatch – AI-Driven Virtual Internship Platform

InternMatch is a full-stack virtual internship platform designed to help students identify their skill levels and discover suitable internship opportunities.

The platform uses a Skill Intelligence Assessment to evaluate candidates, classify their skill levels, and recommend internships based on their assessment results.

## 🚀 Key Features

- **User Authentication:** Secure user registration and login.
- **Skill Intelligence Assessment:** Students complete an assessment to evaluate their technical skills.
- **Skill-Level Classification:** Candidates are classified into Beginner, Intermediate, or Advanced levels based on their assessment scores.
- **AI-Driven Internship Recommendations:** Recommends suitable internship opportunities based on candidate skill levels.
- **Internship Applications:** Students can apply for internships after completing the assessment.
- **Email Notifications:** Application confirmation emails can be sent when email configuration is enabled.
- **Internship Management:** Supports internship-related management functionality.

## 🛠️ Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Development Tools**
- Visual Studio Code
- Git and GitHub
- Postman
- MongoDB Compass

## 🔄 Platform Workflow

1. User registers or logs in.
2. User completes the Skill Intelligence Assessment.
3. The system calculates the assessment score.
4. The candidate is classified as Beginner, Intermediate, or Advanced.
5. Suitable internships are recommended.
6. The student can apply for available internships.
7. An application confirmation email is sent if email settings are configured.

## 📁 Project Structure

```text
InternMatch/
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   └── public/
│
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Shivani-Kunarajula/Virtual-internship-platform.git
cd InternMatch
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure the required values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/skillquest
JWT_SECRET=your_secure_secret
TOKEN_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

Add your email configuration only if you want to enable email notifications.

**Important:** Never upload your actual `.env` file or passwords to GitHub.

### 4. Start MongoDB

Make sure your local MongoDB service is running.

### 5. Start the Backend

```bash
node server.js
```

The backend runs on:

`http://localhost:5000`

## 🎯 Project Objective

The main objective of InternMatch is to bridge the gap between students' technical skills and internship opportunities by providing skill-based assessment and personalized internship recommendations.

## 🔮 Future Enhancements

- More advanced AI-based candidate matching.
- Personalized learning recommendations.
- Resume analysis and skill extraction.
- Internship application tracking.
- Enhanced recruiter and administrator dashboards.

## 👩‍💻 Developed By

**Shivani Kunarajula**

B.Tech Graduate | Aspiring Software Developer

---

*InternMatch – Assess Your Skills. Discover Opportunities. Build Your Career.*
