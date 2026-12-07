import { useEffect, useState } from "react";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const MOBILE_BREAKPOINT_PX = 768;

function useIsMobile(breakpoint = MOBILE_BREAKPOINT_PX) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const handleResize = () => {
      setIsMobile(window.innerWidth < breakpoint);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [breakpoint]);

  return isMobile;
}

const popoverMenuStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "4px",
  padding: "6px",
  width: "140px",
  backgroundColor: "var(--color-bg, #ffffff)",
};

const popoverItemStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  width: "100%",
  padding: "7px 10px",
  borderRadius: "7px",
  border: "none",
  backgroundColor: "transparent",
  color: "var(--color-navy, #1f2a45)",
  fontSize: "12.5px",
  fontWeight: 500,
  textAlign: "left",
  cursor: "pointer",
};

const popoverDeleteStyle = {
  ...popoverItemStyle,
  color: "var(--color-red, #ad0f0a)",
};

export default function ExistingCategory({
  categories = [],
  loading = false,
  onEdit,
  onDeleteRequest,
}) {
  const isMobile = useIsMobile();
  const [openMenuId, setOpenMenuId] = useState(null);

  if (loading) {
    return (
      <p
        style={{
          margin: 0,
          paddingBlock: "8px",
          fontSize: "13px",
          color: "var(--color-blue-soft, #587ca5)",
        }}
      >
        Loading categories...
      </p>
    );
  }

  if (categories.length === 0) {
    return (
      <p
        style={{
          margin: 0,
          paddingBlock: "8px",
          fontSize: "13px",
          color: "var(--color-blue-soft, #587ca5)",
        }}
      >
        No categories found.
      </p>
    );
  }

  const renderMobileMenu = (cat) => (
    <Popover
      open={openMenuId === cat.id}
      onOpenChange={(isOpen) => setOpenMenuId(isOpen ? cat.id : null)}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Actions for ${cat.name}`}
          style={{ width: "32px", height: "32px", flexShrink: 0 }}
        >
          <MoreVertical size={15} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" style={popoverMenuStyle}>
        <button
          type="button"
          style={popoverItemStyle}
          onClick={() => {
            setOpenMenuId(null);
            onEdit(cat);
          }}
        >
          <Pencil size={13} />
          <span>Edit</span>
        </button>
        <button
          type="button"
          style={popoverDeleteStyle}
          onClick={() => {
            setOpenMenuId(null);
            onDeleteRequest(cat);
          }}
        >
          <Trash2 size={13} />
          <span>Delete</span>
        </button>
      </PopoverContent>
    </Popover>
  );

  if (isMobile) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {categories.map((cat) => (
          <div
            key={cat.id}
            style={{
              padding: "12px",
              borderRadius: "10px",
              border: "1px solid rgba(31, 42, 69, 0.12)",
              backgroundColor: "var(--color-bg, #ffffff)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: "14px",
                  color: "var(--color-navy, #1f2a45)",
                  overflowWrap: "anywhere",
                }}
              >
                #{cat.id} · {cat.name}
              </div>
              <div style={{ marginTop: "4px" }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 8px",
                    borderRadius: "999px",
                    fontSize: "11.5px",
                    fontWeight: 600,
                    backgroundColor: "rgba(88, 124, 165, 0.12)",
                    color: "var(--color-blue-soft, #587ca5)",
                  }}
                >
                  {cat.systems_count ?? 0} systems
                </span>
              </div>
            </div>

            {renderMobileMenu(cat)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead style={{ width: "72px" }}>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead style={{ width: "100px" }}>Systems</TableHead>
            <TableHead style={{ textAlign: "right" }}>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((cat) => (
            <TableRow key={cat.id}>
              <TableCell style={{ fontWeight: 600 }}>{cat.id}</TableCell>
              <TableCell
                style={{
                  fontWeight: 700,
                  color: "var(--color-navy, #1f2a45)",
                }}
              >
                {cat.name}
              </TableCell>
              <TableCell>
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 8px",
                    borderRadius: "999px",
                    fontSize: "11.5px",
                    fontWeight: 600,
                    backgroundColor: "rgba(88, 124, 165, 0.12)",
                    color: "var(--color-blue-soft, #587ca5)",
                  }}
                >
                  {cat.systems_count ?? 0}
                </span>
              </TableCell>
              <TableCell style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(cat)}
                  >
                    <Pencil size={13} style={{ marginRight: "4px" }} />
                    <span>Edit</span>
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => onDeleteRequest(cat)}
                  >
                    <Trash2 size={13} style={{ marginRight: "4px" }} />
                    <span>Delete</span>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}