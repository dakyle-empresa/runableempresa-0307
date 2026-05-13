import { PLATFORM_ICONS } from "../lib/utils";

interface PlatformBadgeProps {
  name: string;
  color: string;
  size?: "sm" | "md" | "lg";
}

export default function PlatformBadge({ name, color, size = "md" }: PlatformBadgeProps) {
  const icon = PLATFORM_ICONS[name] || name[0];
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-10 h-10 text-base",
  };

  return (
    <div className="flex items-center gap-2">
      <div
        className={`${sizeClasses[size]} rounded-lg flex items-center justify-center font-bold text-white`}
        style={{ backgroundColor: color }}
      >
        {icon}
      </div>
      {size !== "sm" && (
        <span className="font-semibold text-[#0A0A0A] text-sm">{name}</span>
      )}
    </div>
  );
}
