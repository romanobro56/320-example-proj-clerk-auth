import { Request, Response } from 'express';
import prisma from '../server';
import { DiscussionResponse } from '@prisma/client';

type DiscussionResponseWithThreads = DiscussionResponse & {
  subThreads: DiscussionResponseWithThreads[]
};

// GET /api/projectpost/
export const getAllPosts = async (_req: Request, res: Response) => {
  try { 
    const posts = await prisma.projectPost.findMany();
    res.status(200).json(posts);
  } catch(error) {
    console.log(error)
    res.status(500).json("Error while fetching all posts from server");
  }
}

// GET /api/projectpost/get/:id
export const getPostById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try { 
    const foundPost = await prisma.projectPost.findUnique({
      where: {
        id: Number(id)
      }
    });
    res.status(200).json(foundPost);
  } catch(error) {
    console.log(error)
    res.status(500).json(`Error while fetching post with id ${id} from server`);
  }
}

// POST /api/projectpost/new
export const addNewPost = async (req: Request, res: Response): Promise<void> => {
  const newPost = req.body;
  try {
    console.log("Received project data:", newPost);
    
    // Validate required fields
    if (!newPost.name && !newPost.title) {
      res.status(400).json("Project name/title is required");
      return;
    }
    
    if (!newPost.projectLink) {
      res.status(400).json("Project link is required");
      return;
    }
    
    if (!newPost.projectDescription && !newPost.description) {
      res.status(400).json("Project description is required");
      return;
    }
    
    if (!newPost.authorId) {
      res.status(400).json("Author ID is required");
      return;
    }
    
    // Create the project with proper author relation
    const result = await prisma.projectPost.create({
      data: {
        name: newPost.name || newPost.title,
        projectLink: newPost.projectLink,
        projectDescription: newPost.projectDescription || newPost.description,
        author: {
          connect: {
            clerkId: newPost.authorId
          }
        }
      }
    });
    
    res.status(200).json(result);
  } catch(error) {
    console.log(error);
    res.status(500).json("Error while adding new post to server");
  }
}

// POST /api/projectpost/new/thread/:id
export const addNewDiscussionResponse = async (req: Request, res: Response) => {
  const { id } = req.params;
  const newResponse = req.body;
  try {
    const result = await prisma.discussionResponse.create({
      data: {
        content: newResponse.description,
        projectPost: {
          connect: {
            id: Number(id)
          }
        },
        author: {
          connect: {
            clerkId: newResponse.creator.id
          }
        },
        // include parent thread if id was specified
        ...(newResponse.parentId && {
          parentThread: {
            connect: {
              id: Number(newResponse.parentId),
            },
          }
        }),
      }
    });
    res.status(200).json(result);
  } catch (error) {
    console.log(error)
    res.status(500).json(`Error while adding discussion thread to project post with id ${id} from server`);
  }
}

// GET /api/projectpost/get/thread/:id
export const getAllThreads = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    // recursive function to create thread hierarchy
    const populateSubthreads = (parentThread: DiscussionResponseWithThreads) => {
      parentThread.subThreads = allThreads.filter((subThread: DiscussionResponseWithThreads) => {
        return subThread.parentId === parentThread.id;
      });
      parentThread.subThreads.forEach(subThread => {
        populateSubthreads(subThread);
      });
    }

    // fetch all threads for the project post
    const allThreads = await prisma.discussionResponse.findMany({
      where: {
        projectId: Number(id),
      }
    });
    // filter non-root threads and transform type
    const formattedThreads = allThreads
      .filter((response: DiscussionResponse) => response.parentId === null)
      .map((response: DiscussionResponse) => {
        return { ...response, subThreads: [] };
      });
    // recursively structure threads
    formattedThreads.forEach((thread: DiscussionResponseWithThreads) => {populateSubthreads(thread)});
    res.status(200).json(formattedThreads);
  } catch (error) {
    console.log(error);
    res.status(500).json(`Error when fetching all threads from project post with id ${id}`);
  }
}

// DELETE /api/projectpost/del/:id
export const deletePostById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const deleted = await prisma.projectPost.delete({
      where: {
        id: Number(id),
      },
    })
    res.status(200).json(deleted);
  } catch (error) {
    console.log(error)
    res.status(500).json(`Error while deleting post with id ${id} from server`);
  }
}

// GET /api/projectpost/user/:id
export const getAllPostsByUserId = async (req: Request, res: Response) => {
  const { id } = req.params;
  try { 
    const foundPosts = await prisma.projectPost.findMany({
      where: {
        authorId: id
      },
      include: {
        author: true,
        bugTickets: {
          select: {
            id: true,
            status: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    res.status(200).json(foundPosts);
  } catch(error) {
    console.log(error)
    res.status(500).json(`Error while fetching posts from user with id ${id} from server`);
  }
}