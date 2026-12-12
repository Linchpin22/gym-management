import { supabase } from "@/lib/supabase";

const BUCKET = "member-photos";
const SIZE = 400;

// Cuts out the chosen square and shrinks it to a small JPEG
export async function compressPhoto(file, area) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This image can't be read. Please choose a JPG or PNG.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(
    bitmap,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    SIZE,
    SIZE,
  );
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not process the photo.")),
      "image/jpeg",
      0.8,
    );
  });
}

// photo: Blob = new photo, null = remove, undefined = unchanged
export async function savePhoto({ gymId, memberId, photo, oldPath }) {
  if (photo === undefined || (photo === null && !oldPath)) return;

  const bucket = supabase.storage.from(BUCKET);
  let path = null;

  if (photo) {
    // New name each time, so an old cached photo is never shown
    path = `${gymId}/${memberId}-${Date.now()}.jpg`;
    const { error } = await bucket.upload(path, photo, {
      contentType: "image/jpeg",
    });
    if (error) throw error;
  }

  const { error } = await supabase
    .from("members")
    .update({ photo_path: path })
    .eq("id", memberId)
    .eq("gym_id", gymId)
    .select("id")
    .single();

  if (error) {
    if (path) await bucket.remove([path]);
    throw error;
  }

  if (oldPath) await bucket.remove([oldPath]);
}

// Adds a temporary photoUrl to every member who has a photo
export async function withPhotoUrls(members) {
  const paths = members.map((m) => m.photo_path).filter(Boolean);
  if (!paths.length) return members;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(paths, 60 * 60 * 12);

  if (error) return members;

  const urls = Object.fromEntries(data.map((d) => [d.path, d.signedUrl]));

  return members.map((m) => ({ ...m, photoUrl: urls[m.photo_path] || null }));
}