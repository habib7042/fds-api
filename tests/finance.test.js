const test = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MongoMemoryServer } = require('mongodb-memory-server');
const MemberUser = require('../models/MemberUser');
const AdminUser = require('../models/AdminUser');
const Deposit = require('../models/Deposit');
const SharedInterest = require('../models/SharedInterest');
const Withdrawal = require('../models/Withdrawal');
const Expense = require('../models/Expense');

let mongoServer;
let server;
let adminToken;
let testMember;

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  process.env.MONGO_URI = mongoUri;
  process.env.JWT_SECRET = 'test-secret';
  
  await mongoose.connect(mongoUri);

  const app = require('../app');
  server = app.listen(0);

  // Create admin user
  const adminSalt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash('password123', adminSalt);
  await AdminUser.create({
    username: 'financeadmin',
    passwordHash: adminPasswordHash,
    name: 'Finance Admin',
  });

  // Create member user
  const memberSalt = await bcrypt.genSalt(10);
  const memberPinHash = await bcrypt.hash('1234', memberSalt);
  testMember = await MemberUser.create({
    phone: '+8801987654321',
    pinHash: memberPinHash,
    name: 'Finance Test Member',
    status: 'active',
  });

  // Login as admin to get token
  const port = server.address().port;
  const loginRes = await fetch(`http://localhost:${port}/api/fds/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'financeadmin', password: 'password123' }),
  });
  const loginData = await loginRes.json();
  adminToken = loginData.token;
});

test.after(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
  await mongoServer.stop();
  server.close();
});

test.describe('Finance Integration Tests', () => {
  const port = () => server.address().port;

  test('should create a deposit', async () => {
    const res = await fetch(`http://localhost:${port()}/api/fds/admin/members/${testMember._id}/deposits`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ month: '2026-01', amount: 1000 }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    assert.strictEqual(data.deposit.amount, 1000);
  });

  test('should create a shared interest', async () => {
    const res = await fetch(`http://localhost:${port()}/api/fds/admin/fund/shared-interest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
        body: JSON.stringify({ month: '2026-01', amount: 100 }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    assert.strictEqual(data.sharedInterest.amount, 100);
    assert.strictEqual(data.sharedInterest.perMemberAmount, 100); // Only 1 active member
  });

  test('should create a withdrawal', async () => {
    const res = await fetch(`http://localhost:${port()}/api/fds/admin/members/${testMember._id}/withdrawals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
        body: JSON.stringify({ amount: 200 }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    assert.strictEqual(data.withdrawal.amount, 200);
  });
  
  test('should create an expense', async () => {
    const res = await fetch(`http://localhost:${port()}/api/fds/admin/fund/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
        body: JSON.stringify({ title: 'Office party', amount: 50, shareToMembers: true }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    assert.strictEqual(data.expense.amount, 50);
    assert.strictEqual(data.expense.perMemberAmount, 50);
  });

  test('should verify fund balance', async () => {
    const res = await fetch(`http://localhost:${port()}/api/fds/admin/fund/balance`, {
        headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    const { totals } = data;
    assert.strictEqual(totals.depositsTotal, 1000);
    assert.strictEqual(totals.sharedInterestTotal, 100);
    assert.strictEqual(totals.withdrawalsTotal, 200);
    assert.strictEqual(totals.expensesTotal, 50);
    assert.strictEqual(totals.fundBalance, 1000 + 100 - 200 - 50);
  });

  test('should verify member summary and ledger', async () => {
    // Summary
    const summaryRes = await fetch(`http://localhost:${port()}/api/fds/admin/members/${testMember._id}/summary`, {
        headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert.strictEqual(summaryRes.status, 200);
    const summaryData = await summaryRes.json();
    assert.strictEqual(summaryData.ok, true);
    const { summary } = summaryData;
    assert.strictEqual(summary.depositsTotal, 1000);
    assert.strictEqual(summary.sharedInterestTotal, 100);
    assert.strictEqual(summary.withdrawalsTotal, 200);
    assert.strictEqual(summary.sharedExpensesTotal, 50);
    assert.strictEqual(summary.memberBalance, 850);

    // Ledger
    const ledgerRes = await fetch(`http://localhost:${port()}/api/fds/admin/members/${testMember._id}/ledger`, {
        headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    assert.strictEqual(ledgerRes.status, 200);
    const ledgerData = await ledgerRes.json();
    assert.strictEqual(ledgerData.ok, true);
    const { ledger } = ledgerData;
    assert.strictEqual(ledger.length, 4);
    assert.strictEqual(ledger[3].runningBalance, 850);
  });
});
