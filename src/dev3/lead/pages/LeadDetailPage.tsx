"use client";

interface LeadDetailPageProps {
  params: {
    id: string;
  };
}

export default function LeadDetailPage({ params }: LeadDetailPageProps) {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Lead Details</h1>
      <p className="mt-2 text-gray-600">
        Details for lead #{params.id}
      </p>

      <div className="mt-6 rounded-lg border p-6">
        <p>Lead information will appear here.</p>
      </div>
    </main>
  );
}
