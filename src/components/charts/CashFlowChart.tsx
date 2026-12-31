import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CashFlowPoint } from '@/services';
import { formatIDR } from '@/utils/format';

export interface CashFlowChartProps {
  data: CashFlowPoint[];
  hideBalances?: boolean;
  height?: number;
}

function formatAxisValue(value: number): string {
  if (value === 0) return '0';
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}jt`;
  }
  if (Math.abs(value) >= 1_000) {
    return `${Math.round(value / 1_000)}rb`;
  }
  return String(value);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    dataKey?: string;
    color?: string;
  }>;
  label?: string;
  hideBalances?: boolean;
}

function CashFlowTooltip({ active, payload, label, hideBalances }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-line bg-surface-elevated px-3 py-2.5 text-xs">
      <p className="mb-1.5 font-medium text-ink">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => {
          const isIncome = entry.dataKey === 'income';
          return (
            <div key={entry.dataKey} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-ink-muted">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    isIncome ? 'bg-income' : 'bg-expense'
                  }`}
                />
                {isIncome ? 'Pemasukan' : 'Pengeluaran'}
              </span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  isIncome ? 'text-income' : 'text-expense'
                }`}
              >
                {hideBalances ? 'Rp •••••' : formatIDR(entry.value ?? 0)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CashFlowChart({
  data,
  hideBalances = false,
  height = 200,
}: CashFlowChartProps) {
  const hasAnyValue = data.some((d) => d.income > 0 || d.expense > 0);

  if (!hasAnyValue) {
    return (
      <div
        style={{ height }}
        className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface-subtle/60 px-4 text-center"
      >
        <p className="text-sm font-medium text-ink">Belum ada arus kas pada periode ini</p>
        <p className="mt-1 max-w-xs text-xs text-ink-muted">
          Grafik perbandingan pemasukan dan pengeluaran akan muncul otomatis saat ada transaksi.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 6, left: -16, bottom: 0 }} barGap={4}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--line)"
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--ink-subtle)', fontSize: 11 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickFormatter={hideBalances ? () => '••' : formatAxisValue}
            tick={{ fill: 'var(--ink-subtle)', fontSize: 11 }}
            width={48}
          />
          <Tooltip
            cursor={{ fill: 'var(--surface-subtle)', opacity: 0.7 }}
            content={<CashFlowTooltip hideBalances={hideBalances} />}
          />
          <Bar
            dataKey="income"
            name="Pemasukan"
            fill="var(--income)"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            dataKey="expense"
            name="Pengeluaran"
            fill="var(--expense)"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
