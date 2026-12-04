import { cacheLife, cacheTag } from "next/cache";
import { API, apiHeaders } from "@/lib/backend";


export type FormField = {
  id: string;
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "number" | "textarea" | "select" | "country" | "radio" | "checkboxes" | "checkbox" | "date" | "hidden";
  required?: boolean;
  placeholder?: string;
  help?: string;
  width?: "full" | "half";
  options?: { value: string; label: string }[];
  prefill?: string;
  future_only?: boolean;
};

export type FormDefinition = {
  name: string;
  slug: string;
  description: string | null;
  fields: FormField[];
  settings: { submit_label: string; success_title: string; success_message: string; turnstile_site_key: string | null; honeypot: string };
};

/** Form definition managed in the admin (Forms). Returns null if the form is off or the API is unreachable. */
export async function getForm(slug: string): Promise<FormDefinition | null> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "forms");
  try {
    const res = await fetch(`${API}/api/forms/${encodeURIComponent(slug)}`, { headers: apiHeaders() });
    if (!res.ok) return null;
    const form = (await res.json()).data as FormDefinition;
    form.fields = Object.values(form.fields); // the admin stores a list; tolerate keyed objects
    return form;
  } catch {
    return null;
  }
}
