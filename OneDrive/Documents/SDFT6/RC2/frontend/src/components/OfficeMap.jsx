// Map component to display the office location using react-leaflet
//Mapcontainer is used to create a map, TileLayer is used to add a tile layer to the map, Marker is used to add a marker to the map, and Popup is used to display information when the marker is clicked.
import {MapContainer,TileLayer,Marker,Popup,} from "react-leaflet";

function OfficeMap({ office }) {
    if (!office) return 'location not found';
    return (
    <MapContainer
    center={[
        Number(office.lat),
        Number(office.lon),]}
    zoom={13}
    style={{
        height: "300px",
    width: "100%",}}>
    <TileLayer
    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    attribution="© OpenStreetMap contributors"
    />
    
    <Marker
    position={[
        Number(office.lat),
        Number(office.lon),]}>
    <Popup>
        {office.display_name}
    </Popup>
    </Marker>
    </MapContainer>);
}

export default OfficeMap;