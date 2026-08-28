import OfficeMap from "./OfficeMap";
// OfficeCard component to display office information and a map of the office location
function OfficeCard({ office }) {
  return (
    <div className="card">
      <h2>{office.display_name}</h2>
      <p>Latitude: {office.lat}</p>
      <p>Longitude: {office.lon}</p>
      <OfficeMap office={office} />


    </div>
  );
}
export default OfficeCard;