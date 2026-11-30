require("dotenv").config();
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL; // point to the test database!
const prisma = require("../db/prisma");
const httpMocks = require("node-mocks-http");
const EventEmitter = require("events").EventEmitter;
const {
  index,
  show,
  create,
  update,
  deleteTask,
} = require("../controllers/taskController");

// a few useful globals
let user1 = null;
let user2 = null;
let saveRes = null;
let saveData = null;
let saveTaskId = null;

beforeAll(async () => {
  // clear database
  await prisma.task.deleteMany(); // delete all tasks
  await prisma.user.deleteMany(); // delete all users
  user1 = await prisma.user.create({data: { name: "Bob",
    email: "bob@sample.com", hashedPassword: "nonsense"}});
  user2 = await prisma.user.create({data: { name: "Alice",
    email: "alice@sample.com", hashedPassword: "nonsense"}});
});

afterAll(async () => {
  await prisma.$disconnect();
});
