import { reviewSchema, formatZodError } from "@/lib/validation";
import { createReview } from "@/lib/db";
import { clientIp, rateLimited } from "@/lib/http";
import { REVIEW_SUCCESS_MESSAGE } from "@/lib/site";

export async function POST(request: Request) {
  if (await rateLimited(`review:${clientIp(request)}`, 5)) {
    return Response.json(
      { error: "Too many reviews from this connection. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  const review = await createReview({
    customer_name: parsed.data.customer_name,
    rating: parsed.data.rating,
    event_type: parsed.data.event_type || null,
    comment: parsed.data.comment,
  });

  return Response.json(
    { ok: true, id: review.id, message: REVIEW_SUCCESS_MESSAGE },
    { status: 201 }
  );
}