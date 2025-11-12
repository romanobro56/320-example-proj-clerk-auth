const express = require("express");
const router = express.Router();

import {
  getAllBugTickets,
  getBugTicketById,
  createBugTicket,
  deleteBugTicket,
  getBugTicketsByProjectId,
  addNewDiscussionResponse,
  getAllThreads,
  getAllBugTicketsByUserId,
  updateBugTicketStatus
} from "../controllers/bugTicketControllers";

import { adminCheck } from "../middleware/adminCheck"

// prefixed by /api/bugTickets
router.get('/', adminCheck, getAllBugTickets); // get all bug tickets (admin only)
router.get('/get/:id', getBugTicketById); // get bug ticket by ID
router.get('/user/:id', getAllBugTicketsByUserId); // get all bug tickets for a specific user
router.get('/project/:projectId', getBugTicketsByProjectId); // get all bug tickets for a project
router.post('/new', createBugTicket); // create a new bug ticket
router.post('/new/thread/:id', addNewDiscussionResponse); // create a discussion thread for project by ID
router.get('/get/thread/:id', getAllThreads); // fetch all threads attached to a bug ticket by ID
router.delete('/del/:id', adminCheck, deleteBugTicket); // delete bug ticket (admin only)
router.patch('/status/:id', updateBugTicketStatus); // update the status of a bug ticket

module.exports = router;