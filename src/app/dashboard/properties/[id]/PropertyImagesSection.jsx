"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PropertyImagesSection({ propertyId }) {
  const [files, setFiles] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  async function fetchImages() {
    setRefreshing(true);
    setError("");
    try {
      const res = await fetch(`/api/properties/${propertyId}/images`);
      const data = await res.json();
      setImages(data.images || []);
    } catch (err) {
      setError("Failed to load images");
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    if (propertyId) {
      fetchImages();
    }
  }, [propertyId]);

  async function handleUpload(e) {
    e.preventDefault();
    if (!files || files.length === 0) return;

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("propertyId", propertyId);
    Array.from(files).forEach((file) => {
      formData.append("images", file);
    });

    const res = await fetch("/api/images/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data?.error || "Upload failed");
    } else {
      await fetchImages();
      setFiles(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }

    setLoading(false);
  }

  async function handleSetPrimary(imageId) {
    setError("");
    try {
      const res = await fetch(`/api/properties/${propertyId}/images`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to set primary image");
      }
      await fetchImages();
    } catch (err) {
      setError(err.message || "Failed to set primary image");
    }
  }

  async function handleDelete(imageId) {
    setError("");
    try {
      const res = await fetch(`/api/properties/${propertyId}/images`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to delete image");
      }
      await fetchImages();
    } catch (err) {
      setError(err.message || "Failed to delete image");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Images</CardTitle>
        <CardDescription>
          Upload new images or manage the gallery for this property.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleUpload} className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="images">Add images</Label>
            <Input
              id="images"
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(e.target.files)}
            />
          </div>
          <Button
            type="submit"
            disabled={loading || !files || files.length === 0}
            className="w-full sm:w-auto"
          >
            {loading ? "Uploading..." : "Upload images"}
          </Button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </form>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {refreshing ? "Refreshing..." : `Total images: ${images.length}`}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="rounded border bg-white shadow-sm overflow-hidden"
            >
              <div className="aspect-video bg-muted">
                <img
                  src={img.url}
                  alt={img.alt || ""}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{img.isPrimary ? "Primary" : "Secondary"}</span>
                  <span className="text-muted-foreground">#{img.id}</span>
                </div>
                <div className="flex gap-2 text-sm">
                  {!img.isPrimary && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSetPrimary(img.id)}
                      className="w-full"
                    >
                      Set primary
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(img.id)}
                    className="w-full"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {images.length === 0 && !refreshing && (
            <p className="text-sm text-muted-foreground col-span-full">
              No images uploaded yet.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
