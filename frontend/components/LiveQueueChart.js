// LiveQueueChart.js
// Son ~5 dəqiqə (150 snapshot) üçün hər kassanın növbə sayını line chart-da göstərir.
// Snapshot tarixçəsini frontend özü saxlayır (backend hər 2s göndərir).

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from "recharts";
import { useI18n } from "../lib/i18n";

const COLORS = ["#0F5132", "#1B7A4B", "#7ED957", "#3FA66B", "#A7D58D"];

function fmt(ts, locale) {
  const d = new Date(ts);
  return d.toLocaleTimeString(locale, { minute: "2-digit", second: "2-digit" });
}

export default function LiveQueueChart({ trend, kassalar }) {
  const { t, lang } = useI18n();
  const locale = lang === "en" ? "en-US" : "az-AZ";
  // trend: [{ ts, "Kassa 1": n, "Kassa 2": n, ... }]
  if (!trend || trend.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-bravo-ink/40">
        {t("chart.collecting")}
      </div>
    );
  }
  const data = trend.map((d) => ({ ...d, label: fmt(d.ts, locale) }));
  return (
    <div className="h-56">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5efe6" />
          <XAxis dataKey="label" stroke="#0B2A1A" fontSize={11} minTickGap={32} />
          <YAxis stroke="#0B2A1A" fontSize={11} allowDecimals={false} domain={[0, "auto"]} />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine y={4} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: t("chart.call"), fontSize: 10, fill: "#b45309" }} />
          <ReferenceLine y={6} stroke="#dc2626" strokeDasharray="4 4" label={{ value: t("chart.urgent"), fontSize: 10, fill: "#991b1b" }} />
          {kassalar.map((k, i) => (
            <Line
              key={k.id}
              type="monotone"
              dataKey={k.name}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
