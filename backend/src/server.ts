const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const express = require("express");
const cors = require('cors');
import { Request, Response } from 'express';

export default prisma;

// Express app setup
const app = express();
const port = 3002;

// middleware
app.use(cors());
app.use(express.json());

// register routes
app.get('/', (_req: Request, res: Response) => res.send("Welcome to the API!"));
app.use('/api/projectpost', require('./routes/projectPostRoutes'));
app.use('/api/reportTickets', require('./routes/reportTicketRoutes'));
app.use('/api/bugTickets', require('./routes/bugTicketRoutes'));
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/discussionResponse', require('./routes/discussionResponseRoutes'));

// Start server
app.listen(port, () => console.log(`Bug Bounty backend listening at: http://localhost:${port}`));