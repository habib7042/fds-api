const test = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const MemberUser = require('../models/MemberUser');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;
let server;

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);

  // You would typically start your express server here
  // For simplicity, we'll mock the server logic
  const app = require('../app');
  server = app.listen(0); // Listen on a random free port

  const salt = await bcrypt.genSalt(10);
  const pinHash = await bcrypt.hash('1234', salt);

  await MemberUser.create({
    phone: '+8801712345678',
    pinHash,
    name: 'Test Member',
  });
});

test.after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
  server.close();
});

test.describe('Member Authentication', () => {
  test('should login a member successfully', async () => {
    const port = server.address().port;
    const res = await fetch(`http://localhost:${port}/api/fds/member/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '+8801712345678', pin: '1234' }),
    });

    assert.strictEqual(res.status, 200, 'Response status should be 200');
    const data = await res.json();
    assert.strictEqual(data.ok, true, 'Response should be ok');
    assert.ok(data.token, 'Response should contain a token');
    assert.strictEqual(data.user.phone, '+8801712345678', 'Response user phone should match');
  });

  test('should fail to login with wrong pin', async () => {
    const port = server.address().port;
    const res = await fetch(`http://localhost:${port}/api/fds/member/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '+8801712345678', pin: '5678' }),
    });

    assert.strictEqual(res.status, 400, 'Response status should be 400');
  });
});
