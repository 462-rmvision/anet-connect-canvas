import { z } from "zod";

import { isValidCPF, isValidPhone, onlyDigits } from "./format";
import { TICKET_CATEGORIES } from "./labels";

const text = (label: string, max = 120) =>
  z
    .string()
    .trim()
    .min(1, `Informe ${label}`)
    .max(max, `Use até ${max} caracteres`);
const optional = (max = 160) => z.string().trim().max(max, `Use até ${max} caracteres`);
const phone = z.string().trim().refine(isValidPhone, "Informe um telefone válido com DDD");
const email = z.string().trim().max(160).email("Informe um e-mail válido");
const consent = z.boolean().refine((v) => v, "É preciso aceitar para continuar");
const trap = z.string().max(200).optional();
const fullName = z
  .string()
  .trim()
  .min(5, "Informe o nome completo")
  .max(120, "Use até 120 caracteres")
  .refine((v) => v.includes(" "), "Informe nome e sobrenome");

export const coverageSchema = z.object({
  kind: z.literal("cobertura"),
  full_name: fullName,
  phone,
  city: text("a cidade", 80),
  neighborhood: text("o bairro", 80),
  street: text("a rua", 120),
  number: text("o número", 20),
  complement: optional(80),
  consent,
  trap,
});

export const orderSchema = z.object({
  kind: z.literal("contratacao"),
  plan_id: z.string().uuid().nullable(),
  full_name: fullName,
  cpf: z.string().trim().refine(isValidCPF, "Informe um CPF válido"),
  phone,
  email,
  cep: z
    .string()
    .trim()
    .refine((v) => onlyDigits(v).length === 8, "Informe um CEP válido"),
  city: text("a cidade", 80),
  neighborhood: text("o bairro", 80),
  street: text("o endereço", 120),
  number: text("o número", 20),
  complement: optional(80),
  consent,
  trap,
});

export const businessSchema = z.object({
  kind: z.literal("empresarial"),
  company: text("o nome da empresa", 120),
  full_name: text("o nome do responsável", 120),
  phone,
  email,
  city: text("a cidade", 80),
  message: optional(1000),
  consent,
  trap,
});

export const requestSchema = z.discriminatedUnion("kind", [
  coverageSchema,
  orderSchema,
  businessSchema,
]);
export type RequestInput = z.infer<typeof requestSchema>;

export const ticketSchema = z.object({
  name: fullName,
  phone,
  email,
  category: z.enum(TICKET_CATEGORIES, { error: "Escolha uma categoria" }),
  description: z
    .string()
    .trim()
    .min(10, "Descreva o que está acontecendo (mínimo de 10 caracteres)")
    .max(2000, "Use até 2000 caracteres"),
  consent,
  trap,
});
export type TicketInput = z.infer<typeof ticketSchema>;

export const lookupSchema = z.object({
  protocol: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^A[NT]\d{11}$/, "Informe o protocolo completo, como AN26122001001"),
  phone,
});

/** Converte os erros do zod em { campo: mensagem }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
