const Application = require('../models/Application');
const { STATUSES } = require('../models/Application');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Whitelist fields so clients can't write arbitrary keys (e.g. _id, createdAt)
const pick = (body) =>
  ['company', 'role', 'status', 'location', 'link', 'appliedDate', 'notes'].reduce((o, k) => {
    if (body[k] !== undefined) o[k] = body[k];
    return o;
  }, {});

exports.list = asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status) {
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status filter' });
    filter.status = status;
  }
  if (q) {
    const rx = new RegExp(escapeRegex(String(q)), 'i');
    filter.$or = [{ company: rx }, { role: rx }];
  }
  res.json(await Application.find(filter).sort({ appliedDate: -1, createdAt: -1 }));
});

exports.stats = asyncHandler(async (_req, res) => {
  const rows = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => (counts[r._id] = r.count));
  res.json({ total: Object.values(counts).reduce((a, b) => a + b, 0), counts });
});

exports.get = asyncHandler(async (req, res) => {
  const doc = await Application.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Application not found' });
  res.json(doc);
});

exports.create = asyncHandler(async (req, res) => {
  res.status(201).json(await Application.create(pick(req.body)));
});

exports.update = asyncHandler(async (req, res) => {
  const doc = await Application.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true, runValidators: true,
  });
  if (!doc) return res.status(404).json({ error: 'Application not found' });
  res.json(doc);
});

exports.remove = asyncHandler(async (req, res) => {
  const doc = await Application.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Application not found' });
  res.status(204).end();
});
