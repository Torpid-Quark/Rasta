import { MapContainer, TileLayer, CircleMarker, Marker, Polyline, Popup, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { TriangleAlert } from "lucide-react";
import { BARRIER_CATEGORIES } from "../lib/seedData";
import StatusBadge from "./StatusBadge";

const GUWAHATI_CENTER = [26.1445, 91.7362];

const STATUS_COLORS = {
  verified: "#2E9E6D",
  pending: "#E8A33D",
  unverified: "#8A97A3",
  reported: "#E8A33D",
  confirmed: "#D6564C",
  resolved: "#2E9E6D",
};

function reportIcon(color) {
  const html = renderToStaticMarkup(
    <span
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 26,
        height: 26,
        borderRadius: "50%",
        background: color,
        border: "2px solid white",
        boxShadow: "0 1px 3px rgba(0,0,0,0.35)",
      }}
    >
      <TriangleAlert size={14} color="white" strokeWidth={2.75} />
    </span>
  );
  return L.divIcon({ html, className: "", iconSize: [26, 26], iconAnchor: [13, 13] });
}

/** Recenters the map imperatively when `center` changes, without remounting
 *  the whole MapContainer (React-Leaflet doesn't re-pan on prop changes). */
function RecenterOnChange({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function MapView({
  places = [],
  reports = [],
  selectedId,
  onSelectPlace,
  onSelectReport,
  userLocation,
  routePath,
  routeApprox,
  center,
}) {
  const mapCenter = useMemo(
    () => center || (userLocation ? [userLocation.lat, userLocation.lng] : GUWAHATI_CENTER),
    [center, userLocation]
  );

  return (
    <MapContainer
      center={mapCenter}
      zoom={13}
      scrollWheelZoom
      style={{ width: "100%", height: "100%" }}
      attributionControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />

      <RecenterOnChange center={center} />

      {places.map((place) => (
        <CircleMarker
          key={place.id}
          center={[place.lat, place.lng]}
          radius={selectedId === place.id ? 11 : 8}
          pathOptions={{
            fillColor: STATUS_COLORS[place.status] || STATUS_COLORS.unverified,
            fillOpacity: 1,
            color: "#FFFFFF",
            weight: 2,
          }}
          eventHandlers={{ click: () => onSelectPlace?.(place) }}
        />
      ))}

      {reports.map((report) => {
        const categoryLabel =
          BARRIER_CATEGORIES.find((c) => c.id === report.category)?.label || report.category;
        return (
          <Marker
            key={report.id}
            position={[report.lat, report.lng]}
            icon={reportIcon(STATUS_COLORS[report.status] || STATUS_COLORS.reported)}
            eventHandlers={{ click: () => onSelectReport?.(report) }}
          >
            <Popup minWidth={200}>
              <div className="space-y-2 text-sm">
                <p className="font-display font-semibold text-ink">{categoryLabel}</p>
                {report.description && <p className="text-subtle">{report.description}</p>}
                {report.photoUrl && (
                  <img
                    src={report.photoUrl}
                    alt={`Photo of reported barrier: ${categoryLabel}`}
                    className="h-28 w-full rounded-lg object-cover"
                  />
                )}
                <StatusBadge status={report.status} />
              </div>
            </Popup>
          </Marker>
        );
      })}

      {userLocation && (
        <CircleMarker
          center={[userLocation.lat, userLocation.lng]}
          radius={7}
          pathOptions={{ fillColor: "#1E3A5F", fillOpacity: 1, color: "#FFFFFF", weight: 3 }}
        />
      )}

      {routePath && routePath.length > 1 && (
        <Polyline
          positions={routePath}
          pathOptions={{
            color: "#1E3A5F",
            weight: 5,
            opacity: 0.85,
            dashArray: routeApprox ? "8 8" : null,
          }}
        />
      )}
    </MapContainer>
  );
}
