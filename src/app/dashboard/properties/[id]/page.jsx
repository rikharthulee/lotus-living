import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { PropertyImagesSection } from "./PropertyImagesSection";
import { LogoutButton } from "@/components/LogoutButton";

export const runtime = "nodejs";

const uuidPattern =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export default async function PropertyDetailPage({ params }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const propertyId = params?.id;
  if (!propertyId || typeof propertyId !== "string" || !uuidPattern.test(propertyId)) {
    notFound();
  }

  const property = await prisma.properties.findUnique({
    where: { id: propertyId },
  });

  if (!property) {
    notFound();
  }

  const priceDisplay =
    property.price !== null && property.price !== undefined
      ? property.price.toString()
      : "N/A";

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="text-sm underline">
            ← Back to dashboard
          </Link>
          <Badge variant="secondary">#{property.id}</Badge>
        </div>
        <LogoutButton />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl sm:text-3xl font-heading">
            {property.title}
          </CardTitle>
          <CardDescription>
            {property.location || "No location set"}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="aspect-video w-full rounded border overflow-hidden bg-muted">
              <img
                src={property.image_url}
                alt={property.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
              {property.property_type && (
                <Badge variant="outline">{property.property_type}</Badge>
              )}
              {property.rent_sale && (
                <Badge variant="outline">{property.rent_sale}</Badge>
              )}
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-lg font-semibold">
              {property.currency || "USD"} {priceDisplay}
            </p>
            {property.description && (
              <p className="text-muted-foreground whitespace-pre-line">
                {property.description}
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
              <span>Bedrooms: {property.bedrooms}</span>
              <span>Bathrooms: {property.bathrooms}</span>
              <span>Latitude: {property.latitude ?? "—"}</span>
              <span>Longitude: {property.longitude ?? "—"}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <PropertyImagesSection propertyId={property.id} />
    </section>
  );
}
