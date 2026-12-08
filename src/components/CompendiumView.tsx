import React, { useMemo, useState } from 'react';
import { Search, Layers, Filter, CheckCircle2, Sparkles, SlidersHorizontal } from 'lucide-react';
import type { Demon, PlayerSave, Rarity } from '../types';
import { RARITY_CONFIG, getDisplayName } from '../lib/gacha';
import { DemonImage } from './DemonImage';

interface CompendiumViewProps {
  demons: Demon[];
  save: PlayerSave;
  onOpenDemon: (demonId: string, variantId?: string) => void;
}

const SERIES_OPTIONS = ['ALL', 'SMT', 'Persona', 'Devil Summoner', 'Devil Survivor', 'Majin Tensei', 'Dx2'];
const RARITY_OPTIONS: ('ALL' | Rarity)[] = ['ALL', 'UR', 'SSR', 'SR', 'R', 'N'];
const STYLE_OPTIONS = [
  'ALL',
  '金子一马经典',
  '土居政之重绘/新绘',
  '副岛成记 / Persona',
  'SMT IV 客座画师',
  'D×2 3D',
  '复古早期版',
  '衍生作立绘',
];

export const CompendiumView: React.FC<CompendiumViewProps> = ({
  demons,
  save,
  onOpenDemon,
}) => {
  const [query, setQuery] = useState('');
  const [series, setSeries] = useState('ALL');
  const [rarity, setRarity] = useState<'ALL' | Rarity>('ALL');
  const [styleFilter, setStyleFilter] = useState('ALL');
  const [onlyMultiArt, setOnlyMultiArt] = useState(false);
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [sortBy, setSortBy] = useState<'variants' | 'appearances' | 'level' | 'name'>('variants');
  const [pageSize, setPageSize] = useState(48);

  const ownedDemonIds = useMemo(() => {
    const s = new Set<string>();
    for (const cid of Object.keys(save.ownedCards)) {
      if (save.ownedCards[cid] > 0) {
        s.add(cid.split('::')[0]);
      }
    }
    return s;
  }, [save.ownedCards]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = demons.filter((d) => {
      if (series !== 'ALL' && !d.series.includes(series)) return false;
      if (rarity !== 'ALL' && d.rarity !== rarity) return false;
      if (onlyMultiArt && d.artVariants.length < 2) return false;
      if (onlyOwned && !ownedDemonIds.has(d.id)) return false;
      if (styleFilter !== 'ALL' && !d.artVariants.some((v) => v.styleCategory === styleFilter)) {
        return false;
      }
      if (q) {
        const hay = [
          d.names.en,
          d.names.ja,
          d.names.zhHans,
          d.names.zhHant,
          ...d.names.aliases,
          d.primaryRace.en,
          d.primaryRace.zh,
          ...d.allRaces,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'variants') {
        return b.artVariants.length - a.artVariants.length || b.appearanceCount - a.appearanceCount;
      }
      if (sortBy === 'appearances') {
        return b.appearanceCount - a.appearanceCount || b.maxLevel - a.maxLevel;
      }
      if (sortBy === 'level') {
        return b.maxLevel - a.maxLevel || b.appearanceCount - a.appearanceCount;
      }
      return a.names.en.localeCompare(b.names.en);
    });
    return list;
  }, [demons, query, series, rarity, styleFilter, onlyMultiArt, onlyOwned, sortBy, ownedDemonIds]);

  const visible = filtered.slice(0, pageSize);

  return (
    <div className="space-y-5">
      {/* Filter Console */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-4 space-y-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPageSize(48);
              }}
              placeholder="搜索恶魔中文名 / 英文名 / 日文名 / 种族（例：奥丁、Odin、ジャックフロスト、魔人、Lucifer）..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="variants" className="bg-slate-900">按立绘版本数排序</option>
                <option value="appearances" className="bg-slate-900">按出场作品数排序</option>
                <option value="level" className="bg-slate-900">按最高等级排序</option>
                <option value="name" className="bg-slate-900">按英文名排序</option>
              </select>
            </div>

            <button
              onClick={() => setOnlyMultiArt((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                onlyMultiArt
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-slate-700/80 bg-slate-950/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              仅看多立绘版本 (2+)
            </button>

            <button
              onClick={() => setOnlyOwned((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                onlyOwned
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-700/80 bg-slate-950/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              仅看已抽到
            </button>
          </div>
        </div>

        {/* Series & Rarity & Style pills */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 inline-flex items-center gap-1 mr-1">
              <Filter className="w-3 h-3" />系列:
            </span>
            {SERIES_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setSeries(s);
                  setPageSize(48);
                }}
                className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                  series === s
                    ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200 font-semibold'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s === 'ALL' ? '全部系列' : s}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 mr-1">稀有度:</span>
            {RARITY_OPTIONS.map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRarity(r);
                  setPageSize(48);
                }}
                className={`px-2 py-1 rounded-lg border font-mono-tech transition-colors cursor-pointer ${
                  rarity === r
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-200 font-bold'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {r === 'ALL' ? '全部' : r}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 mr-1">画风/画师:</span>
            <select
              value={styleFilter}
              onChange={(e) => {
                setStyleFilter(e.target.value);
                setPageSize(48);
              }}
              className="rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-1 text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              {STYLE_OPTIONS.map((st) => (
                <option key={st} value={st} className="bg-slate-900">
                  {st === 'ALL' ? '全部画风版本' : st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          匹配到 <strong className="text-white font-mono-tech">{filtered.length}</strong> 位恶魔（当前展示{' '}
          <strong className="text-cyan-300 font-mono-tech">{visible.length}</strong> 位）
        </span>
        <span className="hidden sm:inline">点击任意恶魔可查看并排画师立绘对比 & 各代作品数值差异</span>
      </div>

      {/* Demon Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {visible.map((d) => {
          const rc = RARITY_CONFIG[d.rarity];
          const primaryArt = d.artVariants[0];
          const ownedVariantsCount = d.artVariants.filter(
            (v) => (save.ownedCards[v.variantId] || 0) > 0
          ).length;

          return (
            <button
              key={d.id}
              onClick={() => onOpenDemon(d.id)}
              className={`group relative rounded-xl border ${
                ownedVariantsCount > 0 ? rc.border : 'border-slate-800/90 hover:border-cyan-500/50'
              } bg-gradient-to-b from-slate-900/90 to-slate-950/95 p-2 text-left transition-all hover:-translate-y-1 cursor-pointer flex flex-col`}
            >
              {/* Top Row */}
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className={`text-[9px] px-1.5 py-0.5 rounded ${rc.badge}`}>{d.rarity}</span>
                <div className="flex items-center gap-1">
                  {d.artVariants.length > 1 && (
                    <span className="text-[9px] font-mono-tech px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {d.artVariants.length}造型
                    </span>
                  )}
                  <span className="text-[9px] font-mono-tech px-1 py-0.5 rounded bg-slate-800/90 text-slate-300">
                    {d.appearanceCount}作
                  </span>
                </div>
              </div>

              {/* Portrait */}
              <div className="relative rounded-lg bg-slate-950/80 border border-white/5 overflow-hidden">
                <DemonImage
                  src={primaryArt?.imageUrl}
                  alt={d.names.en}
                  fallbackLabel={d.names.en}
                  className="w-full aspect-square"
                />
                {ownedVariantsCount > 0 && (
                  <div className="absolute top-1.5 right-1.5 rounded-full bg-emerald-500/90 text-slate-950 p-0.5 shadow">
                    <Sparkles className="w-3 h-3" />
                  </div>
                )}
                {primaryArt && (
                  <div className="absolute bottom-1 left-1 right-1 truncate text-[9px] px-1.5 py-0.5 rounded bg-slate-950/85 text-slate-300">
                    {primaryArt.labelZh}
                  </div>
                )}
              </div>

              {/* Names & Race */}
              <div className="mt-2 space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] text-cyan-400 truncate">
                    {d.primaryRace.zh || d.primaryRace.en}
                  </span>
                  <span className="text-[10px] font-mono-tech text-slate-500">Lv.{d.maxLevel}</span>
                </div>
                <div className="text-xs font-bold text-white truncate">
                  {getDisplayName(d.names)}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {d.names.en}
                  {d.names.ja ? ` · ${d.names.ja}` : ''}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Load More */}
      {visible.length < filtered.length && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setPageSize((n) => n + 48)}
            className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-6 py-2.5 text-sm font-semibold text-cyan-200 transition-colors cursor-pointer"
          >
            加载更多恶魔（还有 {filtered.length - visible.length} 位）
          </button>
        </div>
      )}
    </div>
  );
};
