export function generateNextProductCode(products) {
  const maxCode = products.reduce((max, product) => {
    const match = /^PRD-(\d+)$/.exec(product.code || "");
    const number = match ? Number(match[1]) : 0;

    return Math.max(max, number);
  }, 0);

  return `PRD-${String(maxCode + 1).padStart(4, "0")}`;
}