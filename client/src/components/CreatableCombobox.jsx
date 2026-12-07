import { useState } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * Pure UI: knows nothing about categories or the API.
 *
 * options  [{ value, label }]
 * onCreate (label) => Promise<{ value, label }>   optional; enables "Create ..."
 */
export default function CreatableCombobox({
  options,
  value,
  onChange,
  onCreate,
  placeholder = "Select...",
  id,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);

  const selected = options.find((o) => o.value === value);
  const trimmed = query.trim();
  const exists = options.some((o) => o.label.toLowerCase() === trimmed.toLowerCase());

  async function handleCreate() {
    setCreating(true);
    try {
      const created = await onCreate(trimmed);
      onChange(created.value);
      setOpen(false);
      setQuery("");
    } catch {
      // The caller shows the error (toast); keep the popover open so nothing is lost.
    } finally {
      setCreating(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <span className={cn("truncate", !selected && "text-muted-foreground")}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command>
          <CommandInput value={query} onValueChange={setQuery} placeholder="Search or type a new one..." />
          <CommandList>
            <CommandEmpty>{onCreate ? "Type a name to create it." : "No match."}</CommandEmpty>
            <CommandGroup>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={o.label}
                  onSelect={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("mr-2 size-4", o.value === value ? "opacity-100" : "opacity-0")} />
                  {o.label}
                </CommandItem>
              ))}
            </CommandGroup>

            {onCreate && trimmed && !exists && (
              <CommandGroup>
                <CommandItem value={`create ${trimmed}`} disabled={creating} onSelect={handleCreate}>
                  <Plus className="mr-2 size-4" />
                  {creating ? "Creating..." : `Create "${trimmed}"`}
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}