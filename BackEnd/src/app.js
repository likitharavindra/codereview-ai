const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const aiRouter = require('./routes/ai.routes');
const authRouter = require('./routes/auth.routes');

const app = express();

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB error:', err));

app.use(cors());
app.use(express.json());

app.use('/ai', aiRouter);
app.use('/auth', authRouter);

module.exports = app;