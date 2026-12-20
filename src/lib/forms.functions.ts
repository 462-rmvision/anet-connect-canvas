import { createServerFn } from "@tanstack/react-start";

import { lookupSchema, requestSchema, ticketSchema } from "./forms.schema";
import { lookupProtocolRecord, saveRequest, saveTicket } from "./forms.server";

export const submitRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => requestSchema.parse(d))
  .handler(async ({ data }) => saveRequest(data));

export const submitTicket = createServerFn({ method: "POST" })
  .inputValidator((d) => ticketSchema.parse(d))
  .handler(async ({ data }) => saveTicket(data));

export const lookupProtocol = createServerFn({ method: "POST" })
  .inputValidator((d) => lookupSchema.parse(d))
  .handler(async ({ data }) => lookupProtocolRecord(data.protocol, data.phone));
