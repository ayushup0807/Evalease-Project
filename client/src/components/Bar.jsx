export default function Bar({ label, value, max, shown }) {
  return (
    <div className="bar">
      <span>{label}</span>
      <div><i style={{ width: `${max ? (value / max) * 100 : 0}%` }} /></div>
      <b>{shown}</b>
    </div>
  );
}
