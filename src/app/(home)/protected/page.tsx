
export default function ProtectedPage() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">
        Only logged-in users can see this page.
      </h1>
    </div>
  );
}
