import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SystemForm from "./subfunction/SystemForm.jsx";
import {
  apiErrors,
  useDeleteSystem,
  useSaveSystem,
  useSystemOptions,
  useSystems,
  useToggleSystem,
} from "./hooks/useSystemAdmin.js";

import DeleteSystem from "./subfunction/DeleteSystem.jsx";
import ExistingSystem from "./subfunction/ExistingSystem.jsx";

function getNextSortOrder(systems = []) {
  return systems.reduce((max, s) => Math.max(max, Number(s?.sort_order) || 0), 0) + 1;
}

export default function SystemPanel() {
  const { data: systems = [], isLoading, error } = useSystems();
  const { data: options } = useSystemOptions();

  const save = useSaveSystem();
  const toggle = useToggleSystem();
  const remove = useDeleteSystem();

  // null = closed, {} = adding, a system object = editing
  const [formTarget, setFormTarget] = useState(null);
  const [deletingSystem, setDeletingSystem] = useState(null);

  const isEditing = Boolean(formTarget?.id);

  // Throws on failure so SystemForm can show the field errors.
  async function handleSubmit(payload) {
    await save.mutateAsync({ id: formTarget?.id, payload });
    toast.success(isEditing ? "System updated." : "System added.");
    setFormTarget(null);
  }

  function handleToggle(system) {
    toggle.mutate(system, {
      onSuccess: () =>
        toast.success(system.is_active ? "System hidden from portal." : "System shown on portal."),
      onError: (err) => toast.error(apiErrors(err).message),
    });
  }

  function handleConfirmDelete(systemId) {
    remove.mutate(systemId, {
      onSuccess: () => {
        toast.success("System deleted.");
        setDeletingSystem(null);
      },
      onError: (err) => toast.error(apiErrors(err).message),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader className="flex-row items-center justify-between border-b border-border">
          <CardTitle className="text-base font-bold">Systems</CardTitle>
          <Button onClick={() => setFormTarget({})} disabled={!options}>
            <Plus className="size-4" />
            Add system
          </Button>
        </CardHeader>

        <CardContent>
          {error ? (
            <p role="alert" className="text-sm font-medium text-destructive-text">
              {apiErrors(error).message}
            </p>
          ) : (
            <ExistingSystem
              systems={systems}
              loading={isLoading}
              onEdit={(sys) => setFormTarget(sys)}
              onToggleActive={handleToggle}
              onDeleteRequest={(sys) => setDeletingSystem(sys)}
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={formTarget !== null} onOpenChange={(open) => !open && setFormTarget(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit system" : "Add system"}</DialogTitle>
            <DialogDescription>
              Pick or create the category and icon right here. The preview shows the portal card.
            </DialogDescription>
          </DialogHeader>

          {formTarget !== null && options && (
            <SystemForm
              key={formTarget.id ?? "new"}
              system={formTarget}
              categories={options.categories}
              icons={options.icons}
              nextSortOrder={getNextSortOrder(systems)}
              onSubmit={handleSubmit}
              onCancel={() => setFormTarget(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <DeleteSystem
        system={deletingSystem}
        deleting={remove.isPending}
        onClose={() => setDeletingSystem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}