const express = require('express');
const cors = require('cors');
const applications = require('./routes/applications');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/applications', applications);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
