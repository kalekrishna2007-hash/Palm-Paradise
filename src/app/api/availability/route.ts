import { isBanquetDateBooked, getBanquetById } from "@/lib/db";
import { isRealDate } from "@/lib/dates";
import { DATE_AVAILABLE_MESSAGE, DATE_UNAVAILABLE_MESSAGE } from "@/lib/site";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const banquetId = Number(searchParams.get("banquet_id"));
  const date = searchParams.get("date") ?? "";

  if (!Number.isInteger(banquetId) || banquetId < 1) {
    return Response.json({ error: "banquet_id is required." }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isRealDate(date)) {
    return Response.json({ error: "date must be YYYY-MM-DD." }, { status: 400 });
  }
  if (!(await getBanquetById(banquetId))?.active) {
    return Response.json({ error: "Unknown banquet." }, { status: 404 });
  }

  const booked = await isBanquetDateBooked(banquetId, date);
  return Response.json({
    available: !booked,
    message: booked ? DATE_UNAVAILABLE_MESSAGE : DATE_AVAILABLE_MESSAGE,
  });
}