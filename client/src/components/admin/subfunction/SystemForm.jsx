import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import SystemCard from "@/components/SystemCard";
import CreatableCombobox from "@/components/CreatableCombobox";
import IconPicker from "./IconPicker";
import { apiErrors, useCreateCategory, useCreateIcon } from "../hooks/useSystemAdmin";

const DEFAULT_COLOR = "#1F2A45";
const first = (v) => (Array.isArray(v) ? v[0] : v);
const prettify = (key) => key.replace(/([a-z0-9])([A-Z])/g, "$1 $2");

function Field({ label, htmlFor, error, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive-text">{first(error)}</p>}
    </div>
  );
}

/**
 * Used for BOTH add and edit.
 *
 * system         existing system to edit, or undefined/{} for a new one
 * onSubmit       async (payload) => void; must THROW on failure so errors show here
 * nextSortOrder  sort_order used for new systems
 */
export default function SystemForm({
  system,
  categories,
  icons,
  nextSortOrder,
  onSubmit,
  onCancel,
}) {
  const isEdit = Boolean(system?.id);
  const createCategory = useCreateCategory();
  const createIcon = useCreateIcon();

  const [form, setForm] = useState({
    name: system?.name ?? "",
    acronym: system?.acronym ?? "",
    description: system?.description ?? "",
    url: system?.url ?? "",
    category_id: system?.category_id ?? null,
    is_active: system?.is_active ?? true,
  });

  // `touched` stays false until the admin changes the icon or colour. Untouched edits
  // keep the existing icon_id (including legacy inline-SVG icons).
  const [icon, setIcon] = useState({
    icon_id: system?.icon_id ?? null,
    icon_key: system?.icon?.icon_key ?? "",
    color: system?.icon?.color ?? DEFAULT_COLOR,
    touched: false,
  });

  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({ fields: {}, message: "" });

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  async function resolveIconId() {
    if (!icon.touched) return icon.icon_id;
    if (!icon.icon_key) return icon.icon_id;

    // Reuse an identical icon if one already exists, otherwise create it now.
    const match = icons.find(
      (i) => i.icon_key === icon.icon_key && i.color?.toLowerCase() === icon.color.toLowerCase()
    );
    if (match) return match.id;

    const created = await createIcon.mutateAsync({
      name: prettify(icon.icon_key),
      icon_key: icon.icon_key,
      color: icon.color,
    });
    return created.id;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const normalizedName = form.name.trim();
    const normalizedDescription = form.description.trim();
    let validUrl = false;
    try {
      const parsedUrl = new URL(form.url.trim());
      validUrl = ["http:", "https:"].includes(parsedUrl.protocol);
    } catch {
      validUrl = false;
    }
    const clientErrors = {};
    if (!normalizedName || normalizedName.length > 255) clientErrors.name = ["Name is required and must be at most 255 characters."];
    if (!normalizedDescription || normalizedDescription.length > 2000) clientErrors.description = ["Description is required and must be at most 2000 characters."];
    if (!validUrl || form.url.length > 2048) clientErrors.url = ["Enter a valid HTTP or HTTPS URL."];
    if (!form.category_id) clientErrors.category_id = ["Select a category."];
    if (!icon.icon_id && !icon.icon_key) clientErrors.icon_id = ["Select an icon."];
    if (Object.keys(clientErrors).length) {
      setErrors({ fields: clientErrors, message: "Check the highlighted fields." });
      return;
    }
    setBusy(true);
    setErrors({ fields: {}, message: "" });
    try {
      const icon_id = await resolveIconId();
      await onSubmit({
        ...form,
        acronym: form.acronym.trim() || null,
        icon_id,
        sort_order: system?.sort_order ?? nextSortOrder,
      });
    } catch (err) {
      setErrors(apiErrors(err));
    } finally {
      setBusy(false);
    }
  }

  const previewSystem = {
    name: form.name || "System name",
    acronym: form.acronym,
    description: form.description || "A short description of the system appears here.",
    url: form.url,
    category: categories.find((c) => c.id === form.category_id)?.name ?? "",
    icon: {
      icon_key: icon.icon_key || null,
      color: icon.color,
    },
  };

  const f = errors.fields;

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-4">
        {errors.message && (
          <div
            role="alert"
            className="rounded-lg border border-destructive-border bg-destructive-soft px-3 py-2 text-sm font-medium text-destructive-text"
          >
            {errors.message}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <Field label="Name" htmlFor="sys-name" error={f.name}>
            <Input id="sys-name" value={form.name} onChange={(e) => set("name")(e.target.value)} required maxLength={255} />
          </Field>
          <Field label="Acronym" htmlFor="sys-acronym" error={f.acronym}>
            <Input
              id="sys-acronym"
              value={form.acronym}
              onChange={(e) => set("acronym")(e.target.value)}
              maxLength={12}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" htmlFor="sys-category" error={f.category_id}>
            <CreatableCombobox
              id="sys-category"
              placeholder="Select or create a category"
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
              value={form.category_id}
              onChange={set("category_id")}
              onCreate={async (name) => {
                try {
                  const c = await createCategory.mutateAsync(name);
                  toast.success(`Category "${c.name}" created.`);
                  return { value: c.id, label: c.name };
                } catch (err) {
                  toast.error(apiErrors(err).message);
                  throw err;
                }
              }}
            />
          </Field>

          <Field label="Icon and colour" error={f.icon_id}>
            <IconPicker
              iconKey={icon.icon_key}
              color={icon.color}
              onChange={(next) => setIcon((i) => ({ ...i, ...next, touched: true }))}
            />
          </Field>
        </div>

        <Field label="URL" htmlFor="sys-url" error={f.url}>
          <Input
            id="sys-url"
            type="url"
            placeholder="https://"
            value={form.url}
            onChange={(e) => set("url")(e.target.value)}
            required
            maxLength={2048}
          />
        </Field>

        <Field label="Description" htmlFor="sys-desc" error={f.description}>
          <Textarea
            id="sys-desc"
            rows={3}
            required
            maxLength={2000}
            value={form.description}
            onChange={(e) => set("description")(e.target.value)}
          />
        </Field>

        <div className="flex items-center justify-between rounded-lg border border-border bg-muted px-3 py-2.5">
          <div>
            <Label htmlFor="sys-active" className="font-semibold">Show on portal</Label>
            <p className="text-sm text-muted-foreground">Turn off to keep it hidden while you prepare it.</p>
          </div>
          <Switch id="sys-active" checked={form.is_active} onCheckedChange={set("is_active")} />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving..." : isEdit ? "Save changes" : "Add system"}
          </Button>
        </div>
      </div>

      {/* Live preview: exactly what people will see on the portal */}
      <aside className="space-y-2 lg:sticky lg:top-0 lg:self-start">
        <p className="text-sm font-semibold text-muted-foreground">Preview</p>
        <div className="pointer-events-none" aria-hidden="true">
          <SystemCard system={previewSystem} />
        </div>
      </aside>
    </form>
  );
}
