import { useState } from "react";
import { searchOffices } from "../services/api";
import OfficeCard from "../components/OfficeCard";

function Location() {
  const [offices, setOffices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    const results = await searchOffices(searchTerm);
    setOffices(results);
    setSearched(true);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Find a Service Center</h1>
        <p>Search for an office near you by city, region, or landmark.</p>
      </div>

      <form className="filter-bar" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search for an office…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {searched && offices.length === 0 && <p className="muted">No offices found for that search.</p>}

      <div className="office-results">
        {offices.map((office) => (
          <OfficeCard key={office.place_id} office={office} />
        ))}
      </div>
    </div>
  );
}

export default Location;
