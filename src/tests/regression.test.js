import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

import {
  generateNextProductCode
} from "../utils/productUtils";

import {
  formatLocalDate,
  getDaysUntilExpiry,
  getExpiryStatus
} from "../utils/dateUtils";

// ==========================================
// REGRESSÃO - BUG-001
// Duplicidade de códigos de produtos
// Requisitos: RF03 e RN01
// ==========================================

describe("Regressão - BUG-001 - Código de produtos", () => {

  it("TR-001 - Deve gerar o primeiro código com a lista vazia", () => {
    const products = [];

    expect(generateNextProductCode(products))
      .toBe("PRD-0001");
  });

  it("TR-002 - Deve gerar o próximo código sequencial", () => {
    const products = [
      { code: "PRD-0001" },
      { code: "PRD-0002" },
      { code: "PRD-0003" }
    ];

    expect(generateNextProductCode(products))
      .toBe("PRD-0004");
  });

  it("TR-003 - Não deve repetir código após exclusão intermediária", () => {
    const products = [
      { code: "PRD-0001" },
      { code: "PRD-0003" }
    ];

    const nextCode = generateNextProductCode(products);

    expect(nextCode).toBe("PRD-0004");

    expect(
      products.some(product => product.code === nextCode)
    ).toBe(false);
  });

  it("TR-004 - Deve gerar código único mesmo com duplicidades antigas", () => {
    const products = [
      { code: "PRD-0008", name: "Tapioca" },
      { code: "PRD-0008", name: "Arroz Integral" },
      { code: "PRD-0012", name: "Óleo" },
      { code: "PRD-0012", name: "Caneta" },
      { code: "PRD-0019", name: "Régua" }
    ];

    const nextCode = generateNextProductCode(products);

    expect(nextCode).toBe("PRD-0020");

    expect(
      products.some(product => product.code === nextCode)
    ).toBe(false);
  });
});

// ==========================================
// REGRESSÃO - BUG-002
// Divergência nas datas de validade
// Requisitos: RF02, RF10 e RN05
// ==========================================

describe("Regressão - BUG-002 - Validade dos produtos", () => {

  beforeEach(() => {
    vi.useFakeTimers();

    // Fixa a data local da execução original.
    vi.setSystemTime(new Date(2026, 11, 9, 12, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("TR-005 - Deve preservar a data de validade informada", () => {
    expect(formatLocalDate("2026-12-14"))
      .toBe("14/12/2026");

    expect(formatLocalDate("2026-12-06"))
      .toBe("06/12/2026");
  });

  it("TR-006 - Deve identificar produto que vence em cinco dias", () => {
    expect(getDaysUntilExpiry("2026-12-14"))
      .toBe(5);

    expect(getExpiryStatus("2026-12-14"))
      .toBe("expiring");
  });

  it("TR-007 - Deve identificar produto vencido", () => {
    expect(getDaysUntilExpiry("2026-12-06"))
      .toBe(-3);

    expect(getExpiryStatus("2026-12-06"))
      .toBe("expired");
  });

  it("TR-008 - Deve identificar produto que vence hoje", () => {
    expect(getDaysUntilExpiry("2026-12-09"))
      .toBe(0);

    expect(getExpiryStatus("2026-12-09"))
      .toBe("expiring");
  });

  it("TR-009 - Deve gerar alerta no limite de sete dias", () => {
    expect(getDaysUntilExpiry("2026-12-16"))
      .toBe(7);

    expect(getExpiryStatus("2026-12-16"))
      .toBe("expiring");
  });

  it("TR-010 - Não deve gerar alerta para validade superior a sete dias", () => {
    expect(getDaysUntilExpiry("2026-12-17"))
      .toBe(8);

    expect(getExpiryStatus("2026-12-17"))
      .toBe("valid");
  });

  it("TR-011 - Deve tratar corretamente produtos sem validade", () => {
    expect(getDaysUntilExpiry(""))
      .toBeNull();

    expect(getExpiryStatus(""))
      .toBeNull();

    expect(formatLocalDate(""))
      .toBe("—");
  });
});
