import { Request, Response } from 'express';
import prisma from '../server';
import { DiscussionResponse} from '@prisma/client'

type DiscussionResponseWithThreads = DiscussionResponse & {
  subThreads: DiscussionResponseWithThreads[]
};

// GET /api/bugTickets/
export const getAllBugTickets = async (_req: Request, res: Response): Promise<void> => {
  try { 
    const bugTickets = await prisma.bugTicket.findMany({
      include: {
        author: true,
        projectPost: true
      }
    });
    res.status(200).json(bugTickets);
  } catch(error) {
    console.log(error);
    res.status(500).json("Error while fetching all bug tickets from server");
  }
};

// GET /api/bugTickets/get/:id
export const getBugTicketById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  try { 
    const foundBugTicket = await prisma.bugTicket.findUnique({
      where: {
        id: Number(id)
      },
      include: {
        author: true,
        projectPost: true,
        discussionResponses: true
      }
    });
    
    if (!foundBugTicket) {
      res.status(404).json(`Bug ticket with id ${id} not found`);
      return;
    }
    
    res.status(200).json(foundBugTicket);
  } catch(error) {
    console.log(error);
    res.status(500).json(`Error while fetching bug ticket with id ${id} from server`);
  }
};

// GET /api/bugTickets/project/:projectId
export const getBugTicketsByProjectId = async (req: Request, res: Response): Promise<void> => {
  const { projectId } = req.params;
  try { 
    const bugTickets = await prisma.bugTicket.findMany({
      where: {
        projectId: Number(projectId)
      },
      include: {
        author: true
      }
    });
    res.status(200).json(bugTickets);
  } catch(error) {
    console.log(error);
    res.status(500).json(`Error while fetching bug tickets for project ${projectId}`);
  }
};

// POST /api/bugTickets/new
export const createBugTicket = async (req: Request, res: Response): Promise<void> => {
  const newBugTicket = req.body;
  try {
    console.log("Received bug ticket data:", newBugTicket);
    
    // Validate required fields
    if (!newBugTicket.title) {
      res.status(400).json("Bug ticket title is required");
      return;
    }
    
    if (!newBugTicket.body) {
      res.status(400).json("Bug ticket body is required");
      return;
    }
    
    if (!newBugTicket.projectId) {
      res.status(400).json("Project ID is required");
      return;
    }
    
    if (!newBugTicket.authorId) {
      res.status(400).json("Author ID is required");
      return;
    }
    
    // Map frontend severity to Prisma enum
    let severityValue;
    if (typeof newBugTicket.severity === 'string') {
      // Already in uppercase format
      severityValue = newBugTicket.severity;
    } else {
      // Map from lowercase to uppercase
      switch(newBugTicket.severity?.toLowerCase()) {
        case 'low':
          severityValue = 'LOW';
          break;
        case 'medium':
          severityValue = 'MEDIUM';
          break;
        case 'high':
          severityValue = 'HIGH';
          break;
        case 'critical':
          severityValue = 'CRITICAL';
          break;
        default:
          severityValue = 'MEDIUM'; // Default if invalid value is provided
      }
    }

    // Create the bug ticket
    const result = await prisma.bugTicket.create({
      data: {
        title: newBugTicket.title,
        body: newBugTicket.body,
        severity: severityValue,
        status: 'OPEN', // Default status for new bug tickets
        bug_link: newBugTicket.bug_link || null,
        author: {
          connect: {
            clerkId: newBugTicket.authorId
          }
        },
        projectPost: {
          connect: {
            id: Number(newBugTicket.projectId)
          }
        }
      },
      include: {
        author: true,
        projectPost: true
      }
    });
    
    res.status(201).json(result);
  } catch(error) {
    console.log(error);
    res.status(500).json("Error while creating new bug ticket on server");
  }
};

// POST /api/bugtickets/new/thread/:id
export const addNewDiscussionResponse = async (req: Request, res: Response) => {
  const { id } = req.params;
  const newResponse = req.body;
  try {
    const result = await prisma.discussionResponse.create({
      data: {
        content: newResponse.description,
        bugTicket: {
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

// GET /api/bugTickets/get/thread/:id
export const getAllThreads = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    // fetch all threads for the bug ticket with author info
    const allThreads = await prisma.discussionResponse.findMany({
      where: {
        bugTicketId: Number(id),
      },
      include: {
        author: true
      }
    });
    
    // recursive function to create thread hierarchy
    const populateSubthreads = (parentThread: DiscussionResponseWithThreads) => {
      parentThread.subThreads = allThreads.filter((subThread: DiscussionResponseWithThreads) => {
        return subThread.parentId === parentThread.id;
      });
      parentThread.subThreads.forEach(subThread => {
        populateSubthreads(subThread);
      });
    }

    // filter non-root threads and transform type
    const formattedThreads = allThreads
      .filter((response: DiscussionResponse) => response.parentId === null)
      .map((response: DiscussionResponse) => {
        return { ...response, subThreads: [] };
      });
    
    // recursively structure threads
    formattedThreads.forEach((thread: DiscussionResponseWithThreads) => {
      populateSubthreads(thread);
    });
    
    res.status(200).json(formattedThreads);
  } catch (error) {
    console.log(error);
    res.status(500).json(`Error when fetching all threads from bug ticket with id ${id}`);
  }
}

// DELETE /api/bugTickets/del/:id
export const deleteBugTicket = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  try {
    const deleted = await prisma.bugTicket.delete({
      where: {
        id: Number(id),
      }
    });
    res.status(200).json(deleted);
  } catch (error) {
    console.log(error);
    res.status(500).json(`Error while deleting bug ticket with id ${id} from server`);
  }
};

// GET /api/bugtickets/user/:id
export const getAllBugTicketsByUserId = async (req: Request, res: Response) => {
  const { id } = req.params;
  try { 
    const foundTickets = await prisma.bugTicket.findMany({
      where: {
        authorId: id
      },
      include: {
        author: true,
        projectPost: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    res.status(200).json(foundTickets);
  } catch(error) {
    console.log(error)
    res.status(500).json(`Error while fetching bug tickets from user with id ${id} from server`);
  }
}

// PATCH /api/bugTickets/status/:id
export const updateBugTicketStatus = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { status, userId } = req.body;
  
  if (!status || !userId) {
    res.status(400).json("Status and userId are required");
    return;
  }
  
  try {
    // Get the bug ticket and check if it exists
    const bugTicket = await prisma.bugTicket.findUnique({
      where: { id: Number(id) },
      include: { 
        projectPost: true
      }
    });
    
    if (!bugTicket) {
      res.status(404).json(`Bug ticket with id ${id} not found`);
      return;
    }
    
    // Check if the user is the project creator
    if (bugTicket.projectPost.authorId !== userId) {
      res.status(403).json("Only the project creator can update the status of bug tickets");
      return;
    }
    
    // Validate the status value
    const validStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    const statusUppercase = status.toUpperCase();
    
    if (!validStatuses.includes(statusUppercase)) {
      res.status(400).json(`Invalid status. Status must be one of: ${validStatuses.join(', ')}`);
      return;
    }
    
    // Update the bug ticket status
    const updatedBugTicket = await prisma.bugTicket.update({
      where: { id: Number(id) },
      data: { 
        status: statusUppercase,
        updatedAt: new Date()
      },
      include: {
        author: true,
        projectPost: true
      }
    });
    
    res.status(200).json(updatedBugTicket);
  } catch (error) {
    console.error(error);
    res.status(500).json(`Error while updating bug ticket status: ${error}`);
  }
};