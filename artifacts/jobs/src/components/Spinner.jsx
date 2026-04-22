export default function Spinner({ label = "Loading..." }) {
  return (
    <div className="text-center py-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{label}</span>
      </div>
      <div className="text-secondary small mt-2">{label}</div>
    </div>
  );
}
