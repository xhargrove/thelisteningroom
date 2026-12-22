"use client";

import QRCode from "qrcode";
import { useEffect, useMemo, useState } from "react";
import { sanitizeSignupSource } from "@/lib/email-signup/source";

const PRESETS = [
  "flyer",
  "venue-door",
  "event-night",
  "instagram",
  "business-card",
  "table-tent",
];

function triggerDownload(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function QrGenerator({ siteUrl }: { siteUrl: string }) {
  const [label, setLabel] = useState("flyer");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const source = useMemo(() => sanitizeSignupSource(label), [label]);
  const joinUrl = useMemo(
    () => (source ? `${siteUrl}/join?src=${encodeURIComponent(source)}` : `${siteUrl}/join`),
    [siteUrl, source],
  );

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(joinUrl, {
      errorCorrectionLevel: "H",
      margin: 4,
      width: 512,
      color: { dark: "#000000", light: "#ffffff" },
    })
      .then((url) => {
        if (!cancelled) setPreviewUrl(url);
      })
      .catch(() => {
        if (!cancelled) setPreviewUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [joinUrl]);

  const fileBase = `tlx-signup-${source ?? "general"}`;

  async function downloadPng() {
    const url = await QRCode.toDataURL(joinUrl, {
      errorCorrectionLevel: "H",
      margin: 4,
      width: 1600,
      color: { dark: "#000000", light: "#ffffff" },
    });
    triggerDownload(url, `${fileBase}.png`);
  }

  async function downloadSvg() {
    const svg = await QRCode.toString(joinUrl, {
      type: "svg",
      errorCorrectionLevel: "H",
      margin: 4,
      color: { dark: "#000000", light: "#ffffff" },
    });
    const blobUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    triggerDownload(blobUrl, `${fileBase}.svg`);
    URL.revokeObjectURL(blobUrl);
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-5">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-zinc-400">Source tag (where this QR will live)</span>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={60}
            placeholder="e.g. flyer-may, venue-door"
            className="ui-input px-3 py-2 text-sm"
          />
          <span className="text-xs text-zinc-500">
            Saved with every signup that comes from this code. Letters, numbers, dashes only.
          </span>
        </label>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setLabel(p)}
              className="rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 transition hover:border-white/30 hover:text-white"
            >
              {p}
            </button>
          ))}
        </div>

        <div>
          <p className="text-xs text-zinc-400">Encoded link</p>
          <p className="mt-1 break-all rounded-lg border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs text-zinc-300">
            {joinUrl}
          </p>
          <button type="button" onClick={copyUrl} className="ui-btn-ghost mt-2 px-3 py-1.5 text-xs">
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={downloadPng} className="ui-btn-primary px-4 py-2 text-sm">
            Download PNG
          </button>
          <button type="button" onClick={downloadSvg} className="ui-btn-ghost px-4 py-2 text-sm">
            Download SVG
          </button>
        </div>

        <p className="text-xs leading-relaxed text-zinc-500">
          Print on a light background at least 1 inch (2.5 cm) wide. SVG is best for large print.
          The code only contains the link, so printed codes keep working if the page changes.
        </p>
      </div>

      <div className="flex items-center justify-center">
        <div className="rounded-2xl bg-white p-3 shadow-xl">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={`QR code for ${joinUrl}`} className="h-72 w-72" />
          ) : (
            <div className="flex h-72 w-72 items-center justify-center text-sm text-zinc-500">
              Generating…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
