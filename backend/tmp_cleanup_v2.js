const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Cleaning up duplicate attendance records using Prisma Client...');
    try {
        const allRecords = await prisma.attendanceRecord.findMany({
            orderBy: { timestamp: 'desc' }
        });

        const seen = new Set();
        const toDelete = [];

        for (const record of allRecords) {
            const key = `${record.sessionId}-${record.studentId}`;
            if (seen.has(key)) {
                toDelete.push(record.id);
            } else {
                seen.add(key);
            }
        }

        console.log(`Found ${toDelete.length} duplicates to delete.`);

        if (toDelete.length > 0) {
            const result = await prisma.attendanceRecord.deleteMany({
                where: {
                    id: { in: toDelete }
                }
            });
            console.log(`Deleted ${result.count} duplicates.`);
        }
    } catch (error) {
        console.error('Error cleaning up duplicates:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
