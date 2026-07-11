import { redirect } from "next/navigation";

export default async function LibraryGameRedirectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/library?game=${id}`);
}
