import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, MapPin, Loader2, CircleCheck } from "lucide-react";
import { useReports } from "../hooks/useReports";
import { BARRIER_CATEGORIES } from "../lib/seedData";

export default function ReportBarrier({ uid }) {
  const navigate = useNavigate();
  const { addReport } = useReports();

  const [category, setCategory] = useState(BARRIER_CATEGORIES[0].id);
  const [description, setDescription] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function captureCurrentLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 6000 }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!location) {
      captureCurrentLocation();
      return;
    }
    setSubmitting(true);
    await addReport({
      category,
      description,
      lat: location.lat,
      lng: location.lng,
      photoFile,
      uid,
    });
    setSubmitting(false);
    setSubmitted(true);
    setTimeout(() => navigate("/"), 1800);
  }

  if (submitted) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
        <CircleCheck size={40} className="text-verified" />
        <p className="font-display text-lg font-semibold text-ink">Report submitted</p>
        <p className="text-sm text-subtle">
          Thanks for flagging this \u2014 it now shows on the map for everyone, and helps improve future routes.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6 sm:px-6">
      <h1 className="font-display text-xl font-semibold text-ink">What did you find?</h1>
      <p className="mt-1 text-sm text-subtle">
        A quick report helps every wheelchair user who visits this place after you.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <fieldset>
          <legend className="text-xs font-semibold uppercase tracking-wide text-subtle">Barrier type</legend>
          <div className="mt-2 space-y-2">
            {BARRIER_CATEGORIES.map((c) => (
              <label
                key={c.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl2 border p-3 text-sm transition ${
                  category === c.id ? "border-primary bg-primary/5" : "border-border bg-card"
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value={c.id}
                  checked={category === c.id}
                  onChange={() => setCategory(c.id)}
                  className="accent-primary"
                />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-subtle">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="e.g. Ramp is blocked by parked bikes most mornings"
            className="mt-2 w-full rounded-xl2 border border-border bg-card p-3 text-sm text-ink placeholder:text-subtle focus:border-primary"
          />
        </label>

        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-subtle">Location</span>
          <button
            type="button"
            onClick={captureCurrentLocation}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl2 border border-dashed border-border py-3 text-sm font-medium text-primary hover:bg-primary/5"
          >
            {locating ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
            {location ? "Location captured \u2014 tap to refresh" : locating ? "Getting location\u2026" : "Use my current location"}
          </button>
        </div>

        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-subtle">Photo (optional)</span>
          <div className="mt-2 flex items-center gap-3">
            <label className="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center rounded-xl2 border border-dashed border-border bg-surface text-subtle hover:border-primary">
              <Camera size={20} />
              <input type="file" accept="image/*" capture="environment" onChange={handlePhotoChange} className="hidden" />
            </label>
            {photoPreview && (
              <img src={photoPreview} alt="Selected barrier preview" className="h-20 w-20 rounded-xl2 object-cover" />
            )}
          </div>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-barrier py-3 text-sm font-semibold text-white transition hover:bg-barrier/90 disabled:opacity-60"
        >
          {submitting ? "Submitting\u2026" : location ? "Submit Report" : "Capture location to submit"}
        </button>
      </form>
    </div>
  );
}
