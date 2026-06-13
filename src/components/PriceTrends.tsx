import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp } from "lucide-react";

const trendData = [
  { year: "2020", C11: 0.165, C12a: 0.260, C21: 0.128 },
  { year: "2021", C11: 0.172, C12a: 0.268, C21: 0.135 },
  { year: "2022", C11: 0.185, C12a: 0.275, C21: 0.142 },
  { year: "2023", C11: 0.188, C12a: 0.282, C21: 0.145 },
  { year: "2024", C11: 0.188, C12a: 0.282, C21: 0.145 },
  { year: "2025", C11: 0.188, C12a: 0.282, C21: 0.145 },
];

export function PriceTrends() {
  return (
    <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[var(--brand)]" />
          Trendy cenowe taryf
        </CardTitle>
        <p className="-mt-2 text-[12px] text-[var(--text-3)]">
          Historyczne stawki dystrybucyjne (PLN/kWh)
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <XAxis 
              dataKey="year" 
              tick={{ fontSize: 11, fill: 'var(--text-2)' }}
              axisLine={{ stroke: 'var(--line)' }}
              tickLine={{ stroke: 'var(--line)' }}
            />
            <YAxis 
              tick={{ fontSize: 11, fill: 'var(--text-2)' }}
              axisLine={{ stroke: 'var(--line)' }}
              tickLine={{ stroke: 'var(--line)' }}
              tickFormatter={(value) => value.toFixed(3)}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'var(--bg-2)', 
                border: '1px solid var(--line)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              formatter={(value: number) => value.toFixed(4) + " zł/kWh"}
            />
            <Legend 
              wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
            />
            <Line 
              type="monotone" 
              dataKey="C11" 
              stroke="var(--brand)" 
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line 
              type="monotone" 
              dataKey="C12a" 
              stroke="var(--warn)" 
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line 
              type="monotone" 
              dataKey="C21" 
              stroke="var(--good)" 
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
        <div className="mt-4 grid gap-2 text-xs">
          <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
            <span className="text-[var(--text-2)]">Wzrost C11 (2020-2025)</span>
            <span className="font-semibold text-[var(--warn)]">+13.9%</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
            <span className="text-[var(--text-2)]">Wzrost C12a (2020-2025)</span>
            <span className="font-semibold text-[var(--warn)]">+8.5%</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
            <span className="text-[var(--text-2)]">Wzrost C21 (2020-2025)</span>
            <span className="font-semibold text-[var(--warn)]">+13.3%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
