import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { PLATFORM_ICONS } from "../lib/utils";
import { Send, Clock, Trash2, RefreshCw, CheckCircle2, FileEdit, Calendar } from "lucide-react";

export default function ComposePage() {
  const qc = useQueryClient();
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [scheduleMode, setScheduleMode] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");

  const { data: platformsData } = useQuery({
    queryKey: ["platforms"],
    queryFn: async () => (await api.platforms.$get()).json(),
  });

  const { data: postsData, isLoading } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => (await api.posts.$get()).json(),
  });

  const createPost = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.posts.$post({ json: data });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
      setContent("");
      setImageUrl("");
      setSelectedPlatforms([]);
      setScheduledAt("");
      setScheduleMode(false);
    },
  });

  const deletePost = useMutation({
    mutationFn: async (id: number) => {
      const res = await api.posts[":id"].$delete({ param: { id: String(id) } });
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });

  const publishPost = useMutation({
    mutationFn: async (id: number) => {
      const res = await api.posts[":id"].$put({
        param: { id: String(id) },
        json: { status: "published", publishedAt: new Date().toISOString() },
      });
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });

  const platforms = platformsData?.platforms || [];
  const posts: any[] = postsData?.posts || [];

  const togglePlatform = (name: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || selectedPlatforms.length === 0) return;
    createPost.mutate({
      content,
      imageUrl,
      platforms: selectedPlatforms,
      status: scheduleMode && scheduledAt ? "scheduled" : "draft",
      scheduledAt: scheduleMode ? scheduledAt : "",
    });
  };

  const statusColor: Record<string, string> = {
    draft: "bg-[#F0F0F0] text-[#6B6B6B]",
    scheduled: "bg-blue-50 text-blue-600",
    published: "bg-[#00C896]/10 text-[#00C896]",
  };

  const statusIcon: Record<string, React.ReactNode> = {
    draft: <FileEdit size={12} />,
    scheduled: <Calendar size={12} />,
    published: <CheckCircle2 size={12} />,
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A] tracking-tight">Compose</h1>
        <p className="text-[#6B6B6B] text-sm mt-0.5">Write once, post everywhere</p>
      </div>

      {/* Compose Form */}
      <div className="bg-white border border-[#E5E5E5] rounded-lg p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Platform picker */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-[#6B6B6B] mb-3">
              Platforms *
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setSelectedPlatforms(
                    selectedPlatforms.length === platforms.length
                      ? []
                      : platforms.map((p: any) => p.name)
                  )
                }
                className={`px-3 py-2 text-xs font-bold border transition-colors ${
                  selectedPlatforms.length === platforms.length
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
                }`}
              >
                All
              </button>
              {platforms.map((p: any) => {
                const selected = selectedPlatforms.includes(p.name);
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => togglePlatform(p.name)}
                    className={`flex items-center gap-2 px-3 py-2 text-xs font-bold border transition-all ${
                      selected
                        ? "text-white border-transparent"
                        : "border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
                    }`}
                    style={selected ? { backgroundColor: p.color, borderColor: p.color } : {}}
                  >
                    <span>{PLATFORM_ICONS[p.name] || p.name[0]}</span>
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-[#6B6B6B] mb-2">
              Content *
            </label>
            <textarea
              className="w-full border border-[#E5E5E5] px-4 py-3 text-sm resize-none focus:outline-none focus:border-[#0A0A0A] transition-colors"
              rows={5}
              placeholder="What do you want to share today?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
            <div className="flex justify-between text-xs text-[#6B6B6B] mt-1">
              <span>{content.length} chars</span>
              {content.length > 280 && <span className="text-yellow-600">⚠ Twitter limit: 280</span>}
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-[#6B6B6B] mb-2">
              Image URL (optional)
            </label>
            <input
              type="url"
              className="w-full border border-[#E5E5E5] px-4 py-2 text-sm focus:outline-none focus:border-[#0A0A0A] transition-colors"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>

          {/* Schedule toggle */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setScheduleMode(!scheduleMode)}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-bold border transition-colors ${
                scheduleMode ? "bg-[#0A0A0A] text-white border-[#0A0A0A]" : "border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A]"
              }`}
            >
              <Clock size={14} />
              Schedule
            </button>
            {scheduleMode && (
              <input
                type="datetime-local"
                className="border border-[#E5E5E5] px-3 py-2 text-sm focus:outline-none focus:border-[#0A0A0A]"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
              />
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={createPost.isPending || !content.trim() || selectedPlatforms.length === 0}
              className="flex items-center gap-2 bg-[#0A0A0A] text-white text-sm font-semibold px-6 py-2.5 hover:bg-[#222] transition-colors disabled:opacity-40"
            >
              {createPost.isPending ? (
                <RefreshCw size={14} className="animate-spin" />
              ) : scheduleMode ? (
                <Clock size={14} />
              ) : (
                <Send size={14} />
              )}
              {scheduleMode ? "Schedule Post" : "Save as Draft"}
            </button>
            {createPost.isSuccess && (
              <div className="flex items-center gap-2 text-[#00C896] text-sm font-semibold">
                <CheckCircle2 size={16} /> Saved!
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Posts List */}
      <div className="bg-white border border-[#E5E5E5] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E5E5]">
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#6B6B6B]">
            Posts {posts.length > 0 && <span className="text-[#0A0A0A]">({posts.length})</span>}
          </h2>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw size={20} className="animate-spin text-[#6B6B6B]" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 text-[#6B6B6B]">
            <p className="font-medium">No posts yet.</p>
            <p className="text-sm mt-1">Compose your first post above.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#F5F5F5]">
            {posts.map((post: any) => {
              const postPlatforms: string[] = (() => {
                try { return JSON.parse(post.platforms); } catch { return []; }
              })();
              return (
                <div key={post.id} className="px-6 py-5 hover:bg-[#FAFAFA] transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#0A0A0A] font-medium leading-relaxed line-clamp-2">
                        {post.content}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${statusColor[post.status] || statusColor.draft}`}>
                          {statusIcon[post.status]}
                          {post.status}
                        </span>
                        {postPlatforms.map((name) => {
                          const p = platforms.find((x: any) => x.name === name);
                          return (
                            <span
                              key={name}
                              className="px-2 py-0.5 rounded-full text-xs font-bold text-white"
                              style={{ backgroundColor: p?.color || "#666" }}
                            >
                              {PLATFORM_ICONS[name] || name[0]} {name}
                            </span>
                          );
                        })}
                        {post.scheduledAt && (
                          <span className="text-xs text-[#6B6B6B] flex items-center gap-1">
                            <Clock size={11} /> {new Date(post.scheduledAt).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {post.status !== "published" && (
                        <button
                          onClick={() => publishPost.mutate(post.id)}
                          disabled={publishPost.isPending}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00C896] text-white text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          <CheckCircle2 size={12} /> Publish
                        </button>
                      )}
                      <button
                        onClick={() => deletePost.mutate(post.id)}
                        disabled={deletePost.isPending}
                        className="text-[#FF4757] hover:opacity-70 transition-opacity disabled:opacity-30"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
