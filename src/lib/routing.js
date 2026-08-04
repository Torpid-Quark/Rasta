const ORS_API_KEY = import.meta.env.VITE_ORS_API_KEY;

export const isRoutingConfigured = Boolean(ORS_API_KEY);

function straightLineFallback(origin, destination) {
  return {
    path: [
      [origin.lat, origin.lng],
      [destination.lat, destination.lng],
    ],
    approximate: true,
    profile: "straight-line",
    distanceMeters: null,
    durationSeconds: null,
  };
}

/** Requests a single route from ORS using the given profile. Throws if ORS
 *  returns a non-OK response or no usable route — callers decide how to
 *  handle that (retry with a different profile, or fall back).
 *
 *  `radiuses: [-1, -1]` tells ORS to snap each point to the nearest
 *  routable road/path node regardless of distance, instead of its default
 *  search radius. Without this, pins placed deep inside large, sparsely
 *  road-mapped areas (e.g. the interior of a big campus like IIT Guwahati)
 *  can fall outside the default snap radius and fail with a "could not
 *  find routable point" error. Note -1 means "use the maximum radius the
 *  server allows," not literally unlimited — but that ceiling is large
 *  enough (multiple km) that it's a non-issue for a single campus. */
async function requestRoute(profile, origin, destination) {
  const res = await fetch(`https://api.openrouteservice.org/v2/directions/${profile}/geojson`, {
    method: "POST",
    headers: {
      Authorization: ORS_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      coordinates: [
        [origin.lng, origin.lat],
        [destination.lng, destination.lat],
      ],
      radiuses: [-1, -1],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(`ORS "${profile}" profile responded ${res.status}: ${errBody}`);
  }

  const data = await res.json();
  const feature = data.features?.[0];
  if (!feature) throw new Error(`ORS "${profile}" profile returned no route feature`);

  const path = feature.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  const segment = feature.properties?.segments?.[0];

  return {
    path,
    approximate: false,
    profile,
    distanceMeters: segment?.distance ?? null,
    durationSeconds: segment?.duration ?? null,
  };
}

/** Requests a walking route between two points, preferring OpenRouteService's
 *  dedicated "wheelchair" profile (factors in curb ramps, path surface, and
 *  known barriers from OpenStreetMap data). Falls back through progressively
 *  looser profiles when OSM data can't support the stricter one:
 *
 *    1. wheelchair    — best fit, but needs dense accessibility tagging
 *    2. foot-walking   — denser OSM coverage, still real pedestrian paths
 *    3. driving-car    — last resort for stretches with no pedestrian tags
 *                        at all (e.g. river bridges that are only tagged
 *                        as a road), so the route still snaps to the real
 *                        bridge/road geometry instead of cutting across
 *                        the river in a straight line
 *    4. straight line  — only if ORS is unreachable or unconfigured
 *
 *  The returned `profile` field tells you which tier actually succeeded,
 *  so the UI can be honest about what kind of route it's showing. */
export async function getAccessibleRoute(origin, destination) {
  if (!isRoutingConfigured) {
    return straightLineFallback(origin, destination);
  }

  try {
    return await requestRoute("wheelchair", origin, destination);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("[Rasta] wheelchair profile failed, retrying with foot-walking:", err);
  }

  try {
    return await requestRoute("foot-walking", origin, destination);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("[Rasta] foot-walking profile also failed, retrying with driving-car:", err);
  }

  try {
    return await requestRoute("driving-car", origin, destination);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("[Rasta] driving-car profile also failed, falling back to a straight line:", err);
  }

  return straightLineFallback(origin, destination);
}