import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Role } from "@/lib/labels";

export const AdminContext = createContext<{ roles: Role[]; userId: string }>({ roles: [], userId: "" });
export const useAdmin = () => useContext(AdminContext);

export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const admin = useAdmin();
  if (admin.roles.some((r) => roles.includes(r))) return <>{children}</>;
  return <p className="rounded-xl bg-muted p-6 text-sm">Seu perfil não tem acesso a esta área.</p>;
}

export function PageTitle({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">{title}</h1>
        {text && <p className="mt-1 text-sm text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Não foi possível concluir a operação.";
}

export function ConfirmDelete({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Excluir ${label}`}>
          <Trash2 className="text-destructive" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir {label}?</AlertDialogTitle>
          <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Excluir</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export type Values = Record<string, string | boolean>;
export const str = (v: Values, k: string): string => {
  const x = v[k];
  return typeof x === "string" ? x.trim() : "";
};
export const bool = (v: Values, k: string): boolean => v[k] === true;

export type DialogField = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "switch" | "select" | "image";
  options?: { value: string; label: string }[];
  hint?: string;
  placeholder?: string;
};

async function uploadImage(file: File): Promise<string> {
  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `uploads/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("site-media").upload(path, file, { contentType: file.type });
  if (error) throw new Error("Não foi possível enviar a imagem (máximo de 5 MB).");
  return `/api/public/media/${path}`;
}

export function FieldInput({ field, value, onChange }: { field: DialogField; value: string | boolean; onChange: (v: string | boolean) => void }) {
  const id = `f-${field.name}`;
  const [uploading, setUploading] = useState(false);
  const text = typeof value === "string" ? value : "";
  if (field.type === "switch") {
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl border px-4 py-3">
        <Label htmlFor={id}>{field.label}</Label>
        <Switch id={id} checked={value === true} onCheckedChange={onChange} />
      </div>
    );
  }
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{field.label}</Label>
      {field.type === "textarea" ? (
        <Textarea id={id} rows={4} value={text} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : field.type === "select" ? (
        <Select value={text} onValueChange={onChange}>
          <SelectTrigger id={id} className="w-full"><SelectValue placeholder="Selecione" /></SelectTrigger>
          <SelectContent>
            {(field.options ?? []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
      ) : field.type === "image" ? (
        <div className="flex items-center gap-3">
          {text && <img src={text} alt="" className="size-16 rounded-lg object-cover" />}
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-medium hover:bg-accent">
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
            {text ? "Trocar imagem" : "Enviar imagem"}
            <input
              id={id}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploading(true);
                try {
                  onChange(await uploadImage(file));
                } catch (err) {
                  toast.error(errorMessage(err));
                } finally {
                  setUploading(false);
                }
              }}
            />
          </label>
          {text && <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>Remover</Button>}
        </div>
      ) : (
        <Input id={id} value={text} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {field.hint && <p className="text-xs text-muted-foreground">{field.hint}</p>}
    </div>
  );
}

export function FormDialog({
  open, onOpenChange, title, fields, initial, onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  fields: DialogField[];
  initial: Values;
  onSave: (v: Values) => Promise<void>;
}) {
  const [values, setValues] = useState<Values>(initial);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (open) setValues(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setSaving(true);
            try {
              await onSave(values);
              toast.success("Salvo com sucesso.");
              onOpenChange(false);
            } catch (err) {
              toast.error(errorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
        >
          {fields.map((f) => (
            <FieldInput key={f.name} field={f} value={values[f.name] ?? ""} onChange={(v) => setValues((p) => ({ ...p, [f.name]: v }))} />
          ))}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
