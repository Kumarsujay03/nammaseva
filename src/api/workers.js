import { getSupabase } from "./supabase";
import { AppError } from "../lib/errors";

const WORKER_FIELDS = "id,name,phone,profession,skills,experience,service_areas,description,languages,working_hours,consultation_fee,photo_path,published_contact,status,availability_status,verified,created_at";
const OWN_WORKER_FIELDS = `user_id,${WORKER_FIELDS}`;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export const ADMIN_STATUSES = ["approved", "suspended", "rejected"];

function throwOnError(error) {
  if (error) throw new Error(error.message || "The directory request failed.");
}

async function signedPhotoUrl(path) {
  if (!path) return "";
  const { data, error } = await getSupabase().storage.from("worker-photos").createSignedUrl(path, 3600);
  if (error) return "";
  return data?.signedUrl || "";
}

async function addPhotoUrls(workers) {
  return Promise.all(workers.map(async (worker) => ({ ...worker, photo: await signedPhotoUrl(worker.photo_path) })));
}

function toWorker(worker) {
  return {
    id: worker.id,
    name: worker.name,
    phone: worker.phone,
    profession: worker.profession,
    skills: worker.skills || [],
    experience: worker.experience,
    serviceAreas: worker.service_areas || [],
    description: worker.description,
    languages: worker.languages || [],
    workingHours: worker.working_hours || "",
    consultationFee: worker.consultation_fee == null ? null : Number(worker.consultation_fee),
    photo: "",
    publishedContact: worker.published_contact,
    status: worker.status,
    availabilityStatus: worker.availability_status || "available",
    verified: worker.verified,
    createdAt: worker.created_at,
    photo_path: worker.photo_path,
  };
}

export async function getWorkers() {
  const { data, error } = await getSupabase()
    .from("workers")
    .select(WORKER_FIELDS)
    .eq("status", "approved")
    .order("created_at", { ascending: false });
  throwOnError(error);
  return addPhotoUrls((data || []).map(toWorker));
}

export async function getWorker(id) {
  const { data, error } = await getSupabase()
    .from("workers")
    .select(WORKER_FIELDS)
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();
  throwOnError(error);
  if (!data) throw new AppError("workerNotFound", "Worker profile not found.");
  return (await addPhotoUrls([toWorker(data)]))[0];
}

export async function getReviews() {
  const { data, error } = await getSupabase()
    .from("reviews")
    .select("id,worker_id,rating,text,customer_name,created_at,status")
    .eq("status", "approved");
  throwOnError(error);
  return (data || []).map((review) => ({
    id: review.id,
    workerId: review.worker_id,
    rating: review.rating,
    text: review.text,
    customerName: review.customer_name,
    createdAt: review.created_at,
    status: review.status,
  }));
}

export async function createWorker(worker, photo, turnstileToken) {
  const { data: { session } } = await getSupabase().auth.getSession();
  if (!session?.access_token) throw new AppError("registerSignInFirst", "Please sign in before registering.");
  if (import.meta.env.PROD) {
    const photoData = photo ? await fileToPayload(photo) : null;
    const response = await fetch("/api/register-worker", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ worker, photo: photoData, turnstileToken }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Registration could not be submitted.");
    return result;
  }

  throw new AppError("registerLocalOnly", "Run the app with `vercel dev` to test registration locally.");
}

function fileToPayload(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.split(",")[1];
      if (!base64) {
        reject(new AppError("photoUnreadable", "The selected photo could not be read."));
        return;
      }
      resolve({ name: file.name, type: file.type, base64 });
    };
    reader.onerror = () => reject(new AppError("photoUnreadable", "The selected photo could not be read."));
    reader.readAsDataURL(file);
  });
}

// ---- The signed-in worker's own profile --------------------------------

export async function getOwnWorker(userId) {
  const { data, error } = await getSupabase()
    .from("workers")
    .select(OWN_WORKER_FIELDS)
    .eq("user_id", userId)
    .maybeSingle();
  throwOnError(error);
  if (!data) return null;
  return { ...data, photoUrl: await signedPhotoUrl(data.photo_path) };
}

export async function getOwnWorkerReviews(workerId) {
  const { data, error } = await getSupabase()
    .from("reviews")
    .select("id,rating,text,created_at")
    .eq("worker_id", workerId)
    .eq("status", "approved")
    .order("created_at", { ascending: false });
  throwOnError(error);
  return data || [];
}

export function photoProblem(photo) {
  if (!photo) return "";
  if (photo.size > MAX_PHOTO_BYTES) return "photoTooLarge";
  if (!PHOTO_TYPES.includes(photo.type)) return "invalidPhoto";
  return "";
}

function splitList(value) {
  const text = Array.isArray(value) ? value.join(",") : String(value ?? "");
  return text.split(",").map((part) => part.trim()).filter(Boolean);
}

// Checks the dashboard form. Returns { errors, updates }: errors maps a field
// to a translation key; updates is the row to send when errors is empty.
export function buildWorkerUpdates(form) {
  const errors = {};
  const name = String(form.name ?? "").trim();
  const profession = String(form.profession ?? "").trim();
  const experience = parseExperience(form.experience);
  const consultationFee = parseVisitFee(form.consultation_fee);
  const serviceAreas = splitList(form.service_areas);
  const languages = splitList(form.languages);
  const description = String(form.description ?? "").trim();

  if (!name) errors.name = "required";
  if (!String(form.phone ?? "").trim()) errors.phone = "required";
  else if (!isValidIndianMobile(form.phone)) errors.phone = "invalidPhone";
  if (!profession) errors.profession = "required";
  if (String(form.experience ?? "").trim() === "") errors.experience = "required";
  else if (Number.isNaN(experience)) errors.experience = "invalidExperience";
  if (!serviceAreas.length) errors.service_areas = "requiredList";
  if (!languages.length) errors.languages = "requiredList";
  if (!description) errors.description = "required";
  if (Number.isNaN(consultationFee)) errors.consultation_fee = "invalidVisitFee";

  return {
    errors,
    updates: {
      name,
      phone: normalizeMobile(form.phone),
      profession,
      experience,
      service_areas: serviceAreas,
      skills: splitList(form.skills),
      languages,
      working_hours: String(form.working_hours ?? "").trim(),
      consultation_fee: consultationFee,
      description,
    },
  };
}

export async function saveOwnWorker(worker, updates, photo) {
  const supabase = getSupabase();
  const row = { ...updates };
  if (photo) {
    const problem = photoProblem(photo);
    if (problem) throw new AppError(problem, "Choose a JPEG, PNG or WebP photo smaller than 2 MB.");
    const extension = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
    const path = `${worker.id}/profile.${extension}`;
    const { error: uploadError } = await supabase.storage.from("worker-photos").upload(path, photo, { upsert: true, contentType: photo.type });
    throwOnError(uploadError);
    row.photo_path = path;
  }
  const { error } = await supabase.from("workers").update(row).eq("id", worker.id);
  throwOnError(error);
  if (photo && worker.photo_path && worker.photo_path !== row.photo_path) {
    // A leftover old photo is harmless; the profile already points at the new one.
    await supabase.storage.from("worker-photos").remove([worker.photo_path]).catch(() => {});
  }
}

export async function deleteOwnWorker(worker) {
  const supabase = getSupabase();
  if (worker.photo_path) {
    const { error: photoError } = await supabase.storage.from("worker-photos").remove([worker.photo_path]);
    throwOnError(photoError);
  }
  const { error } = await supabase.from("workers").delete().eq("id", worker.id);
  throwOnError(error);
}

export async function setOwnAvailability(workerId, availabilityStatus) {
  const { data, error } = await getSupabase()
    .from("workers")
    .update({ availability_status: availabilityStatus })
    .eq("id", workerId)
    .select("availability_status")
    .single();
  throwOnError(error);
  return data.availability_status;
}

// ---- Owner tools ----------------------------------------------------------

export async function getAdminWorkers() {
  const supabase = getSupabase();
  const { data: isAdmin, error: roleError } = await supabase.rpc("is_admin");
  throwOnError(roleError);
  if (!isAdmin) throw new AppError("adminNotOwner", "This account is not an owner account.", "not_admin");
  const { data, error } = await supabase
    .from("workers")
    .select(WORKER_FIELDS)
    .order("created_at", { ascending: false });
  throwOnError(error);
  return addPhotoUrls((data || []).map(toWorker));
}

export async function setWorkerStatus(id, status) {
  if (!ADMIN_STATUSES.includes(status)) throw new AppError("adminActionFailed", "Invalid status.");
  const { data, error } = await getSupabase()
    .from("workers")
    .update({ status })
    .eq("id", id)
    .select("id,status")
    .maybeSingle();
  throwOnError(error);
  if (!data) throw new AppError("adminActionFailed", "This profile is unavailable.");
  return data;
}

export async function setWorkerVerified(id, verified) {
  const { data, error } = await getSupabase()
    .from("workers")
    .update({ verified: Boolean(verified) })
    .eq("id", id)
    .select("id,verified")
    .maybeSingle();
  throwOnError(error);
  if (!data) throw new AppError("adminActionFailed", "This profile is unavailable.");
  return data;
}

// ---- Shared helpers -------------------------------------------------------

// Accepts 98765 43210, +91 98765 43210, 91-98765-43210 and 098765 43210.
export function isValidIndianMobile(phone) {
  const text = String(phone ?? "").trim();
  if (!/^\+?[\d\s().-]+$/.test(text)) return false;
  return /^(?:91|0)?[6-9]\d{9}$/.test(text.replace(/\D/g, ""));
}

export function normalizeMobile(phone) {
  return String(phone ?? "").replace(/\D/g, "").slice(-10);
}

// Empty means "no visit fee": it stays null. Returns NaN when the value is not
// a valid fee from 0 to 5,00,000 with at most two decimals.
export function parseVisitFee(value) {
  if (value == null || String(value).trim() === "") return null;
  const fee = Number(value);
  if (!Number.isFinite(fee) || fee < 0 || fee > 500000 || Math.abs(Math.round(fee * 100) - fee * 100) > 1e-6) return Number.NaN;
  return fee;
}

// A whole number of years from 0 to 80, otherwise NaN.
export function parseExperience(value) {
  if (value == null || String(value).trim() === "") return Number.NaN;
  const years = Number(value);
  return Number.isInteger(years) && years >= 0 && years <= 80 ? years : Number.NaN;
}

export function averageRating(reviews, workerId) {
  const approved = reviews.filter(
    (review) => String(review.workerId) === String(workerId) &&
      review.status === "approved" &&
      Number(review.rating) >= 1 &&
      Number(review.rating) <= 5
  );
  if (!approved.length) return null;
  const average = approved.reduce((total, review) => total + Number(review.rating || 0), 0) / approved.length;
  return { average: Math.round(average * 10) / 10, count: approved.length };
}
