import { listReviews } from "@/lib/db";
import ReviewsManager from "@/components/admin/ReviewsManager";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await listReviews({ limit: 200 });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-palm-deep sm:text-4xl">Guest Reviews</h1>
        <p className="mt-2 text-sm text-mist">
          Approve or reject reviews submitted on the website. Only approved reviews appear publicly.
        </p>
      </header>

      <ReviewsManager initialReviews={reviews} />
    </div>
  );
}