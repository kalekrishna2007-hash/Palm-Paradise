import { listActiveBanquets, listBookingRequests } from "@/lib/db";
import { SITE } from "@/lib/site";
import RequestsManager from "@/components/admin/RequestsManager";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  const [banquets, initialBookings] = await Promise.all([
    listActiveBanquets(),
    listBookingRequests({ limit: 500 }),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-palm-deep sm:text-4xl">Booking Requests</h1>
        <p className="mt-2 text-sm text-mist">
          Review enquiries, confirm or reject them. Confirming marks the banquet + date as booked.
        </p>
      </header>

      <RequestsManager
        banquets={banquets}
        eventTypes={SITE.eventTypes}
        initialBookings={initialBookings}
      />
    </div>
  );
}