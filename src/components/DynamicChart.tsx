"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

type Props = {
  type: "line" | "bar" | "pie";
  xKey: string;
  yKey: string;
  data: Record<string, unknown>[];
};

const COLORS = [
  "#6366f1",
  "#22c55e",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#8b5cf6",
  "#f97316",
  "#14b8a6",
];

const axisTick = {
  fill: "#71717a",
  fontSize: 8,
};

const gridStroke = "#e4e4e7";

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number | string;
    color?: string;
  }>;
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;

  const item = payload[0];

  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-[9px] shadow-md">
      {label != null && (
        <p className="mb-1 text-zinc-500">
          {String(label)}
        </p>
      )}

      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{
            backgroundColor: item.color || COLORS[0],
          }}
        />

        <span className="text-zinc-500">
          {item.name}
        </span>

        <span className="font-semibold">
          {item.value}
        </span>
      </div>
    </div>
  );
}

export default function DynamicChart({
  type,
  xKey,
  yKey,
  data,
}: Props) {
  const normalizedData = data.map((item) => ({
    ...item,
    [yKey]: Number(item[yKey]) || 0,
  }));

  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height={240}>
        <LineChart
          data={normalizedData}
          margin={{
            top: 10,
            right: 18,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid
            strokeDasharray="4 4"
            stroke={gridStroke}
            vertical={false}
          />

          <XAxis
            dataKey={xKey}
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            dy={8}
          />

          <YAxis
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            width={42}
          />

          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: "#c7d2fe" }}
          />

          <Line
            type="monotone"
            dataKey={yKey}
            stroke="#6366f1"
            strokeWidth={3}
            dot={{
              r: 4,
              fill: "#818cf8",
              stroke: "#ffffff",
              strokeWidth: 2,
            }}
            activeDot={{
              r: 6,
              fill: "#6366f1",
              stroke: "#ffffff",
              strokeWidth: 2,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (type === "bar") {
    return (
      <ResponsiveContainer
        width="100%"
        height={Math.max(230, normalizedData.length * 32)}
      >
        <BarChart
          data={normalizedData}
          layout="vertical"
          margin={{
            top: 8,
            right: 20,
            left: 8,
            bottom: 4,
          }}
        >
          <CartesianGrid
            strokeDasharray="4 4"
            stroke={gridStroke}
            horizontal={false}
          />

          <XAxis
            type="number"
            tick={axisTick}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            type="category"
            dataKey={xKey}
            width={125}
            tick={axisTick}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            content={<ChartTooltip />}
            cursor={{ fill: "#f4f4f5" }}
          />

          <Bar
            dataKey={yKey}
            radius={[0, 8, 8, 0]}
            barSize={16}
          >
            {normalizedData.map((_, index) => (
              <Cell
                key={index}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (type === "pie") {
    return (
      <ResponsiveContainer width="100%" height={320}>
        <PieChart
          margin={{ top: 28, right: 28, bottom: 8, left: 28 }}
          style={{ overflow: "visible" }}
        >
          <Pie
            data={normalizedData}
            dataKey={yKey}
            nameKey={xKey}
            cx="50%"
            cy="46%"
            innerRadius={42}
            outerRadius={72}
            paddingAngle={3}
            labelLine={{
              stroke: "#a1a1aa",
              strokeWidth: 1,
            }}
            label={({ name, value }) => `${name}: ${value}`}
            style={{ fontSize: 10 }}
          >
            {normalizedData.map((_, index) => (
              <Cell
                key={index}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>

          <Tooltip content={<ChartTooltip />} />

          <Legend
            verticalAlign="bottom"
            height={36}
            iconType="circle"
            wrapperStyle={{
              fontSize: "11px",
              paddingTop: 8,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  return null;
}