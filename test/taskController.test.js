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
const waitForRouteHandlerCompletion = require("./waitForRouteHandlerCompletion");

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

describe("testing task creation", () => {
  it("14. cant create a task without a user id", async () => {
    const req = httpMocks.createRequest({
      method: "POST",
      body: { title: "first task" },
    });
    saveRes = httpMocks.createResponse({eventEmitter: EventEmitter});
    expect.assertions(1)
    try {
      await waitForRouteHandlerCompletion(create, req, saveRes);
    } catch (e) {
      expect(e.name).toBe("TypeError");
    }
  });
  it("15. cant create a task with a bogus user id", async () => {
    const req = httpMocks.createRequest({
      method: "POST",
      body: { title: "first task" },
    });
    req.user = { id: 12345 };
    saveRes = httpMocks.createResponse({eventEmitter: EventEmitter});
    expect.assertions(1)
    try {
      await waitForRouteHandlerCompletion(create, req, saveRes);
    } catch (e) {
      expect(e.name).toBe("PrismaClientKnownRequestError");
    }
  });
  it("16. valid user id creates successfully with 201", async () => {
    const req = httpMocks.createRequest({
      method: "POST",
      body: { title: "first task" },
    });
    req.user = user1;
    saveRes = httpMocks.createResponse({eventEmitter: EventEmitter});
    await create(req, saveRes);
    expect(saveRes.statusCode).toBe(201);
  });
  it("17. object returned has expected title", () => {
    saveData = saveRes._getJSONData();
    saveTaskId = saveData.id.toString();
    expect(saveData.title).toBe("first task");
  });
  it("18. object has right value for isCompleted", () => {
    expect(saveData.isCompleted).toBe(false);
  });
  it("19. object does not have any value for userId", () => {
    expect(saveData.userId).not.toBeDefined();
  });
});

describe("test getting created tasks", () => {
  it("20. can't get a list of tasks without a user id", async () => {
    const req = httpMocks.createRequest({
        method: "GET",
    });
    saveRes = httpMocks.createResponse({eventEmitter: EventEmitter});
    expect.assertions(1);
    try {
      await waitForRouteHandlerCompletion(index, req, saveRes);
    } catch (e) {
      expect(e.name).toBe("TypeError");
    }
  });
  it("21. user1's id on index() the call returns a 200 status", async () => {
    const req = httpMocks.createRequest({
      method: "GET",
    });
    req.user = { id: user1.id };
    saveRes = httpMocks.createResponse({eventEmitter: EventEmitter});
    await waitForRouteHandlerCompletion(index, req, saveRes);
    expect(saveRes.statusCode).toBe(200);
  });
  it("22. returned object has a tasks array of length 1", async () => {
    saveData = saveRes._getJSONData(); // reusing saveRes
    expect(saveData.tasks.length).toBe(1);
  });
  it("23. title in the first array object is as expected", () => {
    expect(saveData.tasks[0].title).toBe("first task");
  });
  it("24. title in the first array object is as expected", () => {
    expect(saveData.tasks[0].userId).not.toBeDefined();
  });
  it("25. getting list of tasks using userId from user2 return 404", async () => {
    const req = httpMocks.createRequest({
        method: "GET",
    });
    req.user = { id: user2.id };
    saveRes = httpMocks.createResponse({eventEmitter: EventEmitter});
    await index(req, saveRes);
    expect(saveRes.statusCode).toBe(404);
  });
  it("26. can retrieve the created task using show()", async () => {
    const req = httpMocks.createRequest({
        method: "GET",
    });
    req.user = { id: user1.id };
    req.params = { id: saveTaskId };
    saveRes = httpMocks.createResponse({eventEmitter: EventEmitter});
    await show(req, saveRes);
    expect(saveRes.statusCode).toBe(200);
  });
  it("27. user2 can't retrieve this task entry, expects 404", async () => {
    const req = httpMocks.createRequest({
        method: "GET",
    });
    req.user = { id: user2.id };
    req.params = { id: saveTaskId };
    saveRes = httpMocks.createResponse({eventEmitter:EventEmitter});
    await show(req, saveRes);
    expect(saveRes.statusCode).toBe(404);
  });
});

describe("test updating and deletion of tasks", () => {
  it("28. user1 can set task to isCompleted: true", async () => {
    const req = httpMocks.createRequest({
      method: "PATCH",
    });
    req.user = { id: user1.id };
    req.params = { id: saveTaskId };
    req.body = { isCompleted: true };
    saveRes = httpMocks.createResponse({eventEmitter:EventEmitter});
    await update(req, saveRes);
    expect(saveRes.statusCode).toBe(200);
  });
  it("29. user2 can't do this", async () => {
    const req = httpMocks.createRequest({
      method: "PATCH",
    });
    req.user = { id: user2.id };
    req.params = { id: saveTaskId };
    req.body = { isCompleted: true };
    saveRes = httpMocks.createResponse({eventEmitter:EventEmitter});
    await update(req, saveRes);
    expect(saveRes.statusCode).not.toBe(200);
  });
  it("30. user2 can't delete this task", async () => {
    const req = httpMocks.createRequest({
      method: "DELETE",
    });
    req.user = { id: user2.id };
    req.params = { id: saveTaskId };
    saveRes = httpMocks.createResponse({eventEmitter:EventEmitter});
    await deleteTask(req, saveRes);
    expect(saveRes.statusCode).not.toBe(200);
  });
  it("31. user1 can delete this task", async () => {
    const req = httpMocks.createRequest({
      method: "DELETE",
    });
    req.user = { id: user1.id };
    req.params = { id: saveTaskId };
    saveRes = httpMocks.createResponse({eventEmitter:EventEmitter});
    await deleteTask(req, saveRes);
    expect(saveRes.statusCode).toBe(200);
  });
  it("32. retrieving user1 tasks now returns a 404", async () => {
    const req = httpMocks.createRequest({
      method: "GET",
    });
    req.user = { id: user1.id };
    saveRes = httpMocks.createResponse({eventEmitter: EventEmitter});
    await waitForRouteHandlerCompletion(index, req, saveRes);
    expect(saveRes.statusCode).toBe(404);
  });
})