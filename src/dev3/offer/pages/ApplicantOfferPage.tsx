"use client";

interface ApplicantOfferPageProps {
  applicationId: string;
}

export default function ApplicantOfferPage({
  applicationId,
}: ApplicantOfferPageProps) {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">My Offer</h1>
      <p className="mt-2 text-gray-600">
        Offer details for application #{applicationId}
      </p>

      <div className="mt-6 rounded-lg border p-6">
        <p>Your offer details will appear here.</p>
      </div>
    </main>
  );
}
