# 🛡️ TruthGuard – AI-Powered Fake News Detection

TruthGuard is an AI-powered web application designed to help users analyze news content and identify potentially fake, misleading, or genuine information. It combines Machine Learning, Explainable AI, and external fact-checking references to make news verification more accessible.

## 🚀 Features

### 📰 Text-Based News Analysis
- Detects potentially Fake or Genuine news.
- Displays prediction confidence percentage.
- Highlights influential and suspicious keywords.
- Provides explainable AI insights into predictions.
- Retrieves related fact-checking references using the Google Fact Check Tools API.

### 🖼️ AI-Generated Image Detection
- Allows users to upload images for analysis.
- Estimates whether an image is AI-generated or real.
- Displays the model's prediction and confidence information.

### 👤 User Authentication
- User registration and login.
- Supabase-powered authentication.
- Secure user session management.

### 📊 User Dashboard
- View previous news analysis results.
- Access cloud-based scan history.
- Track analysis activity.

### 📚 Awareness & Educational Sections
- Learn about fake news and misinformation.
- Understand the importance of fact-checking.
- Explore ways to identify suspicious information online.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Machine Learning | Python, Flask, Scikit-learn |
| Text Classification | TF-IDF, Logistic Regression |
| Image Analysis | PyTorch, TIMM, Sepia Image Lite |
| Database & Authentication | Supabase |
| External Verification | Google Fact Check Tools API |
| Version Control | Git, GitHub |

## 🧠 Machine Learning

### Text Classification
- Dataset: IFND (Indian Fake News Dataset).
- Text preprocessing and feature extraction using TF-IDF.
- Logistic Regression classification model.
- Explainable predictions using influential text features.

### Image Analysis
- Uses the Sepia Image Lite model.
- Built with PyTorch and TIMM.
- Estimates the likelihood that an uploaded image is AI-generated.

**Note:** Model predictions are estimates and should not be treated as definitive proof. External fact-checking references provide additional context for verification.

## 📁 Project Structure

```text
TruthGuard/
│
├── backend/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── supabaseClient.js
│   └── package.json
│
├── ml-model/
│   ├── app.py
│   ├── image_app.py
│   ├── train_model.py
│   ├── truthguard_model.pkl
│   ├── requirements.txt
│   └── requirements-image.txt
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sarveshmalviya87-sys/TruthGuard.git
cd TruthGuard
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd backend
npm install
node server.js
```

### 4. Text ML Service Setup

Open another terminal:

```bash
cd ml-model
python -m venv venv
```

Activate the environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the Flask service:

```bash
python app.py
```

### 5. Image ML Service Setup

Create and activate a separate environment:

```powershell
cd ml-model
python -m venv image_venv
.\image_venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements-image.txt
```

Start the image service:

```bash
python image_app.py
```

## 🔐 Environment Variables

Configure the required environment variables before running the application.

Create appropriate `.env` files for the backend and ML services.

Examples of required configuration:

**Frontend (`frontend/.env`)**
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**ML Service (`ml-model/.env`)**
```env
GOOGLE_FACT_CHECK_API_KEY=your_google_fact_check_api_key
```

Configure any additional backend or service environment variables according to the source code.

**Important:** Never upload API keys, passwords, private credentials, or `.env` files to GitHub.

## ▶️ Running the Application

Start all four services in separate terminals:

| Service | Default Port |
|---|---:|
| React Frontend | 5173 |
| Node.js Backend | 5000 |
| Text ML Service | 8000 |
| Image ML Service | 8001 |

Open the frontend in your browser:

```text
http://localhost:5173
```

## 🎯 Project Objective

The main objective of TruthGuard is to promote digital awareness and help users make more informed decisions when consuming online information.

By combining machine learning, image analysis, explainable AI, and external fact-checking resources, TruthGuard provides a unified platform for exploring news credibility.

## 🔮 Future Enhancements

- Improved model accuracy and generalization.
- Advanced image authenticity analysis.
- More external fact-checking integrations.
- Enhanced analytics and user dashboard.
- Production deployment and scalability improvements.

## 👨‍💻 Developer

**Developed as a B.Tech Computer Science and Engineering project.**

GitHub: [sarveshmalviya87-sys](https://github.com/sarveshmalviya87-sys)

---

⭐ If you find this project interesting, consider giving the repository a star!

**TruthGuard – Think Before You Trust.**
