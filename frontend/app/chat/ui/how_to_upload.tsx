"use client";

import { useState } from "react";

const TINY_PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function tinyPngBytes(): Uint8Array {
  return Uint8Array.from(atob(TINY_PNG_B64), (c) => c.charCodeAt(0));
}

// Each sample targets one specific server check.
const SAMPLES: { label: string; make: () => File }[] = [
  {
    label: "Valid PNG",
    make: () => new File([tinyPngBytes()], "tiny.png", { type: "image/png" }),
  },
  {
    label: "Over 1 MB",
    make: () =>
      new File([new Uint8Array(1.5 * 1024 * 1024)], "big.png", { type: "image/png" }),
  },
  {
    label: "Text named .png",
    make: () => new File(["definitely not an image"], "fake.png", { type: "image/png" }),
  },
  {
    label: "PNG named .jpg",
    make: () => new File([tinyPngBytes()], "photo.jpg", { type: "image/jpeg" }),
  },
  {
    label: "Empty file",
    make: () => new File([], "empty.png", { type: "image/png" }),
  },
];

export default function UploadDemo() {
  const [file, setFile] = useState<File | null>(null);
  const [receiverId, setReceiverId] = useState("");

  async function send() {
    if (file === null) return;

    const form = new FormData();
    form.append("file", file);
    
    const res = await fetch(`http://localhost:8080/upload-pharmacy-picture`, { method: "POST", body: form, credentials: "include" });
    if (!res.ok) {
        const body = await res.json();
        const detail = body?.detail ?? "No detail provided"; 
        console.error(`Server returned ${res.status} ${res.statusText}:`, detail, body);
    }
    else
    {
        const body = await res.json();
        console.log("Server response:", body);
    }
  }


  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6 text-sm text-stone-900">

      <div className="space-y-4 rounded-lg bg-white p-4 ring-1 ring-stone-200">
        <div>
          <p className="font-medium">Or a generated sample</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  const f = s.make();
                  setFile(f);
                }}
                className="rounded-md bg-stone-100 px-3 py-1.5 hover:bg-stone-200 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={send}
            className="rounded-md bg-teal-800 px-4 py-2 font-medium text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
          >
            Send
          </button>
        </div>
      </div>

      <section aria-label="Results" className="space-y-4">
        
      </section>
    </div>
  );
}