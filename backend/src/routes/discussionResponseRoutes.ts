const express = require("express");
const router = express.Router();

import {
  getAllDiscussionResponses,
  getDiscussionResponseById,
//   getDiscussionThreadById,
  deleteDiscussionResponseById,
  addNewDiscussionResponse,
  getDiscussionResponsesByProjectId
} from "../controllers/discussionResponseControllers";

import { adminCheck } from "../middleware/adminCheck"

// prefixed by /api/discussionResponse
router.get('/', adminCheck, getAllDiscussionResponses);
router.get('/get/:id', getDiscussionResponseById);
// router.get('/get/thread/:id', getDiscussionThreadById)
router.delete('/del/:id', adminCheck, deleteDiscussionResponseById);
router.post('/new/:id', addNewDiscussionResponse);
router.get('/project/:id', getDiscussionResponsesByProjectId);

module.exports = router;