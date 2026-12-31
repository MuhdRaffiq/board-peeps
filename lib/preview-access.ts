import { getAdminSession } from "@/lib/get-session";

/** The 3D turn stays private until the publisher agrees. Until PREVIEW_PUBLIC
 * is "true", only a logged-in organizer can open it. */
export async function canSeePreview(): Promise<boolean> {
  if (process.env.PREVIEW_PUBLIC === "true") return true;
  return (await getAdminSession()) !== null;
}
