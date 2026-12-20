import { describe, expect, it } from "vitest";

import { isValidCPF, maskCEP, maskCPF, maskPhone, whatsappLink } from "@/lib/format";

describe("validação e máscaras dos formulários", () => {
  it("aceita CPF com dígitos verificadores corretos e recusa os demais", () => {
    expect(isValidCPF("529.982.247-25")).toBe(true);
    expect(isValidCPF("529.982.247-26")).toBe(false);
    expect(isValidCPF("111.111.111-11")).toBe(false);
    expect(isValidCPF("123")).toBe(false);
  });

  it("aplica as máscaras de CPF, telefone e CEP", () => {
    expect(maskCPF("52998224725")).toBe("529.982.247-25");
    expect(maskPhone("75998912061")).toBe("(75) 99891-2061");
    expect(maskCEP("44001000")).toBe("44001-000");
  });

  it("inclui o nome do plano na mensagem do WhatsApp", () => {
    const link = whatsappLink("5575998912061", "Olá! Tenho interesse no plano Fibra 500.");
    expect(link.startsWith("https://wa.me/5575998912061?text=")).toBe(true);
    expect(decodeURIComponent(link)).toContain("plano Fibra 500");
  });
});
