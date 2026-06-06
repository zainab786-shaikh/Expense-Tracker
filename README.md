# Fincraft AI: Local-First Agentic Personal Finance Tracker

Fincraft AI is a state-of-the-art personal finance and expense tracker that combines natural language conversational interaction, AI-driven automation, visual data analytics, and multi-user accounts. 

Unlike traditional financial trackers where users manually fill out complex forms, Fincraft AI incorporates a **local-first Agentic Chatbot** (powered by Ollama and Mistral) that acts as a financial coach. Users can record transactions, modify budgets, or query analytical insights using natural language.

---

## 🚀 Key Features

* **🤖 Local Agentic AI Assistant**: Speak or type actions naturally (e.g. *"Add $10 for lunch at Subway yesterday"* or *"How much did I spend this week compared to last?"*). The agent parses intent and interacts with the database automatically.
* **📊 Glassmorphic Analytics Dashboard**: Interactive visualizations powered by **Chart.js** detailing category spending distributions and historical cash flow.
* **📈 Proactive Budgeting**: Configure category thresholds. The application tracks utilization progress bars and the AI warns you if transaction volumes exceed limits.
* **📄 Cloud Receipt AI Scanner**: Drag-and-drop receipt image uploader that processes raw receipts locally to extract amount, merchant, category, and date.
* **🔒 Privacy & Authentication**: Built with secure user login/registration. Database records are fully isolated. Local-first AI integration ensures financial data remains on your machine.

---

## 🛠️ Tech Stack & Architecture

* **Frontend**: React (Vite), Lucide Icons, Chart.js (`react-chartjs-2`), Vanilla CSS (glassmorphic dark design system).
* **Backend**: Node.js, Express, JSON Web Tokens (JWT), BcryptJS.
* **Database & ORM**: PostgreSQL, Prisma ORM.
* **AI Integration**: Ollama (Mistral-3B model: `ministral-3:3b`).

```
                +------------------------------------+
                |        React Frontend SPA          |
                |   (Dashboard, Charts, Agent UI)    |
                +-----------------+------------------+
                                  |
                                  | REST API / Auth Headers
                                  v
                +-----------------+------------------+
                |        Express Backend API         |
                +--------+------------------+--------+
                         |                  |
              Prisma ORM |                  | Fetch Local Chat API
                         v                  v
                +--------+--------+  +------+--------+
                |  PostgreSQL DB  |  |  Ollama (LLM) |
                +-----------------+  +---------------+
```

---

## 📦 Getting Started

### 1. Prerequisites
* **Node.js** (v18+)
* **PostgreSQL** database active
* **Ollama** installed on your system

### 2. Download the Model
Make sure Ollama is active on your machine and download the required model:
```bash
ollama run ministral-3:3b
```

### 3. Setup the Backend
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables. Create a `.env` file inside the `backend` folder:
   ```env
   PORT=5000
   DATABASE_URL="postgresql://<username>:<password>@localhost:5432/expense_tracker"
   OLLAMA_HOST="http://127.0.0.1:11434"
   OLLAMA_MODEL="ministral-3:3b"
   JWT_SECRET="generate-a-strong-jwt-secret-key"
   ```
4. Sync schema and generate the database tables:
   ```bash
   npx prisma db push
   ```
5. Launch the server:
   ```bash
   npm run dev
   ```

### 4. Setup the Frontend
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the application:
   ```bash
   npm run dev
   ```
4. Navigate to `http://localhost:5173` to register a new account and begin tracking!

---

## ⚙️ How the Agentic Loop Works

1. **User Input**: The user interacts with the chat widget: *"Record $45 spent at Olive Garden"*
2. **Context Enrichment**: The Express server intercepts the message and fetches the last 30 transactions and active budgets of the authenticated user.
3. **Structured Prompting**: The database context is fed into a structured system prompt, telling the LLM to output a precise JSON block matching database commands (`ADD_TRANSACTION`, `SET_BUDGET`) if the user expresses actionable intent.
4. **Execution**: The Express server parses the LLM output. If JSON is found, it performs the database transaction natively, returning a status code to the client.
5. **Real-time Refresh**: The React client receives the action execution signal, automatically re-fetching records and refreshing all visual charts instantly.
