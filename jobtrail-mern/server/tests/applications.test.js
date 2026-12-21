const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterEach(async () => { await mongoose.connection.db.dropDatabase(); });
afterAll(async () => { await mongoose.disconnect(); await mongod.stop(); });

const valid = { company: 'Acme', role: 'ML Engineer', status: 'Applied' };

describe('Applications API', () => {
  test('creates and fetches an application', async () => {
    const created = await request(app).post('/api/applications').send(valid);
    expect(created.status).toBe(201);
    const got = await request(app).get(`/api/applications/${created.body._id}`);
    expect(got.body.company).toBe('Acme');
  });

  test('rejects missing required fields with field details', async () => {
    const res = await request(app).post('/api/applications').send({ role: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.details.company).toBeDefined();
  });

  test('rejects invalid status and bad link', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, status: 'Ghosted', link: 'nope' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.details)).toEqual(expect.arrayContaining(['status', 'link']));
  });

  test('returns 400 for malformed id and 404 for unknown id', async () => {
    expect((await request(app).get('/api/applications/abc')).status).toBe(400);
    const id = new mongoose.Types.ObjectId();
    expect((await request(app).get(`/api/applications/${id}`)).status).toBe(404);
  });

  test('updates with validation and deletes', async () => {
    const { body } = await request(app).post('/api/applications').send(valid);
    const upd = await request(app).put(`/api/applications/${body._id}`).send({ status: 'Interview' });
    expect(upd.body.status).toBe('Interview');
    const bad = await request(app).put(`/api/applications/${body._id}`).send({ status: 'Nope' });
    expect(bad.status).toBe(400);
    expect((await request(app).delete(`/api/applications/${body._id}`)).status).toBe(204);
    expect((await request(app).get(`/api/applications/${body._id}`)).status).toBe(404);
  });

  test('filters by status and search, and reports stats', async () => {
    await request(app).post('/api/applications').send(valid);
    await request(app).post('/api/applications').send({ company: 'Globex', role: 'Data Analyst', status: 'Offer' });
    const f = await request(app).get('/api/applications?status=Offer');
    expect(f.body).toHaveLength(1);
    const s = await request(app).get('/api/applications?q=acme');
    expect(s.body[0].company).toBe('Acme');
    const stats = await request(app).get('/api/applications/stats');
    expect(stats.body).toMatchObject({ total: 2, counts: { Applied: 1, Offer: 1, Interview: 0 } });
  });

  test('ignores non-whitelisted fields', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, _id: '507f1f77bcf86cd799439011' });
    expect(res.body._id).not.toBe('507f1f77bcf86cd799439011');
  });
});
