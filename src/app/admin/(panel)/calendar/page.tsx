import { listActiveBanquets, listBookingRequests } from "@/lib/db";
import BookingCalendar from "@/components/admin/BookingCalendar";
import OfflineBookingForm from "@/components/admin/OfflineBookingForm";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function AdminCalendarPage() {
  const [banquets, bookings] = await Promise.all([
    listActiveBanquets(),
    listBookingRequests({ limit: 500 }),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-palm-deep sm:text-4xl">Bookings Calendar</h1>
        <p className="mt-2 text-sm text-mist">
          Availability is tracked per banquet + date. Only confirmed bookings — including offline locks — mark a date as booked.
        </p>
      </header>

      <OfflineBookingForm banquets={banquets} eventTypes={SITE.eventTypes} />

      <BookingCalendar banquets={banquets} bookings={bookings} />
    </div>
  );
}