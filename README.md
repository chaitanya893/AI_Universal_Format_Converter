# AI Universal Format Converter

A full-stack web application designed for seamless file conversions. This project provides various tools for converting PDFs to Word, Word to PDF, image format conversions, and more. It includes a user authentication system and a history tracking feature.

## 🚀 Tech Stack

**Frontend:**
- React (Vite)
- TailwindCSS
- Axios
- Framer Motion

**Backend:**
- Python 3
- FastAPI
- MongoDB (Motor Async Driver)
- PyMuPDF, pdf2docx, docx2pdf, Pillow, OpenCV

---

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed on your system:
1. **Node.js**: [Download here](https://nodejs.org/) (Version 18+ recommended)
2. **Python**: [Download here](https://www.python.org/downloads/) (Version 3.10+ recommended)
3. **MongoDB**: You can install MongoDB locally via [MongoDB Community Server](https://www.mongodb.com/try/download/community) or use a free cloud database via [MongoDB Atlas](https://www.mongodb.com/atlas/database).
4. **Git**: [Download here](https://git-scm.com/downloads)

---

## 💻 Installation & Setup Guide

### 1. Clone the Repository
Open your terminal and clone this repository to your local machine:
```bash
git clone <your-github-repo-url>
cd AI_Universal_Format_Converter
```

---

### 2. Backend Setup (FastAPI / Python)

Open a new terminal window and navigate to the backend directory:
```bash
cd backend
```

**Step 1: Create a Virtual Environment**
It's highly recommended to use a virtual environment to manage dependencies.
* **Windows:** `python -m venv venv`
* **Mac/Linux:** `python3 -m venv venv`

**Step 2: Activate the Virtual Environment**
* **Windows:** `venv\Scripts\activate`
* **Mac/Linux:** `source venv/bin/activate`

**Step 3: Install Dependencies**
```bash
pip install -r requirements.txt
```

**Step 4: Configure Environment Variables**
Ensure you have a MongoDB instance running locally (default URL is usually `mongodb://localhost:27017`) or have your MongoDB Atlas URI ready. 
If the backend requires a `.env` file, create one in the `backend` folder and add:
```env
MONGO_URL=mongodb://localhost:27017
MONGO_DB=converter_db
SECRET_KEY=your_super_secret_key
```

**Step 5: Run the Server**
```bash
python main.py
```
*The backend API will be running on `http://localhost:8000`*
*Interactive API documentation (Swagger UI) is available at `http://localhost:8000/docs`*

---

### 3. Frontend Setup (React / Vite)

Open a **new** terminal window and navigate to the frontend directory:
```bash
cd frontend
```

**Step 1: Install Node Dependencies**
```bash
npm install
```

**Step 2: Start the Development Server**
```bash
npm run dev
```
*The frontend application will start up, usually accessible at `http://localhost:5173`*

---

## 🎯 Usage (Basic to Advanced)

1. **Start Both Servers:** Ensure both the FastAPI backend and the Vite frontend are running in separate terminal windows.
2. **Access the App:** Open your web browser and navigate to the frontend URL (e.g., `http://localhost:5173`).
3. **Authentication:** 
   - You can create an account using the Registration page.
   - Alternatively, you can test the application in "Guest Mode" for limited functionalities.
4. **Converting Files:** 
   - Select the desired tool (e.g., PDF to Word).
   - Upload your file and click convert. The converted file will automatically download.
5. **History Tracking:** Log in to your account to view your past conversions from the dashboard.

## 🤝 Troubleshooting
- **`RuntimeError: There is no current event loop`**: Ensure you are running `main.py` properly. We use lazy initialization for MongoDB GridFS to prevent import loop issues.
- **Frontend can't connect to Backend**: Make sure your backend terminal is running without errors and is listening on port 8000.
- **MongoDB Connection Failed**: Verify your MongoDB server is running or your Atlas URI is correct.

Enjoy converting your files!
