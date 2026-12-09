/**
 * @vitest-environment jsdom
 */

import React from "react";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  cleanup,
} from "@testing-library/react";

import Products from "../components/Products";
import Employees from "../components/Employees";
import { useStock } from "../context/StockContext";

// Isola o Firebase durante os testes.
vi.mock("../context/StockContext", () => ({
  useStock: vi.fn(),
}));

// Isola componentes auxiliares.
vi.mock("../components/Modal", () => ({
  default: ({ children }) => children,
}));

vi.mock("../components/MovementModal", () => ({
  default: () => null,
}));

// Massa de dados fictícia.
const products = [
  {
    id: "1",
    code: "PRD-0001",
    name: "Arroz",
    category: "Alimentos",
    unit: "kg",
    qty: 50,
    minQty: 10,
    expiryDate: "",
  },
  {
    id: "2",
    code: "PRD-0002",
    name: "Feijão",
    category: "Alimentos",
    unit: "kg",
    qty: 30,
    minQty: 10,
    expiryDate: "",
  },
  {
    id: "3",
    code: "PRD-0003",
    name: "Detergente",
    category: "Limpeza",
    unit: "un",
    qty: 20,
    minQty: 5,
    expiryDate: "",
  },
];

const addProduct = vi.fn();
const addEmployee = vi.fn();

// Localiza um campo pelo texto do rótulo.
function getField(label) {
  const element = screen.getByText(label, {
    selector: "label",
    exact: true,
  });

  return element.parentElement.querySelector(
    "input, select"
  );
}

beforeEach(() => {
  vi.clearAllMocks();

  addProduct.mockResolvedValue({ success: true });
  addEmployee.mockResolvedValue({ success: true });

  useStock.mockReturnValue({
    products: products.map((product) => ({ ...product })),
    employees: [],
    userRole: "admin",
    addProduct,
    addEmployee,
    updateProduct: vi.fn(),
    deleteProduct: vi.fn(),
    deleteEmployee: vi.fn(),
    getStatus: () => "ok",
    getExpiryStatus: () => null,
    getDaysUntilExpiry: () => null,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Av2 - Testes funcionais de produtos", () => {
  it("CT-004 - RF02/RN10 - Impedir cadastro sem nome", () => {
    const alertMock = vi
      .spyOn(window, "alert")
      .mockImplementation(() => {});

    render(<Products />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Novo produto/i,
      })
    );

    fireEvent.change(getField("Categoria"), {
      target: { value: "Alimentos" },
    });

    fireEvent.change(getField("Unidade"), {
      target: { value: "kg" },
    });

    fireEvent.change(getField("Quantidade atual"), {
      target: { value: "50" },
    });

    fireEvent.change(getField("Estoque mínimo"), {
      target: { value: "20" },
    });

    // O nome permanece vazio.
    fireEvent.click(
      screen.getByRole("button", {
        name: "Salvar",
      })
    );

    expect(alertMock).toHaveBeenCalledWith(
      "Informe o nome do produto."
    );

    expect(addProduct).not.toHaveBeenCalled();
  });

  it("CT-007 - RF04 - Pesquisar produto pelo nome", () => {
    render(<Products />);

    const search = screen.getByPlaceholderText(
      "Buscar por nome, código ou categoria..."
    );

    fireEvent.change(search, {
      target: { value: "Arroz" },
    });

    expect(
      screen.getByRole("cell", { name: "Arroz" })
    ).toBeTruthy();

    expect(
      screen.queryByRole("cell", { name: "Feijão" })
    ).toBeNull();

    expect(
      screen.queryByRole("cell", { name: "Detergente" })
    ).toBeNull();
  });

  it("CT-008 - RF04 - Filtrar produtos por categoria", () => {
    render(<Products />);

    const filter = screen.getByRole("combobox");

    fireEvent.change(filter, {
      target: { value: "Alimentos" },
    });

    expect(
      screen.getByRole("cell", { name: "Arroz" })
    ).toBeTruthy();

    expect(
      screen.getByRole("cell", { name: "Feijão" })
    ).toBeTruthy();

    expect(
      screen.queryByRole("cell", { name: "Detergente" })
    ).toBeNull();
  });
});

describe("Av2 - Testes funcionais de funcionários", () => {
  it("CT-020 - RF12/RN07 - Impedir cadastro de menor de idade", () => {
    render(<Employees />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /Novo funcionário/i,
      })
    );

    fireEvent.change(getField("Nome completo"), {
      target: { value: "João Silva" },
    });

    fireEvent.change(getField("CPF"), {
      target: { value: "00000000000" },
    });

    fireEvent.change(getField("RG"), {
      target: { value: "1234567" },
    });

    fireEvent.change(getField("Data de nascimento"), {
      target: { value: "2009-05-10" },
    });

    fireEvent.change(getField("Usuário"), {
      target: { value: "carlossilva" },
    });

    fireEvent.change(getField("Senha"), {
      target: { value: "senha124" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Cadastrar",
      })
    );

    expect(
      screen.getByText(
        "O funcionário deve ter no mínimo 18 anos."
      )
    ).toBeTruthy();

    expect(addEmployee).not.toHaveBeenCalled();
  });
});
