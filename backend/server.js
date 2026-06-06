const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- AUTHENTICATION MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: 'Access token required' });
  
  jwt.verify(token, process.env.JWT_SECRET || 'super-secret-key-change-me-later', (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};

// --- AUTH ROUTES ---
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name }
    });
    const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET || 'super-secret-key-change-me-later', { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET || 'super-secret-key-change-me-later', { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to login' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// --- TRANSACTIONS ---
app.get('/api/transactions', authenticateToken, async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user.userId },
      orderBy: { date: 'desc' }
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

app.post('/api/transactions', authenticateToken, async (req, res) => {
  const { amount, description, category, date, merchant, receiptUrl } = req.body;
  if (!amount || !description || !category || !date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const transaction = await prisma.transaction.create({
      data: {
        userId: req.user.userId,
        amount: parseFloat(amount),
        description,
        category,
        date: new Date(date),
        merchant,
        receiptUrl
      }
    });
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

app.put('/api/transactions/:id', authenticateToken, async (req, res) => {
  const { amount, description, category, date, merchant, receiptUrl } = req.body;
  try {
    const transaction = await prisma.transaction.update({
      where: { id: req.params.id, userId: req.user.userId },
      data: {
        amount: amount ? parseFloat(amount) : undefined,
        description,
        category,
        date: date ? new Date(date) : undefined,
        merchant,
        receiptUrl
      }
    });
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update transaction' });
  }
});

app.delete('/api/transactions/:id', authenticateToken, async (req, res) => {
  try {
    await prisma.transaction.delete({
      where: { id: req.params.id, userId: req.user.userId }
    });
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

// --- BUDGETS ---
app.get('/api/budgets', authenticateToken, async (req, res) => {
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId: req.user.userId }
    });
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch budgets' });
  }
});

app.post('/api/budgets', authenticateToken, async (req, res) => {
  const { category, limit } = req.body;
  if (!category || limit === undefined) {
    return res.status(400).json({ error: 'Category and limit are required' });
  }
  try {
    const budget = await prisma.budget.upsert({
      where: {
        userId_category: {
          userId: req.user.userId,
          category
        }
      },
      update: { limit: parseFloat(limit) },
      create: {
        userId: req.user.userId,
        category,
        limit: parseFloat(limit)
      }
    });
    res.json(budget);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to set budget' });
  }
});

// --- AI AGENT CHAT (OLLAMA MISTRAL) ---
app.post('/api/ai/chat', authenticateToken, async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  try {
    // 1. Fetch user context
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user.userId },
      orderBy: { date: 'desc' },
      take: 30 // Send last 30 transactions as context to avoid model overload
    });

    const budgets = await prisma.budget.findMany({
      where: { userId: req.user.userId }
    });

    const todayStr = new Date().toISOString();

    const systemPrompt = `You are a Smart Personal Finance Assistant.
Your task is to parse user intents, provide financial insights, or execute transactions.
Current date: ${todayStr}

User context:
- Budgets: ${JSON.stringify(budgets)}
- Transactions: ${JSON.stringify(transactions.map(t => ({ id: t.id, amount: t.amount, category: t.category, description: t.description, date: t.date, merchant: t.merchant })))}

Instructions:
1. If the user wants to add an expense (e.g. "Add $12 for coffee at Starbucks yesterday"), return a JSON code block with this EXACT structure (include no conversational text around it, just the JSON):
\`\`\`json
{
  "action": "ADD_TRANSACTION",
  "data": {
    "amount": 12.00,
    "description": "Starbucks Coffee",
    "category": "Food/Dining",
    "merchant": "Starbucks",
    "date": "2026-06-05T00:00:00.000Z"
  }
}
\`\`\`
Choose one of these categories: Food/Dining, Shopping, Transport, Utilities, Entertainment, Housing, Miscellaneous.

2. If the user wants to set a budget (e.g. "Set food budget to $300"), return this JSON block:
\`\`\`json
{
  "action": "SET_BUDGET",
  "data": {
    "category": "Food/Dining",
    "limit": 300
  }
}
\`\`\`

3. If they are asking for advice, calculations, trends, or insights (e.g., "How much did I spend this week?"), write a helpful, detailed response analyzing their transactions and budgets. Be concise, friendly, and act like a financial coach.`;

    // Send to Ollama
    const ollamaUrl = `${process.env.OLLAMA_HOST || 'http://127.0.0.1:11434'}/api/chat`;
    const response = await fetch(ollamaUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL || 'ministral-3:3b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama service returned ${response.status}`);
    }

    const data = await response.json();
    const reply = data.message.content.trim();

    // Parse actions if any
    const jsonMatch = reply.match(/```json\n([\s\S]*?)\n```/) || reply.match(/{[\s\S]*?}/);
    if (jsonMatch) {
      try {
        const actionObj = JSON.parse(jsonMatch[1] || jsonMatch[0]);
        if (actionObj.action === 'ADD_TRANSACTION') {
          const tData = actionObj.data;
          const created = await prisma.transaction.create({
            data: {
              userId: req.user.userId,
              amount: parseFloat(tData.amount),
              description: tData.description,
              category: tData.category || 'Miscellaneous',
              date: new Date(tData.date || Date.now()),
              merchant: tData.merchant
            }
          });
          return res.json({
            message: `Successfully added transaction: **${created.description}** of **$${created.amount.toFixed(2)}** in **${created.category}** category.`,
            actionExecuted: 'ADD_TRANSACTION',
            transaction: created
          });
        }

        if (actionObj.action === 'SET_BUDGET') {
          const bData = actionObj.data;
          const budget = await prisma.budget.upsert({
            where: {
              userId_category: {
                userId: req.user.userId,
                category: bData.category
              }
            },
            update: { limit: parseFloat(bData.limit) },
            create: {
              userId: req.user.userId,
              category: bData.category,
              limit: parseFloat(bData.limit)
            }
          });
          return res.json({
            message: `Successfully set your **${budget.category}** budget to **$${budget.limit.toFixed(2)}** per month.`,
            actionExecuted: 'SET_BUDGET',
            budget
          });
        }
      } catch (err) {
        // Failed to parse action, fallback to displaying the reply
        console.error('Failed to parse model action json', err);
      }
    }

    res.json({ message: reply });
  } catch (error) {
    console.error('Ollama Chat Error:', error);
    res.status(500).json({ error: 'Ollama assistant connection failed' });
  }
});

// --- RECEIPT OCR / EXTRACTION (MOCK + MISTRAL EXTRACT) ---
app.post('/api/ai/parse-receipt', authenticateToken, async (req, res) => {
  const { fileName, fileContentBase64 } = req.body;
  // If base64 is provided, we can simulate an OCR process.
  // We can pass the file metadata or OCR text to Mistral to extract details
  try {
    const todayStr = new Date().toISOString();
    // Simulate OCR text extraction
    const mockOCRText = `
      STORE: WHOLE FOODS MARKET
      ADDRESS: 250 7th Ave, New York, NY
      DATE: ${todayStr.split('T')[0]}
      TOTAL: 74.32
      ITEMS:
      ORGANIC MILK - 5.99
      APPLES - 3.49
      SALMON FILLET - 24.50
      COFFEE BEANS - 14.99
      OLIVE OIL - 12.99
      TAX - 6.36
      TOTAL PAID: 74.32
      THANK YOU FOR SHOPPING WITH US!
    `;

    const systemPrompt = `You are a receipt information extractor.
Analyze the OCR text of the receipt and output EXACTLY a JSON block (no other text) like:
\`\`\`json
{
  "amount": 74.32,
  "description": "Grocery Shopping at Whole Foods",
  "category": "Food/Dining",
  "merchant": "Whole Foods Market",
  "date": "2026-06-06T00:00:00.000Z"
}
\`\`\``;

    const ollamaUrl = `${process.env.OLLAMA_HOST || 'http://127.0.0.1:11434'}/api/chat`;
    const response = await fetch(ollamaUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL || 'ministral-3:3b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Extract details from this OCR text:\n${mockOCRText}` }
        ],
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama service returned ${response.status}`);
    }

    const data = await response.json();
    const reply = data.message.content.trim();
    const jsonMatch = reply.match(/```json\n([\s\S]*?)\n```/) || reply.match(/{[\s\S]*?}/);
    if (jsonMatch) {
      const extracted = JSON.parse(jsonMatch[1] || jsonMatch[0]);
      return res.json(extracted);
    }

    // Fallback if model fails parsing
    res.json({
      amount: 74.32,
      description: 'Grocery Shopping at Whole Foods',
      category: 'Food/Dining',
      merchant: 'Whole Foods Market',
      date: new Date().toISOString()
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process receipt image' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
