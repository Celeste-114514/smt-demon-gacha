import React from 'react';
import { Database, Download, Layers, Gamepad2, Palette, Globe } from 'lucide-react';
import type { Demon, MetaBundle } from '../types';

interface StatsViewProps {
  meta: MetaBundle;
  demons: Demon[];
}

export const StatsView: React.FC<StatsViewProps> = ({ meta, demons }) => {
  const { stats, games } = meta;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(demons, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `megaten-demons-full-${demons.length}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const gamesSorted = [...games].sort((a, b) => b.year - a.year);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/70 p-4">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Database className="w-4 h-4 text-cyan-400" />
            规范化恶魔主条目
          </div>
          <div className="text-3xl font-black font-mono-tech text-white mt-1.5">
            {stats.totalCanonicalDemons.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            含立绘 {stats.demonsWithArt} 位 · 含考据 {stats.demonsWithLore} 位
          </div>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-slate-900/70 p-4">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-amber-400" />
            独立造型/立绘卡面
          </div>
          <div className="text-3xl font-black font-mono-tech text-amber-300 mt-1.5">
            {stats.totalCollectibleCards.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            其中 {stats.multiArtVariantDemons} 位恶魔拥有 2+ 造型版本
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/70 p-4">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Gamepad2 className="w-4 h-4 text-emerald-400" />
            跨作品图鉴数值条目
          </div>
          <div className="text-3xl font-black font-mono-tech text-emerald-300 mt-1.5">
            {stats.totalGameVersionEntries.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            覆盖全女神转生系 {stats.totalGames} 部游戏
          </div>
        </div>

        <div className="rounded-2xl border border-rose-500/30 bg-slate-900/70 p-4">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-rose-400" />
            多语言译名覆盖
          </div>
          <div className="text-3xl font-black font-mono-tech text-rose-300 mt-1.5">
            {stats.demonsWithJapaneseName} <span className="text-sm text-slate-400">日文</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            官方中文译名 {stats.demonsWithChineseName} 位（可持续扩展）
          </div>
        </div>
      </div>

      {/* Export Banner */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-white">完整结构化多版本恶魔数据库（JSON）</div>
          <div className="text-xs text-slate-400 mt-0.5">
            由离线管线 01_build_base_db.py + 02_enrich_wiki_variants.py 自动采集与清洗生成，可直接用于二次开发或导入后端数据库。
          </div>
        </div>
        <button
          onClick={handleExportJson}
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/70 bg-cyan-500/20 hover:bg-cyan-500/30 px-4 py-2.5 text-xs font-bold text-cyan-100 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          导出完整 JSON ({stats.totalCanonicalDemons} 位恶魔)
        </button>
      </div>

      {/* Artists & Style Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Palette className="w-4 h-4 text-amber-400" />
            画师与版本流派分布（按卡面数量）
          </h3>
          <div className="space-y-2.5">
            {stats.topArtists.map(([artist, cnt]) => {
              const pct = Math.max(2, Math.round((cnt / stats.totalCollectibleCards) * 100));
              return (
                <div key={artist} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200 font-medium">{artist}</span>
                    <span className="font-mono-tech text-cyan-300">{cnt} 张卡面</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-amber-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Series Breakdown */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-4 h-4 text-cyan-400" />
            六大子系列恶魔覆盖数
          </h3>
          <div className="space-y-2.5">
            {Object.entries(stats.seriesBreakdown)
              .sort((a, b) => b[1] - a[1])
              .map(([ser, cnt]) => {
                const pct = Math.round((cnt / stats.totalCanonicalDemons) * 100);
                return (
                  <div key={ser} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-200 font-medium">{ser}</span>
                      <span className="font-mono-tech text-emerald-300">
                        {cnt} 位恶魔 ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Full Games Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
        <h3 className="text-sm font-bold text-white">已采集的全部 {games.length} 部女神转生作品清单</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {gamesSorted.map((g) => (
            <div
              key={g.id}
              className="rounded-xl border border-slate-800/90 bg-slate-950/70 px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{g.zh}</div>
                <div className="text-[10px] text-slate-400 truncate">
                  {g.en} · {g.year}
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono-tech">
                  {g.demonCount} 恶魔
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
