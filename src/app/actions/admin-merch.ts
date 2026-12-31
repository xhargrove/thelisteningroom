"use server";

import { revalidatePath } from "next/cache";
import { assertAdminAccess, requireAdminServiceRoleClient } from "@/lib/admin/require-admin";
import { parseDollarsToCents, slugify } from "@/lib/merch/format";
import { getMerchBucketId } from "@/lib/storage/merch-bucket";
import { friendlySupabaseError } from "@/lib/supabase/friendly-error";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service";

type ActionResult = { ok: true; message?: string } | { ok: false; message: string };

const MERCH_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const RESERVED_SLUGS = new Set(["cart", "success"]);

function sanitizeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "image";
  return base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180) || "image.jpg";
}

function revalidateMerch() {
  revalidatePath("/merch");
  revalidatePath("/merch/[slug]", "page");
  revalidatePath("/admin");
  revalidatePath("/admin/merch");
  revalidatePath("/admin/merch/new");
  revalidatePath("/admin/merch/orders");
}

export async function requestMerchImageUploadSlot(formData: FormData) {
  try {
    await assertAdminAccess();
    const filename = String(formData.get("filename") ?? "").trim();
    const size = Number(formData.get("size"));
    const mime = String(formData.get("mime") ?? "").trim();

    if (!filename || !Number.isFinite(size) || size <= 0) {
      return { ok: false as const, message: "Invalid image file." };
    }
    if (size > MERCH_IMAGE_MAX_BYTES) {
      return { ok: false as const, message: "Image must be 10MB or smaller." };
    }
    const mimeOk =
      ALLOWED_MIME.has(mime) ||
      ((mime === "" || mime === "application/octet-stream") && /\.(jpe?g|png|webp)$/i.test(filename));
    if (!mimeOk) {
      return { ok: false as const, message: "Image must be JPG, PNG, or WebP." };
    }

    const bucket = getMerchBucketId();
    const path = `products/${crypto.randomUUID()}/${sanitizeFileName(filename)}`;
    const service = createSupabaseServiceRoleClient();
    const { data, error } = await service.storage.from(bucket).createSignedUploadUrl(path);
    if (error || !data) {
      return {
        ok: false as const,
        message: friendlySupabaseError(
          error?.message,
          "Could not start image upload. Did you run the merch migration (merch-images bucket)?",
        ),
      };
    }
    const {
      data: { publicUrl },
    } = service.storage.from(bucket).getPublicUrl(path);
    return {
      ok: true as const,
      bucket,
      path: data.path,
      token: data.token,
      publicUrl,
    };
  } catch (error) {
    return {
      ok: false as const,
      message:
        error instanceof Error
          ? friendlySupabaseError(error.message, "Could not upload image.")
          : "Could not upload image.",
    };
  }
}

type ParsedVariant = { label: string; stock: number | null };

/** One variant per line: `Label` (unlimited) or `Label, 12` / `Label | 12`. */
function parseVariants(raw: string): ParsedVariant[] | string {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const source = lines.length ? lines : ["One size"];
  const seen = new Set<string>();
  const out: ParsedVariant[] = [];
  for (const line of source) {
    const match = line.match(/^(.*?)(?:\s*[,|]\s*(\d+))?$/);
    const label = (match?.[1] ?? line).trim();
    if (!label) return "Each option needs a label.";
    const key = label.toLowerCase();
    if (seen.has(key)) return `Duplicate option "${label}".`;
    seen.add(key);
    out.push({ label, stock: match?.[2] !== undefined ? Number(match[2]) : null });
  }
  return out;
}

function parseImageUrls(raw: string): string[] | string {
  const urls = new Set<string>();
  for (const part of raw.split(/\r?\n|,/g)) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    try {
      const u = new URL(trimmed);
      if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("bad");
      urls.add(u.toString());
    } catch {
      return `"${trimmed}" is not a valid image URL.`;
    }
  }
  return [...urls];
}

export async function saveProduct(formData: FormData): Promise<ActionResult> {
  try {
    const supabase = await requireAdminServiceRoleClient();

    const id = String(formData.get("id") ?? "").trim() || null;
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return { ok: false, message: "Name is required." };

    const slug = slugify(String(formData.get("slug") ?? "").trim() || name);
    if (!slug) return { ok: false, message: "Could not build a URL slug from that name." };
    if (RESERVED_SLUGS.has(slug)) return { ok: false, message: `"${slug}" is a reserved URL. Pick another.` };

    const priceCents = parseDollarsToCents(String(formData.get("price") ?? ""));
    if (priceCents === null || priceCents < 50) {
      return { ok: false, message: "Enter a price like 25 or 24.99 (minimum $0.50)." };
    }

    const description = String(formData.get("description") ?? "").trim() || null;
    const images = parseImageUrls(String(formData.get("image_urls") ?? ""));
    if (typeof images === "string") return { ok: false, message: images };
    const variants = parseVariants(String(formData.get("variants") ?? ""));
    if (typeof variants === "string") return { ok: false, message: variants };
    const active = formData.get("active") === "on" || formData.get("active") === "true";

    let productId = id;
    if (id) {
      const { error } = await supabase
        .from("products")
        .update({
          name,
          slug,
          description,
          price_cents: priceCents,
          image_urls: images,
          active,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);
      if (error) {
        return {
          ok: false,
          message:
            error.code === "23505"
              ? "Another product already uses that URL slug."
              : friendlySupabaseError(error.message, "Could not save product."),
        };
      }
    } else {
      const { data: last } = await supabase
        .from("products")
        .select("sort_order")
        .order("sort_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      const { data, error } = await supabase
        .from("products")
        .insert({
          name,
          slug,
          description,
          price_cents: priceCents,
          image_urls: images,
          active,
          sort_order: (last?.sort_order ?? 0) + 1,
        })
        .select("id")
        .single();
      if (error || !data) {
        return {
          ok: false,
          message:
            error?.code === "23505"
              ? "Another product already uses that URL slug."
              : friendlySupabaseError(error?.message, "Could not create product. Did you run the merch migration?"),
        };
      }
      productId = data.id;
    }

    // Reconcile variants by label.
    const { data: existing } = await supabase
      .from("product_variants")
      .select("id, label")
      .eq("product_id", productId as string);
    const existingByLabel = new Map((existing ?? []).map((v) => [v.label.toLowerCase(), v.id]));
    const keep = new Set<string>();

    for (const [index, variant] of variants.entries()) {
      const existingId = existingByLabel.get(variant.label.toLowerCase());
      if (existingId) {
        keep.add(existingId);
        const { error } = await supabase
          .from("product_variants")
          .update({ label: variant.label, stock_quantity: variant.stock, sort_order: index })
          .eq("id", existingId);
        if (error) return { ok: false, message: friendlySupabaseError(error.message, "Could not save options.") };
      } else {
        const { error } = await supabase.from("product_variants").insert({
          product_id: productId as string,
          label: variant.label,
          stock_quantity: variant.stock,
          sort_order: index,
        });
        if (error) return { ok: false, message: friendlySupabaseError(error.message, "Could not save options.") };
      }
    }
    const removeIds = (existing ?? []).map((v) => v.id).filter((vid) => !keep.has(vid));
    if (removeIds.length) {
      await supabase.from("product_variants").delete().in("id", removeIds);
    }

    revalidateMerch();
    return { ok: true, message: id ? "Product saved." : "Product created." };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not save product." };
  }
}

export async function setProductActive(productId: string, active: boolean): Promise<ActionResult> {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { error } = await supabase
      .from("products")
      .update({ active, updated_at: new Date().toISOString() })
      .eq("id", productId);
    if (error) return { ok: false, message: friendlySupabaseError(error.message, "Could not update product.") };
    revalidateMerch();
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not update product." };
  }
}

export async function deleteProduct(productId: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (error) return { ok: false, message: friendlySupabaseError(error.message, "Could not delete product.") };
    revalidateMerch();
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not delete product." };
  }
}

/** Swap sort position with the neighbor above/below. */
export async function moveProduct(productId: string, direction: "up" | "down"): Promise<ActionResult> {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { data } = await supabase
      .from("products")
      .select("id, sort_order, created_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    const list = data ?? [];
    const index = list.findIndex((p) => p.id === productId);
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || swapIndex < 0 || swapIndex >= list.length) return { ok: true };

    // Re-number to avoid ties, then swap.
    const reordered = [...list];
    [reordered[index], reordered[swapIndex]] = [reordered[swapIndex], reordered[index]];
    for (const [position, product] of reordered.entries()) {
      if (product.sort_order !== position) {
        await supabase.from("products").update({ sort_order: position }).eq("id", product.id);
      }
    }
    revalidateMerch();
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not reorder." };
  }
}

export async function setOrderFulfilled(orderId: string, fulfilled: boolean): Promise<ActionResult> {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const { error } = await supabase
      .from("orders")
      .update({
        status: fulfilled ? "fulfilled" : "paid",
        fulfilled_at: fulfilled ? new Date().toISOString() : null,
      })
      .eq("id", orderId);
    if (error) return { ok: false, message: friendlySupabaseError(error.message, "Could not update order.") };
    revalidatePath("/admin");
    revalidatePath("/admin/merch");
    revalidatePath("/admin/merch/orders");
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not update order." };
  }
}
