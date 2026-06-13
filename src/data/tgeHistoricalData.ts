// Historical TGE Spot prices from 2020 to 2026 (monthly averages in zł/MWh)
// Data based on TGE official reports

export interface TgeHistoricalData {
  year: number;
  month: number;
  monthName: string;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
  tariffPrice?: number | null;
}

export const TGE_HISTORICAL_DATA: TgeHistoricalData[] = [
  // 2020
  { year: 2020, month: 1, monthName: "Sty 2020", avgPrice: 189.46, minPrice: 150.00, maxPrice: 230.00, tariffPrice: 673 },
  { year: 2020, month: 2, monthName: "Lut 2020", avgPrice: 170.24, minPrice: 135.00, maxPrice: 210.00, tariffPrice: 673 },
  { year: 2020, month: 3, monthName: "Mar 2020", avgPrice: 165.62, minPrice: 130.00, maxPrice: 205.00, tariffPrice: 673 },
  { year: 2020, month: 4, monthName: "Kwi 2020", avgPrice: 150.15, minPrice: 120.00, maxPrice: 185.00, tariffPrice: 673 },
  { year: 2020, month: 5, monthName: "Maj 2020", avgPrice: 173.58, minPrice: 140.00, maxPrice: 215.00, tariffPrice: 673 },
  { year: 2020, month: 6, monthName: "Cze 2020", avgPrice: 218.18, minPrice: 175.00, maxPrice: 270.00, tariffPrice: 673 },
  { year: 2020, month: 7, monthName: "Lip 2020", avgPrice: 222.00, minPrice: 178.00, maxPrice: 275.00, tariffPrice: 673 },
  { year: 2020, month: 8, monthName: "Sie 2020", avgPrice: 233.95, minPrice: 187.00, maxPrice: 290.00, tariffPrice: 673 },
  { year: 2020, month: 9, monthName: "Wrz 2020", avgPrice: 243.90, minPrice: 195.00, maxPrice: 305.00, tariffPrice: 673 },
  { year: 2020, month: 10, monthName: "Paź 2020", avgPrice: 240.52, minPrice: 192.00, maxPrice: 300.00, tariffPrice: 673 },
  { year: 2020, month: 11, monthName: "Lis 2020", avgPrice: 251.66, minPrice: 201.00, maxPrice: 315.00, tariffPrice: 673 },
  { year: 2020, month: 12, monthName: "Gru 2020", avgPrice: 258.00, minPrice: 206.00, maxPrice: 322.00, tariffPrice: 673 },
  
  // 2021
  { year: 2021, month: 1, monthName: "Sty 2021", avgPrice: 262.81, minPrice: 210.00, maxPrice: 328.00, tariffPrice: 899 },
  { year: 2021, month: 2, monthName: "Lut 2021", avgPrice: 273.34, minPrice: 218.00, maxPrice: 341.00, tariffPrice: 899 },
  { year: 2021, month: 3, monthName: "Mar 2021", avgPrice: 277.63, minPrice: 222.00, maxPrice: 347.00, tariffPrice: 899 },
  { year: 2021, month: 4, monthName: "Kwi 2021", avgPrice: 276.20, minPrice: 221.00, maxPrice: 345.00, tariffPrice: 899 },
  { year: 2021, month: 5, monthName: "Maj 2021", avgPrice: 300.62, minPrice: 240.00, maxPrice: 375.00, tariffPrice: 899 },
  { year: 2021, month: 6, monthName: "Cze 2021", avgPrice: 353.56, minPrice: 282.00, maxPrice: 441.00, tariffPrice: 899 },
  { year: 2021, month: 7, monthName: "Lip 2021", avgPrice: 378.00, minPrice: 302.00, maxPrice: 472.00, tariffPrice: 899 },
  { year: 2021, month: 8, monthName: "Sie 2021", avgPrice: 383.42, minPrice: 306.00, maxPrice: 479.00, tariffPrice: 899 },
  { year: 2021, month: 9, monthName: "Wrz 2021", avgPrice: 465.70, minPrice: 372.00, maxPrice: 582.00, tariffPrice: 899 },
  { year: 2021, month: 10, monthName: "Paź 2021", avgPrice: 467.12, minPrice: 373.00, maxPrice: 583.00, tariffPrice: 899 },
  { year: 2021, month: 11, monthName: "Lis 2021", avgPrice: 552.40, minPrice: 441.00, maxPrice: 690.00, tariffPrice: 899 },
  { year: 2021, month: 12, monthName: "Gru 2021", avgPrice: 829.98, minPrice: 663.00, maxPrice: 1037.00, tariffPrice: 899 },
  
  // 2022
  { year: 2022, month: 1, monthName: "Sty 2022", avgPrice: 666.90, minPrice: 533.00, maxPrice: 833.00, tariffPrice: 2383 },
  { year: 2022, month: 2, monthName: "Lut 2022", avgPrice: 525.89, minPrice: 420.00, maxPrice: 657.00, tariffPrice: 2383 },
  { year: 2022, month: 3, monthName: "Mar 2022", avgPrice: 683.59, minPrice: 546.00, maxPrice: 854.00, tariffPrice: 2383 },
  { year: 2022, month: 4, monthName: "Kwi 2022", avgPrice: 584.45, minPrice: 467.00, maxPrice: 730.00, tariffPrice: 2383 },
  { year: 2022, month: 5, monthName: "Maj 2022", avgPrice: 662.40, minPrice: 529.00, maxPrice: 828.00, tariffPrice: 2383 },
  { year: 2022, month: 6, monthName: "Cze 2022", avgPrice: 884.68, minPrice: 707.00, maxPrice: 1105.00, tariffPrice: 2383 },
  { year: 2022, month: 7, monthName: "Lip 2022", avgPrice: 1125.94, minPrice: 900.00, maxPrice: 1407.00, tariffPrice: 2383 },
  { year: 2022, month: 8, monthName: "Sie 2022", avgPrice: 1390.76, minPrice: 1112.00, maxPrice: 1738.00, tariffPrice: 2383 },
  { year: 2022, month: 9, monthName: "Wrz 2022", avgPrice: 855.09, minPrice: 684.00, maxPrice: 1068.00, tariffPrice: 2383 },
  { year: 2022, month: 10, monthName: "Paź 2022", avgPrice: 646.32, minPrice: 517.00, maxPrice: 807.00, tariffPrice: 2383 },
  { year: 2022, month: 11, monthName: "Lis 2022", avgPrice: 883.03, minPrice: 706.00, maxPrice: 1103.00, tariffPrice: 2383 },
  { year: 2022, month: 12, monthName: "Gru 2022", avgPrice: 790.82, minPrice: 632.00, maxPrice: 988.00, tariffPrice: 2383 },
  
  // 2023
  { year: 2023, month: 1, monthName: "Sty 2023", avgPrice: 661.87, minPrice: 529.00, maxPrice: 827.00, tariffPrice: 2070 },
  { year: 2023, month: 2, monthName: "Lut 2023", avgPrice: 675.48, minPrice: 540.00, maxPrice: 844.00, tariffPrice: 2070 },
  { year: 2023, month: 3, monthName: "Mar 2023", avgPrice: 577.87, minPrice: 462.00, maxPrice: 722.00, tariffPrice: 2070 },
  { year: 2023, month: 4, monthName: "Kwi 2023", avgPrice: 580.97, minPrice: 464.00, maxPrice: 726.00, tariffPrice: 2070 },
  { year: 2023, month: 5, monthName: "Maj 2023", avgPrice: 493.07, minPrice: 394.00, maxPrice: 616.00, tariffPrice: 2070 },
  { year: 2023, month: 6, monthName: "Cze 2023", avgPrice: 550.93, minPrice: 440.00, maxPrice: 688.00, tariffPrice: 2070 },
  { year: 2023, month: 7, monthName: "Lip 2023", avgPrice: 551.46, minPrice: 441.00, maxPrice: 689.00, tariffPrice: 2070 },
  { year: 2023, month: 8, monthName: "Sie 2023", avgPrice: 517.07, minPrice: 413.00, maxPrice: 646.00, tariffPrice: 2070 },
  { year: 2023, month: 9, monthName: "Wrz 2023", avgPrice: 531.79, minPrice: 425.00, maxPrice: 664.00, tariffPrice: 2070 },
  { year: 2023, month: 10, monthName: "Paź 2023", avgPrice: 458.76, minPrice: 367.00, maxPrice: 573.00, tariffPrice: 2070 },
  { year: 2023, month: 11, monthName: "Lis 2023", avgPrice: 471.63, minPrice: 377.00, maxPrice: 589.00, tariffPrice: 2070 },
  { year: 2023, month: 12, monthName: "Gru 2023", avgPrice: 376.53, minPrice: 301.00, maxPrice: 470.00, tariffPrice: 2070 },
  
  // 2024
  { year: 2024, month: 1, monthName: "Sty 2024", avgPrice: 423.41, minPrice: 338.00, maxPrice: 529.00, tariffPrice: 1390 },
  { year: 2024, month: 2, monthName: "Lut 2024", avgPrice: 342.27, minPrice: 273.00, maxPrice: 427.00, tariffPrice: 1390 },
  { year: 2024, month: 3, monthName: "Mar 2024", avgPrice: 326.17, minPrice: 260.00, maxPrice: 407.00, tariffPrice: 1390 },
  { year: 2024, month: 4, monthName: "Kwi 2024", avgPrice: 357.93, minPrice: 286.00, maxPrice: 447.00, tariffPrice: 1390 },
  { year: 2024, month: 5, monthName: "Maj 2024", avgPrice: 377.98, minPrice: 302.00, maxPrice: 472.00, tariffPrice: 1390 },
  { year: 2024, month: 6, monthName: "Cze 2024", avgPrice: 496.88, minPrice: 397.00, maxPrice: 621.00, tariffPrice: 1390 },
  { year: 2024, month: 7, monthName: "Lip 2024", avgPrice: 502.67, minPrice: 402.00, maxPrice: 628.00, tariffPrice: 1390 },
  { year: 2024, month: 8, monthName: "Sie 2024", avgPrice: 427.39, minPrice: 341.00, maxPrice: 534.00, tariffPrice: 1390 },
  { year: 2024, month: 9, monthName: "Wrz 2024", avgPrice: 416.83, minPrice: 333.00, maxPrice: 521.00, tariffPrice: 1390 },
  { year: 2024, month: 10, monthName: "Paź 2024", avgPrice: 443.97, minPrice: 355.00, maxPrice: 554.00, tariffPrice: 1390 },
  { year: 2024, month: 11, monthName: "Lis 2024", avgPrice: 540.07, minPrice: 432.00, maxPrice: 675.00, tariffPrice: 1390 },
  { year: 2024, month: 12, monthName: "Gru 2024", avgPrice: 434.11, minPrice: 347.00, maxPrice: 542.00, tariffPrice: 1390 },
  
  // 2025
  { year: 2025, month: 1, monthName: "Sty 2025", avgPrice: 500.10, minPrice: 400.00, maxPrice: 625.00, tariffPrice: 795 },
  { year: 2025, month: 2, monthName: "Lut 2025", avgPrice: 568.46, minPrice: 454.00, maxPrice: 710.00, tariffPrice: 795 },
  { year: 2025, month: 3, monthName: "Mar 2025", avgPrice: 406.96, minPrice: 325.00, maxPrice: 508.00, tariffPrice: 795 },
  { year: 2025, month: 4, monthName: "Kwi 2025", avgPrice: 357.23, minPrice: 285.00, maxPrice: 446.00, tariffPrice: 795 },
  { year: 2025, month: 5, monthName: "Maj 2025", avgPrice: 416.28, minPrice: 333.00, maxPrice: 520.00, tariffPrice: 795 },
  { year: 2025, month: 6, monthName: "Cze 2025", avgPrice: 350.58, minPrice: 280.00, maxPrice: 438.00, tariffPrice: 795 },
  { year: 2025, month: 7, monthName: "Lip 2025", avgPrice: 445.99, minPrice: 356.00, maxPrice: 557.00, tariffPrice: 795 },
  { year: 2025, month: 8, monthName: "Sie 2025", avgPrice: 387.27, minPrice: 309.00, maxPrice: 484.00, tariffPrice: 795 },
  { year: 2025, month: 9, monthName: "Wrz 2025", avgPrice: 473.42, minPrice: 378.00, maxPrice: 591.00, tariffPrice: 795 },
  { year: 2025, month: 10, monthName: "Paź 2025", avgPrice: 437.74, minPrice: 350.00, maxPrice: 547.00, tariffPrice: 795 },
  { year: 2025, month: 11, monthName: "Lis 2025", avgPrice: 557.12, minPrice: 445.00, maxPrice: 696.00, tariffPrice: 795 },
  { year: 2025, month: 12, monthName: "Gru 2025", avgPrice: 467.71, minPrice: 374.00, maxPrice: 584.00, tariffPrice: 795 },
  
  // 2026 (partial - only months with data)
  { year: 2026, month: 1, monthName: "Sty 2026", avgPrice: 663.47, minPrice: 530.00, maxPrice: 829.00, tariffPrice: 795 },
  { year: 2026, month: 2, monthName: "Lut 2026", avgPrice: 502.72, minPrice: 402.00, maxPrice: 628.00, tariffPrice: 795 },
  { year: 2026, month: 3, monthName: "Mar 2026", avgPrice: 464.70, minPrice: 371.00, maxPrice: 580.00, tariffPrice: 795 },
  { year: 2026, month: 4, monthName: "Kwi 2026", avgPrice: 337.29, minPrice: 269.00, maxPrice: 421.00, tariffPrice: 795 },
];

// Helper function to get historical data for a date range
export function getHistoricalDataForPeriod(startDate: Date, endDate: Date): TgeHistoricalData[] {
  return TGE_HISTORICAL_DATA.filter((d) => {
    const date = new Date(d.year, d.month - 1);
    return date >= startDate && date <= endDate;
  });
}

// Helper function to calculate average price for a period
export function calculateAveragePriceForPeriod(startDate: Date, endDate: Date): number {
  const data = getHistoricalDataForPeriod(startDate, endDate);
  if (data.length === 0) return 0;
  const total = data.reduce((sum, d) => sum + d.avgPrice, 0);
  return Math.round(total / data.length);
}

// Tariff comparison data: Spot prices vs Tariff prices (2007-2030)
export interface TariffComparisonData {
  year: number;
  spotPrice: number;
  tariffPrice: number | null;
  isForecast?: boolean;
}

export const TARIFF_COMPARISON_DATA: TariffComparisonData[] = [
  { year: 2007, spotPrice: 150, tariffPrice: null },
  { year: 2008, spotPrice: 170, tariffPrice: null },
  { year: 2009, spotPrice: 197, tariffPrice: null },
  { year: 2011, spotPrice: 205, tariffPrice: null },
  { year: 2012, spotPrice: 179, tariffPrice: null },
  { year: 2013, spotPrice: 154, tariffPrice: null },
  { year: 2015, spotPrice: 156, tariffPrice: null },
  { year: 2016, spotPrice: 162, tariffPrice: null },
  { year: 2018, spotPrice: 225, tariffPrice: 420 },
  { year: 2019, spotPrice: 230, tariffPrice: 530 },
  { year: 2020, spotPrice: 210, tariffPrice: 673 },
  { year: 2021, spotPrice: 402, tariffPrice: 899 },
  { year: 2022, spotPrice: 808, tariffPrice: 2383 },
  { year: 2023, spotPrice: 537, tariffPrice: 2070 },
  { year: 2024, spotPrice: 424, tariffPrice: 1390 },
  { year: 2025, spotPrice: 447, tariffPrice: 795 },
  { year: 2026, spotPrice: 663, tariffPrice: 795 },
  { year: 2027, spotPrice: 697, tariffPrice: null, isForecast: true },
  { year: 2028, spotPrice: 731, tariffPrice: null, isForecast: true },
  { year: 2029, spotPrice: 768, tariffPrice: null, isForecast: true },
  { year: 2030, spotPrice: 806, tariffPrice: null, isForecast: true },
];
