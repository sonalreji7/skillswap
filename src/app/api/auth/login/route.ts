import { apiHandler, HttpError } from "@/backend/http";

export async function POST() {
  return apiHandler(async () => {
    throw new HttpError(403, "FORBIDDEN", "Sign in with Google. Email and password sign-in is disabled.");
  });
}
