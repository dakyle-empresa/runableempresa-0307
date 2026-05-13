import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { formatNumber, formatDelta } from "../lib/utils";

interface MetricCardProps {
  label: string;
  value: number;
  delta?: number;
  isPercent?: boolean;
  prefix?: string;
  suffix?: string;
  icon?: React.ReactNode;
  accent?: string;
}

export default function MetricCard({
  label,
  value,
  delta = 0,
  isPercent = false,
  prefix = "",
  suffix = "",
  icon,
  accent = "#00C896",
}: MetricCardProps) {
  const isPositive = delta > 0;
  const isNeutral = delta === 0;

  return (
    <div className="bg-white border border-[#E5E5E5] rounded-lg p-5 hover:shadow-md transition-all duration-150 hover:scale-[1.01] animate-fadeIn">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B]">
          {label}
        </span>
        {icon && (
          <div className="text-[#6B6B6B]">{icon}</div>
        )}
      </div>

      <div className="flex items-end justify-between">
        <div>
          <span className="text-3xl font-extrabold text-[#0A0A0A] tabular-nums leading-none">
            {prefix}{isPercent ? value.toFixed(1) : formatNumber(value)}{suffix}
            {isPercent && "%"}
          </span>
        </div>
        <div
          className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${
            isNeutral
              ? "bg-[#F0F0F0] text-[#6B6B6B]"
              : isPositive
              ? "bg-[#00C896]/10 text-[#00C896]"
              : "bg-[#FF4757]/10 text-[#FF4757]"
          }`}
        >
          {isNeutral ? (
            <Minus size={12} />
          ) : isPositive ? (
            <TrendingUp size={12} />
          ) : (
            <TrendingDown size={12} />
          )}
          {formatDelta(delta, isPercent)}
        </div>
      </div>
    </div>
  );
}
