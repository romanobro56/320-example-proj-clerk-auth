import { Request, Response } from 'express';
import prisma from '../server';

// GET /api/discussionResponse/
export const getAllDiscussionResponses = async (_req: Request, res: Response) => {
  try { 
    const discussionResponses = await prisma.discussionResponse.findMany();
    res.status(200).json(discussionResponses);
  } catch(error) {
    console.log(error);
    res.status(500).json("Error while fetching all discussion responses from server");
  }
};

// GET /api/discussionResponse/get/:id
export const getDiscussionResponseById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try { 
    const foundResponse = await prisma.discussionResponse.findUnique({
      where: {
        id: Number(id)
      }
    });
    res.status(200).json(foundResponse);
  } catch(error) {
    console.log(error)
    res.status(500).json(`Error while fetching discussion response with id ${id} from server`);
  }
};

// GET /api/discussionResponse/get/thread/:id
// export const getDiscussionThreadById = async (req: Request, res: Response) => {
//   // TODO: Implement logic to fetch a discussion response by ID
// };

// DELETE /api/discussionResponse/del/:id
export const deleteDiscussionResponseById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const deleted = await prisma.discussionResponse.delete({
      where: {
        id: Number(id),
      },
    })
    res.status(200).json(deleted);
  } catch (error) {
    console.log(error)
    res.status(500).json(`Error while deleting discussion response with id ${id} from server`);
  }
};

// POST /api/discussionResponse/new/:id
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
    res.status(500).json(`Error while adding discussion response to project post with id ${id} from server`);
  }
};

// GET /api/discussionResponse/project/:id
export const getDiscussionResponsesByProjectId = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const discussions = await prisma.discussionResponse.findMany({
      where: {
        projectId: Number(id),
        parentId: null // Only get top-level responses
      },
      include: {
        author: true,
        subThreads: {
          include: {
            author: true,
            subThreads: {
              include: {
                author: true
              }
            }
          }
        }
      }
    });
    res.status(200).json(discussions);
  } catch (error) {
    console.log(error);
    res.status(500).json(`Error while fetching discussion responses for project with id ${id} from server`);
  }
};