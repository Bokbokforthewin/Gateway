import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/api/client";

const KEYS = {
  systems: ["admin", "systems"],
  options: ["admin", "system-options"],
};

// Laravel returns single resources as { data: {...} }.
const unwrap = (res) => res.data?.data ?? res.data;

/** Turns an Axios error into { fields, message } for forms and toasts. */
export function apiErrors(err) {
  const data = err?.response?.data;
  const fields = data?.errors ?? {};
  const hasFields = Object.keys(fields).length > 0;
  return {
    fields,
    message: hasFields
      ? "Please fix the highlighted fields."
      : data?.message || err?.message || "Something went wrong.",
  };
}

/** The update payload for a system, with optional overrides. */
export function toSystemPayload(system, overrides = {}) {
  return {
    name: system.name,
    acronym: system.acronym ?? null,
    description: system.description,
    category_id: system.category_id,
    icon_id: system.icon_id,
    url: system.url,
    sort_order: system.sort_order ?? 0,
    is_active: system.is_active,
    ...overrides,
  };
}

export const useSystems = () =>
  useQuery({
    queryKey: KEYS.systems,
    queryFn: async () => {
      const { data } = await api.get("/admin/systems");
      return Array.isArray(data?.data) ? data.data : [];
    },
  });

export const useSystemOptions = () =>
  useQuery({
    queryKey: KEYS.options,
    queryFn: async () => {
      const { data } = await api.get("/admin/system-options");
      return {
        categories: Array.isArray(data?.categories) ? data.categories : [],
        icons: Array.isArray(data?.icons) ? data.icons : [],
      };
    },
  });

export function useSaveSystem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) =>
      id ? api.put(`/admin/systems/${id}`, payload) : api.post("/admin/systems", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.systems }),
  });
}

export function useToggleSystem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (system) =>
      api.put(
        `/admin/systems/${system.id}`,
        toSystemPayload(system, { is_active: !system.is_active })
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.systems }),
  });
}

export function useDeleteSystem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/admin/systems/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.systems }),
  });
}

/** Creates a category from inside the System form. ASSUMES only `name` is required. */
export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name) => unwrap(await api.post("/admin/categories", { name })),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.options }),
  });
}

/** Creates an icon row from { name, icon_key, color }. ADJUST to match your icons table. */
export function useCreateIcon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => unwrap(await api.post("/admin/icons", payload)),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.options }),
  });
}