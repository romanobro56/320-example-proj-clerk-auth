import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting data export...');
  
  // Create export directory
  const exportDir = path.join(__dirname, '../data-export');
  if (!fs.existsSync(exportDir)) {
    fs.mkdirSync(exportDir, { recursive: true });
  }
  
  try {
    // Export users
    const users = await prisma.user.findMany();
    fs.writeFileSync(
      path.join(exportDir, 'users.json'),
      JSON.stringify(users, null, 2)
    );
    console.log(`Exported ${users.length} users`);
    
    // Export project posts
    const projects = await prisma.projectPost.findMany();
    fs.writeFileSync(
      path.join(exportDir, 'projects.json'),
      JSON.stringify(projects, null, 2)
    );
    console.log(`Exported ${projects.length} projects`);
    
    // Export bug tickets
    const bugTickets = await prisma.bugTicket.findMany();
    fs.writeFileSync(
      path.join(exportDir, 'bug-tickets.json'),
      JSON.stringify(bugTickets, null, 2)
    );
    console.log(`Exported ${bugTickets.length} bug tickets`);
    
    // Export discussions
    const discussions = await prisma.discussionResponse.findMany();
    fs.writeFileSync(
      path.join(exportDir, 'discussions.json'),
      JSON.stringify(discussions, null, 2)
    );
    console.log(`Exported ${discussions.length} discussions`);
    
    // Export report tickets
    const reportTickets = await prisma.reportTicket.findMany();
    fs.writeFileSync(
      path.join(exportDir, 'report-tickets.json'),
      JSON.stringify(reportTickets, null, 2)
    );
    console.log(`Exported ${reportTickets.length} report tickets`);
    
    console.log('Data export completed successfully!');
    console.log(`Files saved to: ${exportDir}`);
  } catch (error) {
    console.error('Error exporting data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main(); 