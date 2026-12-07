import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ExistingCategory({
  categories = [],
  loading = false,
  onEdit,
  onDeleteRequest,
}) {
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