const express = require("express");
const router = express.Router();

import {
  getAllReportTickets,
  getReportTicketById,
  createReportTicket,
  deleteReportTicket
} from "../controllers/reportTicketControllers";

import { adminCheck } from "../middleware/adminCheck"

// prefixed by /api/reportTickets
router.get('/', adminCheck, getAllReportTickets); /// get all report tickets (need a page to view these)
router.get('/get/:id', adminCheck, getReportTicketById); /// get report ticket by single id (when opening in dedicated view)
router.post('/new', createReportTicket); /// post report ticket
router.delete('/del/:id', adminCheck, deleteReportTicket); /// delete report ticket => 
/// admin is the only one that views these so therefore not even the creator should be able to delete, when you think about it

module.exports = router