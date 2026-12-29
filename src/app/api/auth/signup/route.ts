import { apiHandler, HttpError } from "@/backend/http";

export async function POST() {
  return apiHandler(async () => {
    throw new HttpError(403, "FORBIDDEN", "Join with Google. Email and password signup is disabled.");
  });
}
