const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middlewares/errorHandler');
const memberAuthRoutes = require('./routes/memberAuthRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// API Routes
app.use("/api/fds/member/auth", memberAuthRoutes);
app.use("/api/fds/member", require('./routes/memberLedgerRoutes'));

app.use("/api/fds/admin/auth", require('./routes/adminAuthRoutes'));
app.use("/api/fds/admin", require('./routes/adminMemberRoutes'));
app.use("/api/fds/admin", require('./routes/adminFinanceRoutes'));
app.use("/api/fds/admin", require('./routes/adminLedgerRoutes'));

// Error handling middleware
app.use(errorHandler);

module.exports = app;