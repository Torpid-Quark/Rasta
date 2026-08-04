import { useMemo, useState, useCallback } from "react";
import SearchBar from "../components/SearchBar";
import MapView from "../components/MapView";
import PlaceCard from "../components/PlaceCard";
import PlaceDetailPanel from "../components/PlaceDetailPanel";
import Toast from "../components/Toast";
import { usePlaces } from "../hooks/usePlaces";
import { useReports } from "../hooks/useReports";
import { getAccessibleRoute } from "../lib/routing";

export default function Home({ uid }) {
  const { places, loading, verifyPlace } = usePlaces();
  const { reports } = useReports();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [route, setRoute] = useState(null); // { path, approximate, distanceMeters, durationSeconds }
  const [routeLoading, setRouteLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const filteredPlaces = useMemo(() => {
    return places.filter((p) => {
      const matchesQuery = p.name.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = !category || p.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [places, query, category]);

  function flashToast(message) {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  }

  function handleSelectPlace(place) {
    setSelectedPlace(place);
    setRoute(null);
  }

  async function handleVerify(placeId) {
    await verifyPlace(placeId, uid);
    flashToast("Thanks \u2014 your verification helps the next person.");
  }

  // Demo mode: if VITE_DEMO_ORIGIN_LAT/LNG are set in .env, use that fixed
  // point as "your location" instead of the browser's real geolocation.
  // Useful for recording a demo video from outside the seeded city so
  // routing still runs against real nearby streets. Leave both unset for
  // normal, real-device behavior.
  const demoLat = import.meta.env.VITE_DEMO_ORIGIN_LAT;
  const demoLng = import.meta.env.VITE_DEMO_ORIGIN_LNG;
  const demoOrigin = useMemo(
    () => (demoLat && demoLng ? { lat: parseFloat(demoLat), lng: parseFloat(demoLng) } : null),
    [demoLat, demoLng]
  );

  const requestUserLocation = useCallback(() => {
    if (demoOrigin) {
      // eslint-disable-next-line no-console
      console.info("[Rasta] Using demo location override from .env instead of real geolocation.");
      setUserLocation(demoOrigin);
      return Promise.resolve(demoOrigin);
    }
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLocation(loc);
          resolve(loc);
        },
        () => resolve(null),
        { timeout: 5000 }
      );
    });
  }, [demoOrigin]);

  async function handleGetRoute(place) {
    setRouteLoading(true);
    const origin = userLocation || (await requestUserLocation());
    if (!origin) {
      setRouteLoading(false);
      flashToast("Couldn't get your location \u2014 enable location access and try again.");
      return;
    }

    const result = await getAccessibleRoute(origin, { lat: place.lat, lng: place.lng });
    setRoute(result);
    setRouteLoading(false);

    const nearbyReports = reports.filter(
      (r) => Math.abs(r.lat - place.lat) < 0.02 && Math.abs(r.lng - place.lng) < 0.02
    );

    if (result.approximate) {
      flashToast(
        nearbyReports.length > 0
          ? `Approximate route \u2014 ${nearbyReports.length} nearby barrier report(s). Add an ORS key for real walking directions.`
          : "Approximate straight-line route \u2014 add an ORS key for real walking directions."
      );
    } else {
      const mins = result.durationSeconds ? Math.round(result.durationSeconds / 60) : null;
      flashToast(
        nearbyReports.length > 0
          ? `Wheelchair route ready (${mins ? mins + " min" : "\u2026"}) \u2014 ${nearbyReports.length} nearby barrier report(s) on this path.`
          : `Wheelchair route ready${mins ? " \u2014 " + mins + " min" : ""} \u2014 no barriers reported on this path yet.`
      );
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row">
      <section className="flex w-full flex-col gap-4 lg:w-[380px] lg:shrink-0">
        <SearchBar
          query={query}
          onQueryChange={setQuery}
          activeCategory={category}
          onCategoryChange={setCategory}
        />

        {selectedPlace ? (
          <PlaceDetailPanel
            place={selectedPlace}
            onClose={() => setSelectedPlace(null)}
            onVerify={handleVerify}
            onGetRoute={handleGetRoute}
            routeLoading={routeLoading}
          />
        ) : (
          <div className="flex-1 space-y-3 overflow-y-auto pb-4 scrollbar-thin">
            {loading && <p className="text-sm text-subtle">Loading accessible places\u2026</p>}
            {!loading && filteredPlaces.length === 0 && (
              <p className="text-sm text-subtle">No places match your search yet.</p>
            )}
            {filteredPlaces.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                isSelected={selectedPlace?.id === place.id}
                onClick={() => handleSelectPlace(place)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="min-h-[320px] flex-1 overflow-hidden rounded-xl2">
        <MapView
          places={filteredPlaces}
          reports={reports}
          selectedId={selectedPlace?.id}
          onSelectPlace={handleSelectPlace}
          userLocation={userLocation}
          routePath={route?.path}
          routeApprox={route?.approximate}
        />
      </section>

      <Toast message={toast} />
    </div>
  );
}
