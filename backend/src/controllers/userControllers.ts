import { Request, Response } from 'express';
import prisma from '../server';
import { User } from '../frontendTypes';

// TODO:
// test
// more routes

// GET /api/user/
export const getAllUsers = async (_req: Request, res: Response) => {
  try { 
    const users = await prisma.user.findMany();
    res.status(200).json(users);
  } catch(error) {
    console.log(error)
    res.status(500).json("Error while fetching all users from server");
  }
};

// GET api/user/get/:id
export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try { 
    const foundUser = await prisma.user.findUnique({
      where: {
        clerkId: id
      }
    });
    res.status(200).json(foundUser);
  } catch(error) {
    console.log(error)
    res.status(500).json(`Error while fetching user with id ${id} from server`);
  }
};

// POST /api/user/new
export const addNewUser = async (req: Request, res: Response) => {
  const newUser: User = req.body;
  try { 
    const result = await prisma.user.create({
      data: {
        clerkId: newUser.id,
        username: newUser.name,
        email: newUser.email,
        role: newUser.role ? newUser.role : undefined,
      }
    });
    res.status(200).json(result);
  } catch(error) {
    console.log(error)
    res.status(500).json("Error while adding new user to server");
  }
};

// DELETE /api/user/del/:id
export const deleteUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const deleted = await prisma.user.delete({
      where: {
        clerkId: id,
      },
    })
    res.status(200).json(deleted);
  } catch (error) {
    console.log(error)
    res.status(500).json(`Error while deleting user with id ${id} from server`);
  }
};