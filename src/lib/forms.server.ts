import { notifyOwner } from "@lovable.dev/email-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

import type { RequestInput, TicketInput } from "./forms.schema";
import { maskCEP, maskCPF, maskPhone, onlyDigits } from "./format";
import { REQUEST_KIND_LABEL } from "./labels";

export type SubmitResult = { ok: true; protocol: string } | { ok: false; error: string };

const FAILED = "Não foi possível registrar sua solicitação agora. Tente novamente em instantes.";

async function notify(subject: string, text: string, replyTo: string, key: string): Promise<void> {
  const notification = replyTo ? { subject, text, replyTo } : { subject, text };
  const result = await notifyOwner(notification, {
    apiKey: process.env["LOVABLE_API_KEY"],
    idempotencyKey: key,
  });
  console.log("owner notification", JSON.stringify(result));
}

export async function saveRequest(data: RequestInput): Promise<SubmitResult> {
  let planId: string | null = null;
  let planName = "";
  if (data.kind === "contratacao") {
    if (data.plan_id) {
      const { data: plan } = await supabaseAdmin
        .from("plans")
        .select("id, name, active")
        .eq("id", data.plan_id)
        .maybeSingle();
      if (!plan || !plan.active) {
        return { ok: false, error: "O plano escolhido não está mais disponível. Escolha outro." };
      }
      planId = plan.id;
      planName = plan.name;
    } else {
      planName = "A definir com a equipe";
    }
  }

  const row = {
    kind: data.kind,
    full_name: data.full_name,
    phone: maskPhone(data.phone),
    city: data.city,
    email: "email" in data ? data.email.toLowerCase() : "",
    cpf: data.kind === "contratacao" ? maskCPF(data.cpf) : "",
    cep: data.kind === "contratacao" ? maskCEP(data.cep) : "",
    company: data.kind === "empresarial" ? data.company : "",
    neighborhood: "neighborhood" in data ? data.neighborhood : "",
    street: "street" in data ? data.street : "",
    number: "number" in data ? data.number : "",
    complement: "complement" in data ? data.complement : "",
    message: data.kind === "empresarial" ? data.message : "",
    plan_id: planId,
    plan_name: planName,
  };

  const { data: saved, error } = await supabaseAdmin
    .from("requests")
    .insert(row)
    .select("id, protocol")
    .single();
  if (error || !saved) {
    console.error("request insert failed", error);
    return { ok: false, error: FAILED };
  }
  if (data.trap) return { ok: true, protocol: saved.protocol };

  const lines = [
    `Protocolo: ${saved.protocol}`,
    `Tipo: ${REQUEST_KIND_LABEL[data.kind]}`,
    row.company ? `Empresa: ${row.company}` : "",
    `Nome: ${row.full_name}`,
    `Telefone: ${row.phone}`,
    row.email ? `E-mail: ${row.email}` : "",
    planName ? `Plano: ${planName}` : "",
    [row.street, row.number, row.complement, row.neighborhood, row.city]
      .filter(Boolean)
      .join(", "),
    row.message ? `\n${row.message}` : "",
    "\nAcompanhe no painel do site, em Solicitações.",
  ].filter(Boolean);
  await notify(
    `Nova solicitação no site: ${REQUEST_KIND_LABEL[data.kind]}`,
    lines.join("\n"),
    row.email,
    `request-${saved.id}`,
  );
  return { ok: true, protocol: saved.protocol };
}

export async function saveTicket(data: TicketInput): Promise<SubmitResult> {
  const { data: saved, error } = await supabaseAdmin
    .from("tickets")
    .insert({
      name: data.name,
      phone: maskPhone(data.phone),
      email: data.email.toLowerCase(),
      category: data.category,
      description: data.description,
    })
    .select("id, protocol")
    .single();
  if (error || !saved) {
    console.error("ticket insert failed", error);
    return { ok: false, error: FAILED };
  }
  if (data.trap) return { ok: true, protocol: saved.protocol };
  await notify(
    "Novo chamado de atendimento no site",
    `Protocolo: ${saved.protocol}\nCategoria: ${data.category}\nNome: ${data.name}\nTelefone: ${maskPhone(data.phone)}\nE-mail: ${data.email}\n\n${data.description}\n\nResponda no painel do site, em Chamados.`,
    data.email,
    `ticket-${saved.id}`,
  );
  return { ok: true, protocol: saved.protocol };
}

export type LookupResult =
  | { found: false }
  | {
      found: true;
      type: "solicitacao" | "chamado";
      protocol: string;
      status: string;
      subject: string;
      created_at: string;
      response: string;
    };

export async function lookupProtocolRecord(protocol: string, phone: string): Promise<LookupResult> {
  const digits = onlyDigits(phone);
  if (protocol.startsWith("AT")) {
    const { data } = await supabaseAdmin
      .from("tickets")
      .select("protocol, status, category, created_at, response, phone")
      .eq("protocol", protocol)
      .maybeSingle();
    if (!data || onlyDigits(data.phone) !== digits) return { found: false };
    return {
      found: true,
      type: "chamado",
      protocol: data.protocol,
      status: data.status,
      subject: data.category,
      created_at: data.created_at,
      response: data.response,
    };
  }
  const { data } = await supabaseAdmin
    .from("requests")
    .select("protocol, status, kind, created_at, phone")
    .eq("protocol", protocol)
    .maybeSingle();
  if (!data || onlyDigits(data.phone) !== digits) return { found: false };
  return {
    found: true,
    type: "solicitacao",
    protocol: data.protocol,
    status: data.status,
    subject: REQUEST_KIND_LABEL[data.kind],
    created_at: data.created_at,
    response: "",
  };
}
