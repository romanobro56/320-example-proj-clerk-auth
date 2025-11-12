import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting data import...');
  
  const exportDir = path.join(__dirname, '../data-export');
  if (!fs.existsSync(exportDir)) {
    console.error(`Export directory not found: ${exportDir}`);
    return;
  }
  
  try {
    // Import users first (they're referenced by other tables)
    const usersFile = path.join(exportDir, 'users.json');
    if (fs.existsSync(usersFile)) {
      const users = JSON.parse(fs.readFileSync(usersFile, 'utf-8'));
      for (const user of users) {
        await prisma.user.upsert({
          where: { clerkId: user.clerkId },
          update: user,
          create: user,
        });
      }
      console.log(`Imported ${users.length} users`);
    }
    
    // Import projects
    const projectsFile = path.join(exportDir, 'projects.json');
    if (fs.existsSync(projectsFile)) {
      const projects = JSON.parse(fs.readFileSync(projectsFile, 'utf-8'));
      for (const project of projects) {
        await prisma.projectPost.upsert({
          where: { id: project.id },
          update: project,
          create: project,
        });
      }
      console.log(`Imported ${projects.length} projects`);
    }
    
    // Import bug tickets
    const bugTicketsFile = path.join(exportDir, 'bug-tickets.json');
    if (fs.existsSync(bugTicketsFile)) {
      const bugTickets = JSON.parse(fs.readFileSync(bugTicketsFile, 'utf-8'));
      for (const ticket of bugTickets) {
        await prisma.bugTicket.upsert({
          where: { id: ticket.id },
          update: ticket,
          create: ticket,
        });
      }
      console.log(`Imported ${bugTickets.length} bug tickets`);
    }
    
    // Import report tickets
    const reportTicketsFile = path.join(exportDir, 'report-tickets.json');
    if (fs.existsSync(reportTicketsFile)) {
      const reportTickets = JSON.parse(fs.readFileSync(reportTicketsFile, 'utf-8'));
      for (const ticket of reportTickets) {
        await prisma.reportTicket.upsert({
          where: { id: ticket.id },
          update: ticket,
          create: ticket,
        });
      }
      console.log(`Imported ${reportTickets.length} report tickets`);
    }
    
    // Import discussions last (they may reference other tables)
    const discussionsFile = path.join(exportDir, 'discussions.json');
    if (fs.existsSync(discussionsFile)) {
      const discussions = JSON.parse(fs.readFileSync(discussionsFile, 'utf-8'));
      // Sort by ID to ensure parent threads are created before child threads
      discussions.sort((a: { id: number }, b: { id: number }) => a.id - b.id);
      
      for (const discussion of discussions) {
        await prisma.discussionResponse.upsert({
          where: { id: discussion.id },
          update: discussion,
          create: discussion,
        });
      }
      console.log(`Imported ${discussions.length} discussions`);
    }
    
    console.log('Data import completed successfully!');
  } catch (error) {
    console.error('Error importing data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main(); 