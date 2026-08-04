import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  increment,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "../lib/firebase";
import { uploadToCloudinary } from "../lib/cloudinary";

export function useReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snap) => {
      setReports(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  async function addReport({ category, description, lat, lng, photoFile, uid }) {
    if (!isFirebaseConfigured) {
      const localReport = {
        id: `local-${Date.now()}`,
        category,
        description,
        lat,
        lng,
        status: "reported",
        confirmCount: 0,
        createdAt: new Date().toISOString(),
        photoUrl: null,
      };
      setReports((prev) => [localReport, ...prev]);
      return localReport;
    }

    let photoUrl = null;
    if (photoFile) {
      photoUrl = await uploadToCloudinary(photoFile);
    }

    const docRef = await addDoc(collection(db, "reports"), {
      category,
      description,
      lat,
      lng,
      status: "reported",
      confirmCount: 0,
      reportedBy: uid || "anonymous",
      photoUrl,
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id };
  }

  async function confirmReport(reportId) {
    if (!isFirebaseConfigured) {
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? { ...r, confirmCount: (r.confirmCount || 0) + 1, status: "confirmed" }
            : r
        )
      );
      return;
    }
    const ref = doc(db, "reports", reportId);
    await updateDoc(ref, { confirmCount: increment(1), status: "confirmed" });
  }

  return { reports, loading, addReport, confirmReport };
}
