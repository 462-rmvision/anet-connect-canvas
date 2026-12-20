import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Search } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { lookupProtocol, submitRequest, submitTicket } from "@/lib/forms.functions";
import { businessSchema, coverageSchema, fieldErrors, lookupSchema, ticketSchema } from "@/lib/forms.schema";
import { formatDateTime } from "@/lib/format";
import {
  REQUEST_STATUS_LABEL,
  TICKET_CATEGORIES,
  TICKET_STATUS_LABEL,
  type RequestStatus,
  type TicketStatus,
} from "@/lib/labels";

import { FormField, SmartForm, type FieldDef } from "./SmartForm";

const NAME: FieldDef = { name: "full_name", label: "Nome completo", autoComplete: "name", wide: true };
const PHONE: FieldDef = { name: "phone", label: "Telefone", type: "tel", mask: "phone", placeholder: "(75) 90000-0000", autoComplete: "tel" };
const EMAIL: FieldDef = { name: "email", label: "E-mail", type: "email", autoComplete: "email" };
const CITY: FieldDef = { name: "city", label: "Cidade", autoComplete: "address-level2" };

export function CoverageForm() {
  const send = useServerFn(submitRequest);
  return (
    <SmartForm
      id="cobertura"
      schema={coverageSchema}
      extra={{ kind: "cobertura" }}
      fields={[
        NAME,
        PHONE,
        CITY,
        { name: "neighborhood", label: "Bairro" },
        { name: "street", label: "Rua", autoComplete: "address-line1" },
        { name: "number", label: "Número" },
        { name: "complement", label: "Complemento", optional: true, wide: true },
      ]}
      submit={(data) => send({ data })}
      submitLabel="CONSULTAR DISPONIBILIDADE"
      successTitle="Pedido de consulta registrado"
      successText="Nossa equipe vai verificar a disponibilidade no seu endereço e retornar pelo telefone informado."
      whatsappMessage={(p) => `Olá! Pedi uma consulta de disponibilidade no site da A-NET Telecom. Protocolo ${p}.`}
    />
  );
}

export function BusinessForm() {
  const send = useServerFn(submitRequest);
  return (
    <SmartForm
      id="empresa"
      schema={businessSchema}
      extra={{ kind: "empresarial" }}
      fields={[
        { name: "company", label: "Empresa", autoComplete: "organization", wide: true },
        { ...NAME, label: "Nome do responsável", wide: false },
        PHONE,
        EMAIL,
        CITY,
        { name: "message", label: "O que sua empresa precisa?", type: "textarea", optional: true, wide: true, placeholder: "Conte um pouco sobre o seu negócio e a conexão que procura." },
      ]}
      submit={(data) => send({ data })}
      submitLabel="SOLICITAR ORÇAMENTO"
      successTitle="Pedido de orçamento registrado"
      successText="Nosso time comercial vai analisar o que sua empresa precisa e entrar em contato."
      whatsappMessage={(p) => `Olá! Pedi um orçamento empresarial no site da A-NET Telecom. Protocolo ${p}.`}
    />
  );
}

export function TicketForm({ category }: { category: string }) {
  const send = useServerFn(submitTicket);
  return (
    <SmartForm
      key={category}
      id="chamado"
      schema={ticketSchema}
      defaults={category ? { category } : {}}
      fields={[
        { ...NAME, name: "name" },
        PHONE,
        EMAIL,
        { name: "category", label: "Categoria", type: "select", options: TICKET_CATEGORIES, placeholder: "Escolha o assunto", wide: true },
        { name: "description", label: "Descrição", type: "textarea", wide: true, placeholder: "Descreva o que está acontecendo." },
      ]}
      submit={(data) => send({ data })}
      submitLabel="ABRIR CHAMADO"
      successTitle="Chamado aberto"
      successText="Recebemos sua mensagem. Você pode acompanhar o andamento nesta página, com o protocolo e o telefone informado."
      whatsappMessage={(p) => `Olá! Abri um chamado no site da A-NET Telecom. Protocolo ${p}.`}
    />
  );
}

export function ProtocolLookup() {
  const lookup = useServerFn(lookupProtocol);
  const [values, setValues] = useState({ protocol: "", phone: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({ mutationFn: lookup });
  const result = mutation.data;
  return (
    <div className="grid gap-5">
      <form
        noValidate
        className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start"
        onSubmit={(e) => {
          e.preventDefault();
          const parsed = lookupSchema.safeParse(values);
          if (!parsed.success) return setErrors(fieldErrors(parsed.error));
          setErrors({});
          mutation.mutate({ data: parsed.data });
        }}
      >
        <FormField idPrefix="consulta" def={{ name: "protocol", label: "Protocolo", placeholder: "AT00000000000" }} value={values.protocol} error={errors["protocol"]} onChange={(v) => setValues((p) => ({ ...p, protocol: v.toUpperCase() }))} />
        <FormField idPrefix="consulta" def={{ name: "phone", label: "Telefone informado", type: "tel", mask: "phone" }} value={values.phone} error={errors["phone"]} onChange={(v) => setValues((p) => ({ ...p, phone: v }))} />
        <Button type="submit" variant="outline" disabled={mutation.isPending} className="h-11 rounded-full px-6 font-bold sm:mt-[26px]">
          {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />} ACOMPANHAR
        </Button>
      </form>
      {mutation.isError && (
        <p role="alert" className="text-sm font-medium text-destructive">Não foi possível consultar agora. Tente novamente.</p>
      )}
      {result && !result.found && (
        <p role="status" className="rounded-xl bg-muted px-4 py-3 text-sm">
          Não encontramos um atendimento com esse protocolo e telefone. Confira os dados e tente de novo.
        </p>
      )}
      {result?.found && (
        <div role="status" className="rounded-2xl border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-lg font-bold">{result.protocol}</p>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
              {result.type === "chamado"
                ? TICKET_STATUS_LABEL[result.status as TicketStatus]
                : REQUEST_STATUS_LABEL[result.status as RequestStatus]}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.subject} · aberto em {formatDateTime(result.created_at)}
          </p>
          {result.response && (
            <div className="mt-4 border-t pt-4">
              <p className="eyebrow text-muted-foreground">Resposta da equipe</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{result.response}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
