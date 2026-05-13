import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { formatNumber } from "../lib/utils";
import PlatformBadge from "../components/PlatformBadge";
import { Plus, Trash2, RefreshCw, ChevronDown } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const METRIC_FIELDS = [
  { key: "followers", label: "Followers" },
  { key: "likes", label: "Likes" },
  { key: "comments", label: "Comments" },
  { key: "shares", label: "Shares" },
  { key: "reach", label: "Reach" },
  { key: "impressions", label: "Impressions" },
  { key: "profileViews", label: "Profile Views" },
  { key: "ctr", label: "CTR (%)" },
  { key: "engagementRate", label: "Engagement Rate (%)" },
  { key: "storyViews", label: "Story Views" },
  { key: "videoViews", label: "Video Views" },
];

export default function AnalyticsPage() {
  const qc = useQueryClient();
  const [selectedPlatformId, setSelectedPlatformId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [chartMetric, setChartMetric] = useState("followers");
  const [form, setForm] = useState<Record<string, any>>({
    date: new Date().toISOString().split("T")[0],
    followers: "", likes: "", comments: "", shares: "", reach: "",
    impressions: "", profileViews: "", ctr: "", engagementRate: "",
    storyViews: "", videoViews: "",
  });

  const { data: platformsData } = useQuery({
    queryKey: ["platforms"],
    queryFn: async () => (await api.platforms.$get()).json(),
  });

  const { data: metricsData, isLoading } = useQuery({
    queryKey: ["metrics", selectedPlatformId],
    queryFn: async () => {
      const res = selectedPlatformId
        ? await api.metrics.$get({ query: { platformId: String(selectedPlatformId) } })
        : await api.metrics.$get();
      return res.json();
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.metrics.$post({ json: data });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["metrics"] });
      qc.invalidateQueries({ queryKey: ["metrics-summary"] });
      setShowForm(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await api.metrics[":id"].$delete({ param: { id: String(id) } });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["metrics"] });
      qc.invalidateQueries({ queryKey: ["metrics-summary"] });
    },
  });

  const platforms = platformsData?.platforms || [];
  const metrics = metricsData?.metrics || [];

  // Chart data
  const chartData = [...metrics]
    .sort((a: any, b: any) => a.date.localeCompare(b.date))
    .map((m: any) => {
      const p = platforms.find((x: any) => x.id === m.platformId);
      return {
        date: m.date,
        value: m[chartMetric] || 0,
        platform: p?.name || m.platformId,
      };
    });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlatformId) return;
    const payload: any = { platformId: selectedPlatformId, date: form.date };
    METRIC_FIELDS.forEach(({ key }) => {
      const v = form[key];
      if (v !== "") payload[key] = parseFloat(v);
    });
    addMutation.mutate(payload);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A] tracking-tight">Analytics</h1>
          <p className="text-[#6B6B6B] text-sm mt-0.5">Track and enter metrics per platform</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#0A0A0A] text-white text-sm font-semibold px-4 py-2 hover:bg-[#222] transition-colors"
        >
          <Plus size={16} />
          Add Entry
        </button>
      </div>

      {/* Platform Filter */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setSelectedPlatformId(null)}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors ${
            selectedPlatformId === null
              ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
              : "bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#0A0A0A]"
          }`}
        >
          All
        </button>
        {platforms.map((p: any) => (
          <button
            key={p.id}
            onClick={() => setSelectedPlatformId(p.id)}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors ${
              selectedPlatformId === p.id
                ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                : "bg-white text-[#6B6B6B] border-[#E5E5E5] hover:border-[#0A0A0A]"
            }`}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            {p.name}
          </button>
        ))}
      </div>

      {/* Add Entry Form */}
      {showForm && (
        <div className="bg-white border border-[#E5E5E5] rounded-lg p-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#6B6B6B] mb-4">New Entry</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-1">Platform *</label>
                <div className="relative">
                  <select
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-sm font-medium appearance-none bg-white pr-8"
                    value={selectedPlatformId || ""}
                    onChange={(e) => setSelectedPlatformId(parseInt(e.target.value))}
                    required
                  >
                    <option value="">Select platform</option>
                    {platforms.map((p: any) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-2 top-3 text-[#6B6B6B] pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-1">Date *</label>
                <input
                  type="date"
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-3 xl:grid-cols-4 gap-3">
              {METRIC_FIELDS.map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">{label}</label>
                  <input
                    type="number"
                    step="any"
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-sm tabular-nums"
                    placeholder="0"
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={addMutation.isPending}
                className="flex items-center gap-2 bg-[#0A0A0A] text-white text-sm font-semibold px-6 py-2 hover:bg-[#222] transition-colors disabled:opacity-50"
              >
                {addMutation.isPending && <RefreshCw size={14} className="animate-spin" />}
                Save Entry
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-sm font-semibold px-6 py-2 border border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A] transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Chart */}
      {metrics.length > 0 && (
        <div className="bg-white border border-[#E5E5E5] rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#6B6B6B]">Trend</h2>
            <div className="relative">
              <select
                className="border border-[#E5E5E5] px-3 py-1.5 text-xs font-semibold appearance-none bg-white pr-7"
                value={chartMetric}
                onChange={(e) => setChartMetric(e.target.value)}
              >
                {METRIC_FIELDS.map(({ key, label }) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <ChevronDown size={12} className="absolute right-2 top-2 text-[#6B6B6B] pointer-events-none" />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00C896" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#00C896" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6B6B6B" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#6B6B6B" }} tickFormatter={(v) => formatNumber(v)} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ border: "1px solid #E5E5E5", borderRadius: 6, fontSize: 12 }}
                formatter={(v: any) => [formatNumber(v), METRIC_FIELDS.find(f => f.key === chartMetric)?.label]}
              />
              <Area type="monotone" dataKey="value" stroke="#00C896" strokeWidth={2.5} fill="url(#trendGrad)" dot={{ fill: "#00C896", r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Entries Table */}
      <div className="bg-white border border-[#E5E5E5] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E5E5]">
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#6B6B6B]">
            Entries {metrics.length > 0 && <span className="text-[#0A0A0A]">({metrics.length})</span>}
          </h2>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw size={20} className="animate-spin text-[#6B6B6B]" />
          </div>
        ) : metrics.length === 0 ? (
          <div className="text-center py-12 text-[#6B6B6B]">
            <p className="font-medium">No entries yet.</p>
            <p className="text-sm mt-1">Add your first metrics entry above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E5E5E5]">
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">Platform</th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">Followers</th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">Likes</th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">Reach</th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">Engagement</th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#6B6B6B]">Video Views</th>
                  <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-widest text-[#6B6B6B]"></th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((m: any) => {
                  const p = platforms.find((x: any) => x.id === m.platformId);
                  return (
                    <tr key={m.id} className="border-b border-[#F5F5F5] hover:bg-[#FAFAFA] transition-colors">
                      <td className="px-6 py-3 text-sm font-medium text-[#6B6B6B]">{m.date}</td>
                      <td className="px-6 py-3">
                        {p && <PlatformBadge name={p.name} color={p.color} size="sm" />}
                        <span className="ml-2 text-sm font-medium text-[#0A0A0A]">{p?.name}</span>
                      </td>
                      <td className="px-6 py-3 text-sm font-bold tabular-nums">{formatNumber(m.followers || 0)}</td>
                      <td className="px-6 py-3 text-sm tabular-nums">{formatNumber(m.likes || 0)}</td>
                      <td className="px-6 py-3 text-sm tabular-nums">{formatNumber(m.reach || 0)}</td>
                      <td className="px-6 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          (m.engagementRate || 0) >= 5 ? "bg-[#00C896]/10 text-[#00C896]" :
                          (m.engagementRate || 0) >= 3 ? "bg-yellow-50 text-yellow-600" :
                          "bg-[#FF4757]/10 text-[#FF4757]"
                        }`}>
                          {(m.engagementRate || 0).toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm tabular-nums">{formatNumber(m.videoViews || 0)}</td>
                      <td className="px-6 py-3">
                        <button
                          onClick={() => deleteMutation.mutate(m.id)}
                          disabled={deleteMutation.isPending}
                          className="text-[#FF4757] hover:opacity-70 transition-opacity disabled:opacity-30"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
