import { Request, Response } from 'express';
import prisma from '../server';

// GET /api/reportTickets/
export const getAllReportTickets = async (_req: Request, res: Response) => {
  try { 
    const reportTickets = await prisma.reportTicket.findMany();
    res.status(200).json(reportTickets);
  } catch(error) {
    console.log(error)
    res.status(500).json("Error while fetching all report tickets from server");
  }
}

// GET /api/reportTickets/get/:id
export const getReportTicketById = async (req: Request, res: Response) => {
  const { id } = req.params
  try { 
    const foundReportTicket = await prisma.reportTicket.findUnique({
      where: {
        id: Number(id)
      }
    });
    res.status(200).json(foundReportTicket);
  } catch(error) {
    console.log(error)
    res.status(500).json(`Error while fetching report ticket with id ${id} from server`);
  }
}

// POST /api/reportTickets/new
export const createReportTicket = async (req: Request, res: Response) => {
  const newReportTicket = req.body;
  try { 
    // Map frontend severity string to Prisma enum format
    let severityValue;
    switch(newReportTicket.severity.toLowerCase()) {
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

    const result = await prisma.reportTicket.create({
      data: {
        title: newReportTicket.title,
        body: newReportTicket.body,
        severity: severityValue,
        status: 'OPEN', // Default status for new report tickets
        author: {
          connect: {
            clerkId: newReportTicket.creator.id
          }
        }
      }
    });
    res.status(200).json(result);
  } catch(error) {
    console.log(error)
    res.status(500).json("Error while creating new report ticket on server");
  }
}

// DELETE /api/reportTickets/del/:id
export const deleteReportTicket = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const deleted = await prisma.reportTicket.delete({
      where: {
        id: Number(id),
      },
    })
    res.status(200).json(deleted);
  } catch (error) {
    console.log(error)
    res.status(500).json(`Error while deleting report ticket with id ${id} from server`);
  }
}