import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CircleCheck, Loader2 } from "lucide-react";
import { useState } from "react";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSite } from "@/hooks/use-site";
import { fieldErrors } from "@/lib/forms.schema";
import { maskCEP, maskCPF, maskPhone } from "@/lib/format";
import { cn } from "@/lib/utils";

import { WhatsAppIcon } from "./bits";

export type SubmitResult = { ok: true; protocol: string } | { ok: false; error: string };

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  mask?: "phone" | "cpf" | "cep";
  placeholder?: string;
  options?: readonly string[];
  optional?: boolean;
  wide?: boolean;
  autoComplete?: string;
  numeric?: boolean;
};

const MASKS = { phone: maskPhone, cpf: maskCPF, cep: maskCEP };

export function FormField({
  def,
  value,
  error,
  onChange,
  idPrefix,
}: {
  def: FieldDef;
  value: string;
  error?: string | undefined;
  onChange: (v: string) => void;
  idPrefix: string;
}) {
  const id = `${idPrefix}-${def.name}`;
  const errId = `${id}-erro`;
  const aria = error ? { "aria-invalid": true, "aria-describedby": errId } : {};
  const set = (v: string) => onChange(def.mask ? MASKS[def.mask](v) : v);
  return (
    <div className={cn("grid gap-1.5", def.wide && "sm:col-span-2")}>
      <Label htmlFor={id} className="text-sm font-semibold">
        {def.label}
        {def.optional && <span className="font-normal text-muted-foreground"> (opcional)</span>}
      </Label>
      {def.type === "textarea" ? (
        <Textarea id={id} value={value} rows={4} placeholder={def.placeholder} onChange={(e) => set(e.target.value)} {...aria} />
      ) : def.type === "select" ? (
        <Select value={value} onValueChange={set}>
          <SelectTrigger id={id} className="h-11 w-full" {...aria}>
            <SelectValue placeholder={def.placeholder ?? "Selecione"} />
          </SelectTrigger>
          <SelectContent>
            {(def.options ?? []).map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          id={id}
          className="h-11"
          type={def.type ?? "text"}
          inputMode={def.mask || def.numeric ? "numeric" : undefined}
          autoComplete={def.autoComplete}
          placeholder={def.placeholder}
          value={value}
          onChange={(e) => set(e.target.value)}
          {...aria}
        />
      )}
      {error && (
        <p id={errId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function ConsentField({
  id,
  checked,
  error,
  onChange,
}: {
  id: string;
  checked: boolean;
  error?: string | undefined;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-start gap-3">
        <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(v === true)} className="mt-0.5 size-5" />
        <Label htmlFor={id} className="text-sm font-normal leading-relaxed text-muted-foreground">
          <span>
            Autorizo a A-NET Telecom a usar os dados informados para retornar este contato, conforme a{" "}
            <Link to="/privacidade" className="font-semibold text-primary underline-offset-2 hover:underline">
              Política de Privacidade
            </Link>
            .
          </span>
        </Label>
      </div>
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}

export function SuccessPanel({
  protocol,
  title,
  text,
  whatsappMessage,
  onReset,
}: {
  protocol: string;
  title: string;
  text: string;
  whatsappMessage: string;
  onReset?: () => void;
}) {
  const { wa } = useSite();
  return (
    <div role="status" className="grid gap-5 text-center">
      <CircleCheck className="mx-auto size-12 text-success" />
      <div>
        <h3 className="text-2xl font-bold">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
      </div>
      <div className="rounded-2xl bg-muted px-5 py-4">
        <p className="eyebrow text-muted-foreground">Protocolo</p>
        <p className="mt-1 font-display text-2xl font-bold tracking-wide text-foreground">{protocol}</p>
        <p className="mt-1 text-xs text-muted-foreground">Guarde este número para acompanhar.</p>
      </div>
      <Button asChild variant="whatsapp" size="xl">
        <a href={wa(whatsappMessage)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon className="size-5" /> Falar pelo WhatsApp
        </a>
      </Button>
      {onReset && (
        <button type="button" onClick={onReset} className="text-sm font-semibold text-primary hover:underline">
          Enviar outra solicitação
        </button>
      )}
    </div>
  );
}

export function SmartForm<T>({
  id,
  fields,
  schema,
  extra,
  defaults,
  submit,
  submitLabel,
  successTitle,
  successText,
  whatsappMessage,
}: {
  id: string;
  fields: FieldDef[];
  schema: z.ZodType<T>;
  extra?: Record<string, unknown>;
  defaults?: Record<string, string>;
  submit: (data: T) => Promise<SubmitResult>;
  submitLabel: string;
  successTitle: string;
  successText: string;
  whatsappMessage: (protocol: string) => string;
}) {
  const [values, setValues] = useState<Record<string, string>>(defaults ?? {});
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [protocol, setProtocol] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (result) => {
      if (result.ok) setProtocol(result.protocol);
      else setFormError(result.error);
    },
    onError: () => setFormError("Não foi possível enviar agora. Verifique sua conexão e tente novamente."),
  });

  if (protocol) {
    return (
      <SuccessPanel
        protocol={protocol}
        title={successTitle}
        text={successText}
        whatsappMessage={whatsappMessage(protocol)}
        onReset={() => {
          setProtocol(null);
          setValues(defaults ?? {});
          setConsent(false);
        }}
      />
    );
  }

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        setFormError(null);
        const payload: Record<string, unknown> = { ...extra, consent, trap };
        for (const f of fields) payload[f.name] = values[f.name] ?? "";
        const parsed = schema.safeParse(payload);
        if (!parsed.success) {
          setErrors(fieldErrors(parsed.error));
          setFormError("Revise os campos destacados.");
          return;
        }
        setErrors({});
        mutation.mutate(parsed.data);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <FormField
            key={f.name}
            def={f}
            idPrefix={id}
            value={values[f.name] ?? ""}
            error={errors[f.name]}
            onChange={(v) => setValues((prev) => ({ ...prev, [f.name]: v }))}
          />
        ))}
      </div>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Não preencha este campo
          <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </label>
      </div>
      <ConsentField id={`${id}-consent`} checked={consent} error={errors["consent"]} onChange={setConsent} />
      {formError && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {formError}
        </p>
      )}
      <Button type="submit" variant="brand" size="xl" disabled={mutation.isPending} className="w-full sm:w-auto sm:justify-self-start">
        {mutation.isPending && <Loader2 className="size-4 animate-spin" />}
        {mutation.isPending ? "Enviando..." : submitLabel}
      </Button>
    </form>
  );
}
