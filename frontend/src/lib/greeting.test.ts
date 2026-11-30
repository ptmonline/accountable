import { greeting } from "./greeting";

const at = (h: number, m = 0) => new Date(2026, 10, 27, h, m);

test("the greeting changes at noon and at 6pm", () => {
  expect(greeting(at(0, 0))).toBe("Good morning");
  expect(greeting(at(11, 59))).toBe("Good morning");
  expect(greeting(at(12, 0))).toBe("Good afternoon");
  expect(greeting(at(17, 59))).toBe("Good afternoon");
  expect(greeting(at(18, 0))).toBe("Good evening");
  expect(greeting(at(23, 59))).toBe("Good evening");
});
