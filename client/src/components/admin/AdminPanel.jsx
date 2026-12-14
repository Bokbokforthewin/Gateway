import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  MoreVertical,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
  UserCheck,
} from "lucide-react";
import api from "@/api/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

const ADMIN_USERS_KEY = ["admin", "users"];
const MOBILE_BREAKPOINT_PX = 768;

function useIsMobile(breakpoint = MOBILE_BREAKPOINT_PX) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onResize = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);

  return isMobile;
}

function getApiError(err) {
  const data = err?.response?.data;
  const fieldErrors = data?.errors ?? {};
  const firstFieldMsg = Object.values(fieldErrors).flat()?.[0];
  return {
    fields: fieldErrors,
    message:
      firstFieldMsg ||
      data?.message ||
      err?.message ||
      "Something went wrong.",
  };
}

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const inputStyle = {
  width: "100%",
  padding: "8px 10px",
  fontSize: "13px",
  borderRadius: "8px",
  border: "1px solid var(--color-slate, #b9bec0)",
  backgroundColor: "var(--color-bg, #ffffff)",
  color: "var(--color-ink, #333333)",
  boxSizing: "border-box",
};

const labelStyle = {
  display: "block",
  fontSize: "12.5px",
  fontWeight: 600,
  color: "var(--color-navy, #1f2a45)",
  marginBottom: "4px",
};

const fieldErrorStyle = {
  marginTop: "4px",
  fontSize: "12px",
  fontWeight: 500,
  color: "var(--color-red, #ad0f0a)",
};

const popoverMenuStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "4px",
  padding: "6px",
  width: "148px",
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

function AdminFormDialog({ open, adminTarget, onClose, onSuccess }) {
  const isEditing = Boolean(adminTarget?.id);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(adminTarget?.name ?? "");
    setEmail(adminTarget?.email ?? "");
    setPassword("");
    setPasswordConfirmation("");
    setErrors({});
    setGeneralError("");
  }, [open, adminTarget]);

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (isEditing) {
        return api.put(`/admin/users/${adminTarget.id}`, payload);
      }
      return api.post("/admin/users", payload);
    },
    onSuccess: () => {
      toast.success(
        isEditing ? "Admin account updated." : "Admin account created."
      );
      onSuccess();
      onClose();
    },
    onError: (err) => {
      const parsed = getApiError(err);
      setErrors(parsed.fields);
      setGeneralError(parsed.message);
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    setGeneralError("");

    if (!name.trim() || name.trim().length > 255) {
      setGeneralError("Name must be between 1 and 255 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setGeneralError("Enter a valid email address.");
      return;
    }
    if ((!isEditing || password) && (password.length < 12 || password.length > 128)) {
      setGeneralError("Password must be between 12 and 128 characters.");
      return;
    }
    if ((!isEditing || password) && password !== passwordConfirmation) {
      setGeneralError("Password confirmation does not match.");
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
    };

    if (!isEditing || password.length > 0) {
      payload.password = password;
      payload.password_confirmation = passwordConfirmation;
    }

    saveMutation.mutate(payload);
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit admin personnel" : "Add admin personnel"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update account details. Leave password blank to keep the current password."
              : "Create an account with access to the admin panel (minimum 12 characters for password)."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        >
          {generalError && (
            <div
              role="alert"
              style={{
                padding: "8px 10px",
                borderRadius: "8px",
                fontSize: "12.5px",
                fontWeight: 500,
                backgroundColor: "rgba(173, 15, 10, 0.08)",
                border: "1px solid var(--color-red, #ad0f0a)",
                color: "var(--color-red, #ad0f0a)",
              }}
            >
              {generalError}
            </div>
          )}

          <div>
            <label htmlFor="admin-name" style={labelStyle}>
              Full Name
            </label>
            <input
              id="admin-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., ICTU Admin"
              required
              maxLength={255}
              style={inputStyle}
            />
            {errors.name?.[0] && <p style={fieldErrorStyle}>{errors.name[0]}</p>}
          </div>

          <div>
            <label htmlFor="admin-email" style={labelStyle}>
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@nir.doh.gov.ph"
              required
              maxLength={255}
              style={inputStyle}
            />
            {errors.email?.[0] && (
              <p style={fieldErrorStyle}>{errors.email[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="admin-password" style={labelStyle}>
              {isEditing ? "New Password (optional)" : "Password"}
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                isEditing ? "Leave blank to keep existing" : "At least 12 characters"
              }
              required={!isEditing}
              minLength={password ? 12 : undefined}
              maxLength={128}
              style={inputStyle}
            />
            {errors.password?.[0] && (
              <p style={fieldErrorStyle}>{errors.password[0]}</p>
            )}
          </div>

          {(!isEditing || password.length > 0) && (
            <div>
              <label htmlFor="admin-password-confirmation" style={labelStyle}>
                Confirm Password
              </label>
              <input
                id="admin-password-confirmation"
                type="password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={128}
                style={inputStyle}
              />
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saveMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create account"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteAdminDialog({ targetAdmin, onClose, onSuccess }) {
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/users/${id}`),
    onSuccess: () => {
      toast.success("Admin account deleted.");
      onSuccess();
      onClose();
    },
    onError: (err) => {
      toast.error(getApiError(err).message);
    },
  });

  return (
    <Dialog
      open={Boolean(targetAdmin)}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--color-red, #ad0f0a)",
            }}
          >
            <ShieldAlert size={18} />
            <span>Delete admin account</span>
          </DialogTitle>
          <DialogDescription>
            Remove <strong>{targetAdmin?.name}</strong> ({targetAdmin?.email})
            from admin access? Their active tokens will be revoked immediately.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={deleteMutation.isPending}
            onClick={() => targetAdmin && deleteMutation.mutate(targetAdmin.id)}
          >
            {deleteMutation.isPending ? "Deleting..." : "Delete account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminPanel() {
  const qc = useQueryClient();
  const isMobile = useIsMobile();

  const [formTarget, setFormTarget] = useState(null); // null = closed, {} = new, user = edit
  const [deletingAdmin, setDeletingAdmin] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  const {
    data: admins = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ADMIN_USERS_KEY,
    queryFn: async () => {
      const { data } = await api.get("/admin/users");
      return Array.isArray(data?.data) ? data.data : [];
    },
  });

  const invalidateUsers = () =>
    qc.invalidateQueries({ queryKey: ADMIN_USERS_KEY });

  const renderMobileActions = (admin) => (
    <Popover
      open={openMenuId === admin.id}
      onOpenChange={(isOpen) => setOpenMenuId(isOpen ? admin.id : null)}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Actions for ${admin.name}`}
            style={{ width: "32px", height: "32px", flexShrink: 0 }}
          />
        }
      >
        <MoreVertical size={15} />
      </PopoverTrigger>
      <PopoverContent align="end" style={popoverMenuStyle}>
        <button
          type="button"
          style={popoverItemStyle}
          onClick={() => {
            setOpenMenuId(null);
            setFormTarget(admin);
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
            setDeletingAdmin(admin);
          }}
        >
          <Trash2 size={13} />
          <span>Delete</span>
        </button>
      </PopoverContent>
    </Popover>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Card>
        <CardHeader className="flex-row items-center justify-between border-b border-border">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <UserCheck size={16} />
            <CardTitle className="text-base font-bold">
              Admin Personnel
            </CardTitle>
          </div>
          <Button type="button" onClick={() => setFormTarget({})}>
            <Plus className="size-4" />
            <span>Add admin</span>
          </Button>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <p
              style={{
                margin: 0,
                paddingBlock: "8px",
                fontSize: "13px",
                color: "var(--color-blue-soft, #587ca5)",
              }}
            >
              Loading admin personnel...
            </p>
          ) : error ? (
            <p
              role="alert"
              style={{
                margin: 0,
                paddingBlock: "8px",
                fontSize: "13px",
                fontWeight: 500,
                color: "var(--color-red, #ad0f0a)",
              }}
            >
              {getApiError(error).message}
            </p>
          ) : admins.length === 0 ? (
            <p
              style={{
                margin: 0,
                paddingBlock: "8px",
                fontSize: "13px",
                color: "var(--color-blue-soft, #587ca5)",
              }}
            >
              No admin accounts found.
            </p>
          ) : isMobile ? (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {admins.map((admin) => (
                <div
                  key={admin.id}
                  style={{
                    padding: "12px",
                    borderRadius: "10px",
                    border: "1px solid rgba(31, 42, 69, 0.12)",
                    backgroundColor: "var(--color-bg, #ffffff)",
                    display: "flex",
                    alignItems: "flex-start",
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
                      {admin.name}
                    </div>
                    <div
                      style={{
                        fontSize: "12.5px",
                        color: "var(--color-ink, #333333)",
                        opacity: 0.85,
                        wordBreak: "break-all",
                      }}
                    >
                      {admin.email}
                    </div>
                    <div
                      style={{
                        marginTop: "4px",
                        fontSize: "11.5px",
                        color: "var(--color-blue-soft, #587ca5)",
                      }}
                    >
                      Added {formatDate(admin.created_at)}
                    </div>
                  </div>
                  {renderMobileActions(admin)}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ width: "100%", overflowX: "auto" }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead style={{ width: "70px" }}>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead style={{ textAlign: "right" }}>
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admins.map((admin) => (
                    <TableRow key={admin.id}>
                      <TableCell style={{ fontWeight: 600 }}>
                        #{admin.id}
                      </TableCell>
                      <TableCell
                        style={{
                          fontWeight: 700,
                          color: "var(--color-navy, #1f2a45)",
                        }}
                      >
                        {admin.name}
                      </TableCell>
                      <TableCell>{admin.email}</TableCell>
                      <TableCell>{formatDate(admin.created_at)}</TableCell>
                      <TableCell
                        style={{ textAlign: "right", whiteSpace: "nowrap" }}
                      >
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
                            onClick={() => setFormTarget(admin)}
                          >
                            <Pencil size={13} style={{ marginRight: "4px" }} />
                            <span>Edit</span>
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeletingAdmin(admin)}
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
          )}
        </CardContent>
      </Card>

      <AdminFormDialog
        open={formTarget !== null}
        adminTarget={formTarget}
        onClose={() => setFormTarget(null)}
        onSuccess={invalidateUsers}
      />

      <DeleteAdminDialog
        targetAdmin={deletingAdmin}
        onClose={() => setDeletingAdmin(null)}
        onSuccess={invalidateUsers}
      />
    </div>
  );
}
