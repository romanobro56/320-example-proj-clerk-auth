const express = require("express");
const router = express.Router();

import {
  getAllUsers,
  getUserById,
  addNewUser,
  deleteUserById,
} from "../controllers/userControllers";

// prefixed by /api/user
router.get('/', getAllUsers); // get all users
router.get('/get/:id', getUserById); // get user by id
router.post('/new', addNewUser); // add new user
router.delete('/del/:id', deleteUserById); // delete user by id

module.exports = router;