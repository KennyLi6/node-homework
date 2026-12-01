const { userSchema } = require("../validation/userSchema");
const { taskSchema, patchTaskSchema } = require("../validation/taskSchema");

describe("user object validation tests", () => {
  it("1. doesn't permit a trivial password", () => {
    const { error } = userSchema.validate(
        { name: "Bob", email: "bob@sample.com", password: "password" },
        { abortEarly: false },
    );
    expect(
        error.details.find((detail) => detail.context.key == "password"),
    ).toBeDefined();
  });
  it("2. requires that an email be specified", () => {
    const { error } = userSchema.validate(
        { name: "Bob", email: "", password: "Pa$$w0rd" },
        { abortEarly: false },
    );
    expect(
        error.details.find((detail) => detail.context.key == "email"),
    ).toBeDefined();
  });
  it("3. does not accept an invalid email", () => {
    const { error } = userSchema.validate(
        { name: "Bob", email: "bademail", password: "Pa$$w0rd" },
        { abortEarly: false },
    );
    expect(
        error.details.find((detail) => detail.context.key == "email"),
    ).toBeDefined();
  });
  it("4. requires a password", () => {
    const { error } = userSchema.validate(
        { name: "Bob", email: "bob@sample.com", password: "" },
        { abortEarly: false },
    );
    expect(
        error.details.find((detail) => detail.context.key == "password"),
    ).toBeDefined();
  });
  it("5. requires a name", () => {
    const { error } = userSchema.validate(
        { name: "", email: "bob@sample.com", password: "Pa$$w0rd" },
        { abortEarly: false },
    );
    expect(
        error.details.find((detail) => detail.context.key == "name"),
    ).toBeDefined();
  });
  it("6. name must be valid", () => {
    const { error } = userSchema.validate(
        { name: "BN", email: "bob@sample.com", password: "Pa$$w0rd" },
        { abortEarly: false },
    );
    expect(
        error.details.find((detail) => detail.context.key == "name"),
    ).toBeDefined();
  });
  it("7. error is falsy on valid user object", () => {
    const { error } = userSchema.validate(
        { name: "Bob", email: "bob@sample.com", password: "Pa$$w0rd" },
        { abortEarly: false },
    );
    expect(error).toBeFalsy();
  });
});

describe("task object validation tests", () => {
  it("8. requires a title", () => {
    const { error } = taskSchema.validate(
        { title: "", isCompleted: "false", priority: "medium" },
        { abortEarly: false },
    );
    expect(
        error.details.find((detail) => detail.context.key == "title"),
    ).toBeDefined();
  });
  it("9. a specified isCompleted value must be valid", () => {
    const { error } = taskSchema.validate(
        { title: "task1", isCompleted: "invalid", priority: "medium" },
        { abortEarly: false },
    );
    expect(
        error.details.find((detail) => detail.context.key == "isCompleted"),
    ).toBeDefined();
  });
  it("10. an unspecified isCompleted value defaults to false", () => {
    const { value } = taskSchema.validate(
        { title: "task1", priority: "medium" },
        { abortEarly: false },
    );
    expect(value.isCompleted,).toBe(false);
  });
  it("11. an isCompleted provided with true returns true", () => {
    const { value } = taskSchema.validate(
        { title: "task1", isCompleted: true, priority: "medium" },
        { abortEarly: false },
    );
    expect(value.isCompleted).toBe(true);
  });
});

describe("patchTask object validation tests", () => {
  it("12. does not require title", () => {
    const { error } = patchTaskSchema.validate(
        { isCompleted: true },
        { abortEarly: false },
    );
    expect(error).toBeFalsy();
  });
  it("13. isCompleted remains undefined if not specified", () => {
    const { value } = patchTaskSchema.validate(
        { title: "task1" },
        { abortEarly: false },
    );
    expect(value.isCompleted).toBeUndefined();
  });
});