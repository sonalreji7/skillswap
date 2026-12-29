import { expect, it } from "vitest";
import { queryFields } from "@/backend/skills/service";
import { HttpError } from "@/backend/http";

it("parses unique query parameters", () => {
  expect(queryFields(new URL("http://127.0.0.1:3000/api/v1/admin?section=members&page=1"))).toEqual({
    section: "members",
    page: "1",
  });
});

it("rejects repeated query parameters", () => {
  try {
    queryFields(new URL("http://127.0.0.1:3000/api/v1/admin?section=members&section=audit"));
    expect.unreachable("Expected queryFields to reject repeated query parameters.");
  } catch (error) {
    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(400);
    expect((error as HttpError).code).toBe("VALIDATION_ERROR");
  }
});
