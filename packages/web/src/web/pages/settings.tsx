import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { PLATFORM_COLORS } from "../lib/utils";
import { Pencil, Check, X, RefreshCw, Plus } from "lucide-react";
import PlatformBadge from "../components/PlatformBadge";

export default function SettingsPage() {
  const qc = useQueryClient();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", handle: "", color: "#000000" });

  const { data: platformsData, isLoading } = useQuery({
    queryKey: ["platforms"],
    queryFn: async () => (await api.platforms.$get()).json(),
  });

  const updatePlatform = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await api.platforms[":id"].$put({ param: { id: String(id) }, json: data });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["platforms"] });
      setEditingId(null);
    },
  });

  const addPlatform = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.platforms.$post({ json: data });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["platforms"] });
      setShowAdd(false);
      setAddForm({ name: "", handle: "", color: "#000000" });
    },
  });

  const deletePlatform = useMutation({
    mutationFn: async (id: number) => {
      const res = await api.platforms[":id"].$delete({ param: { id: String(id) } });
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["platforms"] }),
  });

  const platforms = platformsData?.platforms || [];

  return (
    <div className="space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A] tracking-tight">Settings</h1>
        <p className="text-[#6B6B6B] text-sm mt-0.5">Manage your platforms and handles</p>
      </div>

      {/* Platforms */}
      <div className="bg-white border border-[#E5E5E5] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#6B6B6B]">Platforms</h2>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-bold px-3 py-2 hover:bg-[#222] transition-colors"
          >
            <Plus size={14} /> Add Platform
          </button>
        </div>

        {showAdd && (
          <div className="px-6 py-4 bg-[#FAFAFA] border-b border-[#E5E5E5]">
            <div className="flex gap-3 flex-wrap items-end">
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Name</label>
                <input
                  className="border border-[#E5E5E5] px-3 py-2 text-sm focus:outline-none focus:border-[#0A0A0A]"
                  placeholder="Platform name"
                  value={addForm.name}
                  onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Handle</label>
                <input
                  className="border border-[#E5E5E5] px-3 py-2 text-sm focus:outline-none focus:border-[#0A0A0A]"
                  placeholder="@handle"
                  value={addForm.handle}
                  onChange={(e) => setAddForm({ ...addForm, handle: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="w-10 h-9 border border-[#E5E5E5] cursor-pointer"
                    value={addForm.color}
                    onChange={(e) => setAddForm({ ...addForm, color: e.target.value })}
                  />
                  <input
                    className="border border-[#E5E5E5] px-3 py-2 text-sm w-24 focus:outline-none focus:border-[#0A0A0A]"
                    value={addForm.color}
                    onChange={(e) => setAddForm({ ...addForm, color: e.target.value })}
                  />
                </div>
              </div>
              <button
                onClick={() => addPlatform.mutate(addForm)}
                disabled={addPlatform.isPending || !addForm.name}
                className="flex items-center gap-1.5 bg-[#00C896] text-white text-xs font-bold px-4 py-2 hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {addPlatform.isPending ? <RefreshCw size={12} className="animate-spin" /> : <Check size={12} />}
                Save
              </button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw size={20} className="animate-spin text-[#6B6B6B]" />
          </div>
        ) : (
          <div className="divide-y divide-[#F5F5F5]">
            {platforms.map((p: any) => (
              <div key={p.id} className="px-6 py-4">
                {editingId === p.id ? (
                  <div className="flex gap-3 flex-wrap items-end">
                    <div>
                      <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Name</label>
                      <input
                        className="border border-[#E5E5E5] px-3 py-2 text-sm focus:outline-none focus:border-[#0A0A0A]"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Handle</label>
                      <input
                        className="border border-[#E5E5E5] px-3 py-2 text-sm focus:outline-none focus:border-[#0A0A0A]"
                        value={editForm.handle}
                        onChange={(e) => setEditForm({ ...editForm, handle: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          className="w-10 h-9 border border-[#E5E5E5] cursor-pointer"
                          value={editForm.color}
                          onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                        />
                        <input
                          className="border border-[#E5E5E5] px-3 py-2 text-sm w-24 focus:outline-none focus:border-[#0A0A0A]"
                          value={editForm.color}
                          onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => updatePlatform.mutate({ id: p.id, data: editForm })}
                        disabled={updatePlatform.isPending}
                        className="flex items-center gap-1 bg-[#00C896] text-white text-xs font-bold px-3 py-2"
                      >
                        <Check size={12} /> Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="flex items-center gap-1 border border-[#E5E5E5] text-[#6B6B6B] text-xs font-bold px-3 py-2 hover:border-[#0A0A0A]"
                      >
                        <X size={12} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <PlatformBadge name={p.name} color={p.color} size="lg" />
                      <div>
                        <p className="text-xs text-[#6B6B6B] font-medium">{p.handle || "—"}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }} />
                          <span className="text-xs font-mono text-[#6B6B6B]">{p.color}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setEditingId(p.id); setEditForm({ name: p.name, handle: p.handle, color: p.color }); }}
                        className="flex items-center gap-1 text-xs font-bold px-3 py-2 border border-[#E5E5E5] text-[#6B6B6B] hover:border-[#0A0A0A] transition-colors"
                      >
                        <Pencil size={12} /> Edit
                      </button>
                      <button
                        onClick={() => deletePlatform.mutate(p.id)}
                        disabled={deletePlatform.isPending}
                        className="text-[#FF4757] hover:opacity-70 transition-opacity disabled:opacity-30 px-2"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
