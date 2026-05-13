import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { formatNumber, formatDelta } from "../lib/utils";
import { TrendingUp, TrendingDown, Users, Heart, Eye, Share2, BarChart3, MessageCircle, RefreshCw } from "lucide-react";
import PlatformBadge from "../components/PlatformBadge";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { Link } from "wouter";

export default function DashboardPage() {
  const { data: platformsData, isLoading: pLoading } = useQuery({
    queryKey: ["platforms"],
    queryFn: async () => (await api.platforms.$get()).json(),
  });

  const { data: summaryData, isLoading: sLoading } = useQuery({
    queryKey: ["metrics-summary"],
    queryFn: async () => (await api.metrics.summary.$get()).json(),
  });

  const { data: allMetrics } = useQuery({
    queryKey: ["all-metrics"],
    queryFn: async () => (await api.metrics.$get()).json(),
  });

  const isLoading = pLoading || sLoading;

  const platforms = platformsData?.platforms || [];
  const summary = summaryData?.summary || [];
  const metrics = allMetrics?.metrics || [];

  // Aggregate totals
  const totalFollowers = summary.reduce((acc: number, s: any) => acc + (s.latest?.followers || 0), 0);
  const totalFollowersDelta = summary.reduce((acc: number, s: any) => acc + (s.followersDelta || 0), 0);
  const totalLikes = summary.reduce((acc: number, s: any) => acc + (s.latest?.likes || 0), 0);
  const prevTotalLikes = summary.reduce((acc: number, s: any) => acc + (s.prev?.likes || 0), 0);
  const totalReach = summary.reduce((acc: number, s: any) => acc + (s.latest?.reach || 0), 0);
  const prevTotalReach = summary.reduce((acc: number, s: any) => acc + (s.prev?.reach || 0), 0);
  const totalImpressions = summary.reduce((acc: number, s: any) => acc + (s.latest?.impressions || 0), 0);
  const avgEngagement = summary.length > 0
    ? summary.reduce((acc: number, s: any) => acc + (s.latest?.engagementRate || 0), 0) / summary.length
    : 0;
  const prevAvgEngagement = summary.length > 0
    ? summary.reduce((acc: number, s: any) => acc + (s.prev?.engagementRate || 0), 0) / summary.length
    : 0;

  // Chart data: followers per platform
  const followersChartData = platforms.map((p: any) => {
    const s = summary.find((x: any) => x.platformId === p.id);
    return {
      name: p.name,
      followers: s?.latest?.followers || 0,
      prev: s?.prev?.followers || 0,
      color: p.color,
    };
  });

  // Engagement chart
  const engagementChartData = platforms.map((p: any) => {
    const s = summary.find((x: any) => x.platformId === p.id);
    return {
      name: p.name.replace("Twitter/X", "X").replace("Pinterest", "Pin"),
      engagement: s?.latest?.engagementRate || 0,
      fill: p.color,
    };
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex items-center gap-3 text-[#6B6B6B]">
          <RefreshCw size={20} className="animate-spin" />
          <span className="font-medium">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A] tracking-tight">Overview</h1>
          <p className="text-[#6B6B6B] text-sm mt-0.5">All platforms — last 2 entries compared</p>
        </div>
        <Link to="/compose">
          <button className="bg-[#0A0A0A] text-white text-sm font-semibold px-4 py-2 hover:bg-[#222] transition-colors duration-150">
            + New Post
          </button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Total Followers",
            value: totalFollowers,
            delta: totalFollowersDelta,
            icon: <Users size={16} />,
          },
          {
            label: "Total Likes",
            value: totalLikes,
            delta: totalLikes - prevTotalLikes,
            icon: <Heart size={16} />,
          },
          {
            label: "Total Reach",
            value: totalReach,
            delta: totalReach - prevTotalReach,
            icon: <Eye size={16} />,
          },
          {
            label: "Avg Engagement",
            value: avgEngagement,
            delta: avgEngagement - prevAvgEngagement,
            isPercent: true,
            icon: <BarChart3 size={16} />,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white border border-[#E5E5E5] rounded-lg p-5 hover:shadow-md transition-all duration-150 hover:scale-[1.01]"
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B]">
                {card.label}
              </span>
              <div className="text-[#6B6B6B]">{card.icon}</div>
            </div>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-extrabold text-[#0A0A0A] tabular-nums leading-none">
                {card.isPercent ? card.value.toFixed(1) + "%" : formatNumber(card.value)}
              </span>
              <span
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${
                  card.delta > 0
                    ? "bg-[#00C896]/10 text-[#00C896]"
                    : card.delta < 0
                    ? "bg-[#FF4757]/10 text-[#FF4757]"
                    : "bg-[#F0F0F0] text-[#6B6B6B]"
                }`}
              >
                {card.delta > 0 ? <TrendingUp size={12} /> : card.delta < 0 ? <TrendingDown size={12} /> : null}
                {formatDelta(card.delta, card.isPercent)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Followers by Platform */}
        <div className="bg-white border border-[#E5E5E5] rounded-lg p-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#6B6B6B] mb-4">Followers by Platform</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={followersChartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#6B6B6B", fontWeight: 500 }}
                tickFormatter={(v) => v.replace("Twitter/X", "X").replace("Pinterest", "Pin").replace("Instagram", "IG").replace("Facebook", "FB").replace("LinkedIn", "LI").replace("YouTube", "YT").replace("TikTok", "TT")}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#6B6B6B" }}
                tickFormatter={(v) => formatNumber(v)}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{ border: "1px solid #E5E5E5", borderRadius: 6, fontSize: 12 }}
                formatter={(value: any) => [formatNumber(value), ""]}
              />
              <Bar dataKey="followers" fill="#0A0A0A" radius={[4, 4, 0, 0]} />
              <Bar dataKey="prev" fill="#E5E5E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-[#0A0A0A] rounded-sm" /><span className="text-xs text-[#6B6B6B]">Current</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-[#E5E5E5] rounded-sm" /><span className="text-xs text-[#6B6B6B]">Previous</span></div>
          </div>
        </div>

        {/* Engagement Rate */}
        <div className="bg-white border border-[#E5E5E5] rounded-lg p-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#6B6B6B] mb-4">Engagement Rate (%)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={engagementChartData}>
              <defs>
                <linearGradient id="engGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00C896" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#00C896" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#6B6B6B", fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#6B6B6B" }}
                tickFormatter={(v) => `${v}%`}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{ border: "1px solid #E5E5E5", borderRadius: 6, fontSize: 12 }}
                formatter={(value: any) => [`${value.toFixed(2)}%`, "Engagement"]}
              />
              <Area
                type="monotone"
                dataKey="engagement"
                stroke="#00C896"
                strokeWidth={2.5}
                fill="url(#engGrad)"
                dot={{ fill: "#00C896", r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Per-Platform Table */}
      <div className="bg-white border border-[#E5E5E5] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#6B6B6B]">Platform Breakdown</h2>
          <Link to="/analytics">
            <span className="text-xs font-semibold text-[#00C896] hover:underline cursor-pointer">View all →</span>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#E5E5E5]">
                {["Platform", "Followers", "Likes", "Comments", "Shares", "Reach", "Engagement"].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {platforms.map((p: any) => {
                const s = summary.find((x: any) => x.platformId === p.id);
                const latest = s?.latest;
                return (
                  <tr key={p.id} className="border-b border-[#F5F5F5] hover:bg-[#FAFAFA] transition-colors">
                    <td className="px-6 py-4">
                      <PlatformBadge name={p.name} color={p.color} />
                    </td>
                    <td className="px-6 py-4 font-bold text-[#0A0A0A] tabular-nums">
                      {formatNumber(latest?.followers || 0)}
                      {s?.followersDelta !== 0 && (
                        <span className={`ml-2 text-xs font-semibold ${s?.followersDelta > 0 ? "text-[#00C896]" : "text-[#FF4757]"}`}>
                          {formatDelta(s?.followersDelta || 0)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-[#0A0A0A] tabular-nums">{formatNumber(latest?.likes || 0)}</td>
                    <td className="px-6 py-4 text-[#0A0A0A] tabular-nums">{formatNumber(latest?.comments || 0)}</td>
                    <td className="px-6 py-4 text-[#0A0A0A] tabular-nums">{formatNumber(latest?.shares || 0)}</td>
                    <td className="px-6 py-4 text-[#0A0A0A] tabular-nums">{formatNumber(latest?.reach || 0)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-bold ${
                          (latest?.engagementRate || 0) >= 5
                            ? "bg-[#00C896]/10 text-[#00C896]"
                            : (latest?.engagementRate || 0) >= 3
                            ? "bg-yellow-50 text-yellow-600"
                            : "bg-[#FF4757]/10 text-[#FF4757]"
                        }`}
                      >
                        {(latest?.engagementRate || 0).toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
