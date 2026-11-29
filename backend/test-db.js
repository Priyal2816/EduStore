const prisma = require("./config/db");

async function testConnection() {
  try {
    const boards = await prisma.board.findMany();

    console.log("Database connected successfully!");
    console.log("Boards:", boards);
  } catch (error) {
    console.log("Database connection failed!");
    console.log(error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();