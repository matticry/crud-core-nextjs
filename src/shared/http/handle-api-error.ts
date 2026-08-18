import { AppError } from "@/shared/errors/app-error";
import { apiResponse } from "@/shared/http/api-response";
import { ZodError } from "zod";

export function handleApiError(err: unknown) {
  if (err instanceof AppError) {
    return apiResponse.error(err.message, err.statusCode);
  }

  if (err instanceof ZodError) {
    return apiResponse.error(err.issues.map((i) => i.message).join(", "), 422);
  }

  console.error("Unexpected error:", err);
  return apiResponse.error("Internal server error", 500);
}
