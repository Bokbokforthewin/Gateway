import { useMemo, useState } from "react";
import * as Icons from "lucide-react";
import { Boxes, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Swatches taken from the index.css palette, plus a few extras. Custom hex is still allowed.
export const COLOR_SWATCHES = [
  "#1F2A45", "#0B4BAA", "#16784B", "#AD0F0A", "#FFD700",
  "#6D5BD0", "#0F766E", "#C2410C", "#5B6577",
];

// Shown before the user types anything.
const STARTER = [
  "Boxes", "Building2", "Users", "FileText", "Wallet", "Truck", "Car", "ShieldCheck",
  "BarChart3", "Calendar", "Mail", "Settings", "Database", "Globe", "Briefcase",
  "ClipboardList", "Package", "Landmark", "HeartPulse", "GraduationCap", "Wrench",
  "MapPin", "Receipt", "Scale",
].filter((k) => Icons[k]);

// Real icon components only (skips aliases like HomeIcon / LucideHome and helper exports).
const ALL_ICONS = Object.keys(Icons).filter(
  (k) => /^[A-Z]/.test(k) && k !== "Icon" && !k.endsWith("Icon") && !k.startsWith("Lucide")
);

const prettify = (key) => key.replace(/([a-z0-9])([A-Z])/g, "$1 $2");

export default function IconPicker({ iconKey, color, hasCustomSvg, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.replace(/[\s_-]/g, "").toLowerCase();
    if (!q) return STARTER;
    return ALL_ICONS.filter((k) => k.toLowerCase().includes(q)).slice(0, 80);
  }, [query]);

  const Current = (iconKey && Icons[iconKey]) || Boxes;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="w-full justify-between font-normal">
          <span className="flex min-w-0 items-center gap-2">
            <Current className="size-4 shrink-0" />
            <span className="truncate">
              {iconKey ? prettify(iconKey) : hasCustomSvg ? "Custom icon (keep)" : "Choose an icon"}
            </span>
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-full border border-border"
              style={{ backgroundColor: color }}
            />
          </span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 space-y-3 p-3" align="start">
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search icons (wallet, truck, shield...)"
        />

        <div className="grid max-h-48 grid-cols-6 gap-1 overflow-y-auto">
          {results.map((key) => {
            const IconCmp = Icons[key];
            return (
              <button
                key={key}
                type="button"
                title={prettify(key)}
                aria-label={prettify(key)}
                aria-pressed={key === iconKey}
                onClick={() => onChange({ icon_key: key, color })}
                className={cn(
                  "flex size-11 items-center justify-center rounded-md border border-transparent text-foreground",
                  "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                  key === iconKey && "border-primary bg-accent"
                )}
              >
                <IconCmp className="size-5" />
              </button>
            );
          })}
          {results.length === 0 && (
            <p className="col-span-6 py-6 text-center text-sm text-muted-foreground">No icons found.</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          {COLOR_SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Colour ${c}`}
              aria-pressed={c.toLowerCase() === color?.toLowerCase()}
              onClick={() => onChange({ icon_key: iconKey, color: c })}
              className={cn(
                "size-7 rounded-full border border-border",
                c.toLowerCase() === color?.toLowerCase() &&
                  "ring-2 ring-ring ring-offset-2 ring-offset-popover"
              )}
              style={{ backgroundColor: c }}
            />
          ))}
          <input
            type="color"
            aria-label="Custom colour"
            value={/^#[0-9a-f]{6}$/i.test(color || "") ? color : "#1f2a45"}
            onChange={(e) => onChange({ icon_key: iconKey, color: e.target.value })}
            className="size-7 cursor-pointer rounded-full border border-border bg-transparent p-0"
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}