import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import ReportBarrier from "./pages/ReportBarrier";
import { ensureAnonymousAuth } from "./lib/firebase";

export default function App() {
  const [uid, setUid] = useState(null);

  useEffect(() => {
    const unsubscribe = ensureAnonymousAuth((user) => {
      setUid(user?.uid || null);
    });
    return unsubscribe;
  }, []);

  return (
    <div className="min-h-screen bg-surface">
      <Header />
      <Routes>
        <Route path="/" element={<Home uid={uid} />} />
        <Route path="/report" element={<ReportBarrier uid={uid} />} />
      </Routes>
    </div>
  );
}
