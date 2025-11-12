const express = require("express");
const router = express.Router();

import {
  getAllPosts,
  getPostById,
  addNewPost,
  deletePostById,
  addNewDiscussionResponse,
  getAllThreads,
  getAllPostsByUserId,
} from "../controllers/projectPostControllers";

// prefixed by /api/projectpost
router.get('/', getAllPosts); // get all
router.get('/get/:id', getPostById); // get project by id
router.get('/user/:id', getAllPostsByUserId); // get all project for a specific user
router.post('/new', addNewPost); // post
router.post('/new/thread/:id', addNewDiscussionResponse) // add new discussion thread to post by parent id
router.get('/get/thread/:id', getAllThreads) // fetch all threads attached to a project post by ID
router.delete('/del/:id', deletePostById); // delete by id

module.exports = router