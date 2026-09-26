# 🏙️ CivicFix AI

> **AI-powered civic issue reporting platform that turns citizen complaints into structured, actionable reports.**

CivicFix AI is a modern **GovTech web application** designed to make reporting civic problems faster, smarter, and more transparent.

Users can report issues such as **potholes, garbage, broken streetlights, drainage problems, road damage, and other public infrastructure issues** with location, description, and images. The platform organizes these reports into a centralized dashboard for easier tracking and management.

---

## ✨ Why CivicFix AI?

Traditional civic complaint systems can be:

* 📝 Time-consuming
* 🧩 Difficult to categorize
* 📍 Poorly organized
* 🔍 Hard to track
* 📸 Limited in visual reporting

**CivicFix AI** brings everything into one streamlined workflow:

```text
Citizen
   ↓
Report Civic Issue
   ↓
AI-assisted Description
   ↓
Location + Image
   ↓
Structured Issue Report
   ↓
Civic Dashboard
   ↓
Track → Manage → Resolve
```

---

## 🚀 Features

### 📝 Smart Issue Reporting

Create detailed civic issue reports with:

* Issue title
* Location
* Description
* AI-assisted description
* Issue image
* Issue category
* Status tracking

### 🤖 AI-Assisted Reporting

CivicFix AI helps users transform rough information into clearer, structured civic reports.

Instead of:

> "road is broken near college"

The system can help turn it into a more useful report containing clearer context and actionable information.

### 📍 Location-Based Reporting

Issues can be associated with geographical locations using **Google Maps** integration.

### 📸 Visual Evidence

Users can attach images to provide visual evidence of reported problems.

### 📊 Civic Dashboard

A centralized dashboard allows users to:

* View submitted issues
* Filter reports
* Track issue status
* Monitor issue statistics
* Manage their submissions
* Delete their own reports

### 🔐 Authentication

Secure authentication with:

* Email & Password
* Google Sign-In
* Phone OTP verification

### ☁️ Firebase Backend

CivicFix AI uses Firebase for:

* Authentication
* Firestore database
* Application data management

---

## 🛠️ Tech Stack

### Frontend

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge\&logo=react\&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge\&logo=javascript\&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge\&logo=vite\&logoColor=white)

### Backend & Services

![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?style=for-the-badge\&logo=firebase\&logoColor=black)
![Firestore](https://img.shields.io/badge/Cloud_Firestore-FFCA28?style=for-the-badge\&logo=firebase\&logoColor=black)

### Integrations

![Google Maps](https://img.shields.io/badge/Google_Maps-4285F4?style=for-the-badge\&logo=googlemaps\&logoColor=white)

### AI

![AI](https://img.shields.io/badge/AI--Assisted_Reporting-8A2BE2?style=for-the-badge)

---

## 🏗️ Architecture

```text
                    ┌─────────────────────┐
                    │       Citizen       │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    React Frontend   │
                    │      + Vite         │
                    └──────────┬──────────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
                ▼              ▼              ▼
          ┌──────────┐   ┌───────────┐   ┌──────────┐
          │ Firebase │   │ Google    │   │ AI Layer │
          │   Auth   │   │   Maps    │   │          │
          └────┬─────┘   └───────────┘   └────┬─────┘
               │                               │
               └──────────────┬────────────────┘
                              ▼
                    ┌─────────────────────┐
                    │     Firestore       │
                    │     Issue Data      │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Civic Dashboard   │
                    └─────────────────────┘
```

---

## 📊 Issue Lifecycle

```text
📝 Reported
     ↓
🔎 Under Review
     ↓
🔧 In Progress
     ↓
✅ Resolved
```

This gives civic reports a clear lifecycle instead of leaving users without visibility after submitting a complaint.

---

## 🎯 Use Cases

| Category           | Examples                       |
| ------------------ | ------------------------------ |
| 🛣️ Roads          | Potholes, damaged roads        |
| 💡 Electricity     | Broken streetlights            |
| 🗑️ Waste          | Garbage accumulation           |
| 💧 Drainage        | Blocked drains, waterlogging   |
| 🏗️ Infrastructure | Damaged public facilities      |
| 🌳 Environment     | Public-area cleanliness issues |

---

## 🌍 Vision

CivicFix AI is built around a simple idea:

> **Make reporting a civic problem as easy as taking a photo.**

The long-term vision is to create a smarter civic ecosystem where citizen reports can be:

**Captured → Structured → Prioritized → Tracked → Resolved**

with technology reducing the friction between citizens and civic authorities.

---

## 🔮 Future Roadmap

* [ ] AI-based image classification
* [ ] Automatic issue categorization
* [ ] Duplicate issue detection
* [ ] AI-based severity estimation
* [ ] Authority/admin dashboard
* [ ] Real-time issue status updates
* [ ] Push notifications
* [ ] Heatmap of reported civic problems
* [ ] Community verification/upvotes
* [ ] Analytics and civic trend visualization
* [ ] Automated authority routing
* [ ] Multilingual reporting

---

## 🧠 What I Learned

Building CivicFix AI involved working with:

* React application architecture
* Firebase Authentication
* Firestore database design
* Google Maps integration
* AI-assisted workflows
* Image-based issue reporting
* Dashboard design
* Responsive UI development
* State management
* Production web deployment

---

## 👨‍💻 Developer

### Subhadeep Maji

**B.Tech CSE Student • Java Developer • AI & Data Science**

Interested in building practical software that combines **software engineering, AI, and real-world problem solving**.

---

## ⭐ Support

If you find **CivicFix AI** interesting, consider giving the repository a ⭐.

Every star helps support the project and motivates further development.

---

<div align="center">

### 🏙️ CivicFix AI

**Technology for better communities.**

</div>
