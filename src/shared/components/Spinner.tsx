export default function Spinner({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex items-center gap-2 p-4 text-sm text-gray-600" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-brand" />
      {text}
    </div>
  );
}
