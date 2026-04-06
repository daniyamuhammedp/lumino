const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Cleaning up duplicate attendance records...');
    try {
        const deleted = await prisma.$executeRaw`
            DELETE FROM "AttendanceRecord"
            WHERE id IN (
                SELECT id
                FROM (
                    SELECT id,
                    ROW_NUMBER() OVER (PARTITION BY "sessionId", "studentId" ORDER BY timestamp DESC) as row_num
                    FROM "AttendanceRecord"
                ) t
                WHERE t.row_num > 1
            )
        `;
        console.log(`Cleaned up duplicates. Rows affected: ${deleted}`);
    } catch (error) {
        console.error('Error cleaning up duplicates:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
