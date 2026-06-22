const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'data', 'leads.json');

// Ensure data directory exists
if (!fs.existsSync(path.dirname(DATA_FILE))) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}

// Initialize data file
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ leads: [], activities: [] }, null, 2));
}

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

// Helpers
const readData = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const writeData = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// Funnel stages
const STAGES = ['nuevo', 'contactado', 'calificado', 'propuesta', 'negociacion', 'cerrado_ganado', 'cerrado_perdido'];

// ─── LEADS ────────────────────────────────────────────────────────────────────

// GET all leads
app.get('/api/leads', (req, res) => {
  const { stage, search } = req.query;
  let { leads } = readData();
  if (stage) leads = leads.filter(l => l.stage === stage);
  if (search) {
    const s = search.toLowerCase();
    leads = leads.filter(l =>
      l.name.toLowerCase().includes(s) ||
      l.email.toLowerCase().includes(s) ||
      (l.company || '').toLowerCase().includes(s)
    );
  }
  res.json({ leads, total: leads.length });
});

// POST create lead (from landing page form)
app.post('/api/leads', (req, res) => {
  const { name, email, phone, company, message, source } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Nombre y email son requeridos' });

  const data = readData();
  const emailExists = data.leads.find(l => l.email === email);
  if (emailExists) return res.status(409).json({ error: 'Este email ya está registrado', lead: emailExists });

  const lead = {
    id: uuidv4(),
    name,
    email,
    phone: phone || '',
    company: company || '',
    message: message || '',
    source: source || 'landing',
    stage: 'nuevo',
    score: 0,
    value: 0,
    notes: '',
    tags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    stageHistory: [{ stage: 'nuevo', date: new Date().toISOString() }]
  };

  data.leads.push(lead);
  data.activities.push({
    id: uuidv4(),
    leadId: lead.id,
    type: 'created',
    description: `Lead creado desde ${source || 'landing page'}`,
    date: new Date().toISOString()
  });
  writeData(data);
  res.status(201).json({ message: '¡Lead registrado exitosamente!', lead });
});

// PUT update lead
app.put('/api/leads/:id', (req, res) => {
  const data = readData();
  const idx = data.leads.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Lead no encontrado' });

  const prev = data.leads[idx];
  const updated = { ...prev, ...req.body, id: prev.id, updatedAt: new Date().toISOString() };

  // Track stage changes
  if (req.body.stage && req.body.stage !== prev.stage) {
    updated.stageHistory = [...(prev.stageHistory || []), { stage: req.body.stage, date: new Date().toISOString() }];
    data.activities.push({
      id: uuidv4(),
      leadId: prev.id,
      type: 'stage_change',
      description: `Movido de "${prev.stage}" a "${req.body.stage}"`,
      date: new Date().toISOString()
    });
  }

  data.leads[idx] = updated;
  writeData(data);
  res.json({ message: 'Lead actualizado', lead: updated });
});

// DELETE lead
app.delete('/api/leads/:id', (req, res) => {
  const data = readData();
  const idx = data.leads.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Lead no encontrado' });
  data.leads.splice(idx, 1);
  data.activities = data.activities.filter(a => a.leadId !== req.params.id);
  writeData(data);
  res.json({ message: 'Lead eliminado' });
});

// GET lead by ID
app.get('/api/leads/:id', (req, res) => {
  const { leads, activities } = readData();
  const lead = leads.find(l => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead no encontrado' });
  const leadActivities = activities.filter(a => a.leadId === req.params.id);
  res.json({ lead, activities: leadActivities });
});

// POST add activity/note to lead
app.post('/api/leads/:id/activities', (req, res) => {
  const { type, description } = req.body;
  const data = readData();
  const lead = data.leads.find(l => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead no encontrado' });

  const activity = {
    id: uuidv4(),
    leadId: req.params.id,
    type: type || 'note',
    description,
    date: new Date().toISOString()
  };
  data.activities.push(activity);
  writeData(data);
  res.status(201).json({ activity });
});

// ─── ANALYTICS ────────────────────────────────────────────────────────────────

app.get('/api/analytics', (req, res) => {
  const { leads } = readData();

  const byStage = STAGES.reduce((acc, s) => {
    acc[s] = leads.filter(l => l.stage === s).length;
    return acc;
  }, {});

  const totalValue = leads.reduce((sum, l) => sum + (Number(l.value) || 0), 0);
  const wonValue = leads.filter(l => l.stage === 'cerrado_ganado').reduce((sum, l) => sum + (Number(l.value) || 0), 0);

  const conversionRate = leads.length > 0
    ? ((byStage['cerrado_ganado'] / leads.length) * 100).toFixed(1)
    : 0;

  // Leads per day (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentLeads = leads.filter(l => new Date(l.createdAt) > thirtyDaysAgo);
  const byDay = recentLeads.reduce((acc, l) => {
    const day = l.createdAt.split('T')[0];
    acc[day] = (acc[day] || 0) + 1;
    return acc;
  }, {});

  // Sources
  const bySources = leads.reduce((acc, l) => {
    acc[l.source || 'landing'] = (acc[l.source || 'landing'] || 0) + 1;
    return acc;
  }, {});

  res.json({
    total: leads.length,
    byStage,
    totalValue,
    wonValue,
    conversionRate,
    byDay,
    bySources,
    avgScore: leads.length ? (leads.reduce((s, l) => s + (l.score || 0), 0) / leads.length).toFixed(1) : 0
  });
});

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => console.log(`🚀 LeadFlow API running on port ${PORT}`));
