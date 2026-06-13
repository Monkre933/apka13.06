export interface ExcelData {
  headers: string[];
  rows: (string | number)[][];
  sheetName?: string;
}

export function exportToExcel(filename: string, data: ExcelData) {
  // Create CSV format (simplified Excel export)
  const csvContent = [
    data.headers.join("\t"), // Use tab for Excel compatibility
    ...data.rows.map(row => row.join("\t")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.xls`);
  link.style.visibility = "hidden";
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

export function formatCurrency(value: number): string {
  return value.toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatNumber(value: number): string {
  return value.toLocaleString("pl-PL");
}
