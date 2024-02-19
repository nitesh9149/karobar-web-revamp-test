export default function ItemDetailPage({ params: { id } }) {
  return (
    <div className="p-6">
      <h1>{id}</h1>
    </div>
  );
}
