"use client";

import { useState, useTransition } from "react";
import { requestMerchImageUploadSlot, saveProduct } from "@/app/actions/admin-merch";
import { centsToDollarString } from "@/lib/merch/format";
import { uploadPhotoToSignedUrl } from "@/lib/photos/photo-upload";

export type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  images: string[];
  active: boolean;
  variants: { label: string; stock: number | null }[];
};

export function variantsToText(variants: AdminProduct["variants"]): string {
  return variants.map((v) => (v.stock === null ? v.label : `${v.label}, ${v.stock}`)).join("\n");
}

export function MerchProductForm({
  product,
  onDone,
}: {
  product?: AdminProduct;
  onDone?: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  return (
    <form
      className="panel-subtle p-4 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const payload = new FormData(form);
        setMessage(null);
        setIsError(false);

        startTransition(async () => {
          const urls = String(payload.get("image_urls") ?? "")
            .split(/\r?\n|,/g)
            .map((u) => u.trim())
            .filter(Boolean);

          const input = form.elements.namedItem("image_files") as HTMLInputElement | null;
          const files = input?.files ? Array.from(input.files) : [];
          for (const file of files) {
            const fd = new FormData();
            fd.set("filename", file.name);
            fd.set("size", String(file.size));
            fd.set("mime", file.type || "application/octet-stream");
            const slot = await requestMerchImageUploadSlot(fd);
            if (!slot.ok) {
              setMessage(slot.message);
              setIsError(true);
              return;
            }
            try {
              await uploadPhotoToSignedUrl({
                bucket: slot.bucket,
                path: slot.path,
                token: slot.token,
                file,
                contentType: file.type || "application/octet-stream",
              });
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "Could not upload image.");
              setIsError(true);
              return;
            }
            urls.push(slot.publicUrl);
          }
          payload.set("image_urls", urls.join("\n"));
          payload.delete("image_files");

          const result = await saveProduct(payload);
          if (result.ok) {
            setMessage(result.message ?? "Saved.");
            setIsError(false);
            if (!product) form.reset();
            if (input) input.value = "";
            onDone?.();
            return;
          }
          setMessage(result.message);
          setIsError(true);
        });
      }}
    >
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-300">
        {product ? "Edit product" : "Add product"}
      </h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-zinc-400">Name</span>
          <input
            name="name"
            required
            defaultValue={product?.name}
            disabled={pending}
            className="ui-input px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-zinc-400">Price (USD)</span>
          <input
            name="price"
            required
            inputMode="decimal"
            placeholder="25.00"
            defaultValue={product ? centsToDollarString(product.priceCents) : ""}
            disabled={pending}
            className="ui-input px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs text-zinc-400">URL slug (optional, auto from name)</span>
          <input
            name="slug"
            defaultValue={product?.slug}
            disabled={pending}
            placeholder="logo-tee"
            className="ui-input px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs text-zinc-400">Description</span>
          <textarea
            name="description"
            rows={3}
            defaultValue={product?.description ?? ""}
            disabled={pending}
            className="ui-input px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs text-zinc-400">
            Sizes / options — one per line. Add stock after a comma (e.g. <code>M, 12</code>); leave off
            for unlimited. Blank = &quot;One size&quot;.
          </span>
          <textarea
            name="variants"
            rows={4}
            defaultValue={product ? variantsToText(product.variants) : "S, 10\nM, 10\nL, 10\nXL, 10"}
            disabled={pending}
            className="ui-input font-mono px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs text-zinc-400">Image URLs (one per line; first is the cover)</span>
          <textarea
            name="image_urls"
            rows={3}
            defaultValue={product?.images.join("\n") ?? ""}
            disabled={pending}
            className="ui-input font-mono px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs text-zinc-400">Or upload images (JPG/PNG/WebP, 10MB max each)</span>
          <input
            type="file"
            name="image_files"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={pending}
            className="text-sm text-zinc-200 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-zinc-900"
          />
        </label>
      </div>

      <label className="mt-3 inline-flex items-center gap-2 text-sm text-zinc-300">
        <input
          type="checkbox"
          name="active"
          defaultChecked={product ? product.active : false}
          disabled={pending}
          className="h-4 w-4 rounded border-white/20 bg-white/[0.04]"
        />
        Published (visible in the shop)
      </label>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button type="submit" disabled={pending} className="ui-btn-primary">
          {pending ? "Saving..." : product ? "Save product" : "Add product"}
        </button>
        {message ? (
          <p className={`text-sm ${isError ? "text-red-300" : "text-emerald-300"}`}>{message}</p>
        ) : null}
      </div>
    </form>
  );
}
