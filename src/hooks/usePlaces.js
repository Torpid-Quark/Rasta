import { useEffect, useState, useRef } from "react";
import {
  collection,
  onSnapshot,
  getDocs,
  writeBatch,
  doc,
  updateDoc,
  increment,
  arrayUnion,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "../lib/firebase";
import { seedPlaces } from "../lib/seedData";

/** Loads places from Firestore, auto-seeding the collection on first run.
 *  Falls back to in-memory seed data if Firebase isn't configured yet,
 *  so the UI is fully explorable before you plug in a real backend. */
export function usePlaces() {
  const [places, setPlaces] = useState(
    isFirebaseConfigured ? [] : seedPlaces.map((p, i) => ({ id: `local-${i}`, ...p }))
  );
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const seeded = useRef(false);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const placesRef = collection(db, "places");

    async function seedIfEmpty() {
      if (seeded.current) return;
      seeded.current = true;
      const snap = await getDocs(placesRef);
      if (snap.empty) {
        const batch = writeBatch(db);
        seedPlaces.forEach((place) => {
          const ref = doc(placesRef);
          batch.set(ref, place);
        });
        await batch.commit();
      }
    }

    seedIfEmpty();

    const unsubscribe = onSnapshot(placesRef, (snap) => {
      setPlaces(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  async function verifyPlace(placeId, uid) {
    if (!isFirebaseConfigured) {
      setPlaces((prev) =>
        prev.map((p) =>
          p.id === placeId ? { ...p, verifiedCount: (p.verifiedCount || 0) + 1, status: "verified" } : p
        )
      );
      return;
    }
    const ref = doc(db, "places", placeId);
    await updateDoc(ref, {
      verifiedCount: increment(1),
      verifiedBy: arrayUnion(uid || "anonymous"),
      status: "verified",
    });
  }

  return { places, loading, verifyPlace };
}
