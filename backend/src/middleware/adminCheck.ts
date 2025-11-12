import { NextFunction, Request, Response } from 'express';
import prisma from '../server';


export const adminCheck = async (req: Request, res: Response, next: NextFunction): Promise<void | Response> => {
    try {
        const userId = req.headers.authorization
        if (!userId) { return res.status(401).json({ err: "Error: User not authorized" }) }
        const user = await prisma.user.findUnique({
            where: {
                clerkId: userId
            }
        })
        if (!user) { return res.status(404).json({ err: "Error: User not found" }) }
        if (user.role !== "ADMIN") { return res.status(401).json({ err: "Error: User not authorized for this action" }) }
        next();
    } catch {
        return res.status(500).json({ err: "Server Error: User could not be verified as an admin" })
    }
}