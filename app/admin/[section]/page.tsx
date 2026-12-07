import { notFound } from "next/navigation";
import Inquiries from "@/components/admin/inquiries";
import ResourceManager from "@/components/admin/resource-manager";
import { isAdminResource } from "@/lib/adminResources";

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "inquiries") return <Inquiries />;
  if (isAdminResource(section)) return <ResourceManager resource={section} />;
  notFound();
}
