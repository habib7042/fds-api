const test = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const AdminUser = require('../models/AdminUser');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;
let server;

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);

  const app = require('../app');
  server = app.listen(0);

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  await AdminUser.create({
    username: 'testadmin',
    passwordHash,
    name: 'Test Admin',
  });
});

test.after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
  server.close();
});

test.describe('Admin Authentication', () => {
  test('should login an admin successfully', async () => {
    const port = server.address().port;
    const res = await fetch(`http://localhost:${port}/api/fds/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testadmin', password: 'password123' }),
    });

    assert.strictEqual(res.status, 200, 'Response status should be 200');
    const data = await res.json();
    assert.strictEqual(data.ok, true, 'Response should be ok');
    assert.ok(data.token, 'Response should contain a token');
    assert.strictEqual(data.admin.username, 'testadmin', 'Response admin username should match');
  });

  test('should fail to login with wrong password', async () => {
    const port = server.address().port;
    const res = await fetch(`http://localhost:${port}/api/fds/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testadmin', password: 'wrongpassword' }),
    });

    assert.strictEqual(res.status, 400, 'Response status should be 400');
  });
});
