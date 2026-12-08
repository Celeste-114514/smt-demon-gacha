import React, { useMemo, useState } from 'react';
import { Sparkles, Flame, RotateCcw, FastForward, Coins, Layers, Eye } from 'lucide-react';
import type { GachaCard, PlayerSave, PullResult } from '../types';
import { BANNERS, PITY_HARD, PULL_COST, RARITY_CONFIG, executeSummon, getDisplayName } from '../lib/gacha';
import { DemonImage } from './DemonImage';
import { ResistBar } from './ResistBar';

interface GachaViewProps {
  cards: GachaCard[];
  save: PlayerSave;
  onUpdateSave: (next: PlayerSave) => void;
  onOpenDemon: (demonId: string, variantId?: string) => void;
}

export const GachaView: React.FC<GachaViewProps> = ({
  cards,
  save,
  onUpdateSave,
  onOpenDemon,
}) => {
  const [bannerId, setBannerId] = useState(BANNERS[0].id);
  const [lastResults, setLastResults] = useState<PullResult[]>([]);
  const [summoning, setSummoning] = useState(false);
  const [fastMode, setFastMode] = useState(false);
  const [pullSeq, setPullSeq] = useState(0);

  const activeBanner = useMemo(
    () => BANNERS.find((b) => b.id === bannerId) || BANNERS[0],
    [bannerId]
  );

  const bannerPool = useMemo(() => {
    const filtered = cards.filter(activeBanner.filter);
    return filtered.length > 0 ? filtered : cards;
  }, [cards, activeBanner]);

  // Showcase 5 iconic UR/SSR cards from current banner
  const featuredCards = useMemo(() => {
    const priority = ['odin', 'lucifer', 'jack-frost', 'shiva', 'lilith', 'metatron', 'alice', 'yoshitsune', 'arsene', 'beelzebub', 'pixie', 'zeus'];
    const picked: GachaCard[] = [];
    const usedDemons = new Set<string>();
    for (const slug of priority) {
      const found = bannerPool.find((c) => c.demonId === slug && (c.rarity === 'UR' || c.rarity === 'SSR' || c.rarity === 'SR'));
      if (found && !usedDemons.has(found.demonId)) {
        picked.push(found);
        usedDemons.add(found.demonId);
      }
      if (picked.length >= 5) break;
    }
    if (picked.length < 5) {
      for (const c of bannerPool) {
        if ((c.rarity === 'UR' || c.rarity === 'SSR') && !usedDemons.has(c.demonId)) {
          picked.push(c);
          usedDemons.add(c.demonId);
          if (picked.length >= 5) break;
        }
      }
    }
    return picked;
  }, [bannerPool]);

  const handleSummon = (count: 1 | 10) => {
    const cost = count * PULL_COST;
    if (save.gems < cost || bannerPool.length === 0 || summoning) return;

    if (fastMode) {
      const { results, nextSave } = executeSummon(bannerPool, count, activeBanner.id, save);
      setLastResults(results);
      setPullSeq((n) => n + 1);
      onUpdateSave(nextSave);
      return;
    }

    setSummoning(true);
    setTimeout(() => {
      const { results, nextSave } = executeSummon(bannerPool, count, activeBanner.id, save);
      setLastResults(results);
      setPullSeq((n) => n + 1);
      onUpdateSave(nextSave);
      setSummoning(false);
    }, 520);
  };

  const handleFreeRefill = () => {
    onUpdateSave({
      ...save,
      gems: save.gems + 16000,
    });
  };

  const pityPct = Math.min(100, (save.pityCount / PITY_HARD) * 100);
  const ownedInBanner = useMemo(
    () => bannerPool.filter((c) => (save.ownedCards[c.cardId] || 0) > 0).length,
    [bannerPool, save.ownedCards]
  );

  return (
    <div className="space-y-6">
      {/* Banner Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {BANNERS.map((b) => {
          const isActive = b.id === bannerId;
          const count = cards.filter(b.filter).length;
          return (
            <button
              key={b.id}
              onClick={() => setBannerId(b.id)}
              className={`group text-left rounded-xl border p-3 transition-all cursor-pointer ${
                isActive
                  ? 'border-cyan-400/80 bg-cyan-950/35 shadow-[0_0_20px_rgba(0,229,255,0.18)]'
                  : 'border-slate-800/90 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900/80'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span
                  className={`text-[10px] font-mono-tech px-1.5 py-0.5 rounded ${
                    isActive ? 'bg-cyan-400/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {b.tag}
                </span>
                <span className="text-[11px] font-mono-tech text-slate-400">{count} 卡</span>
              </div>
              <div className={`text-xs font-bold leading-snug line-clamp-1 ${isActive ? 'text-white' : 'text-slate-300'}`}>
                {b.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Banner Stage */}
      <div
        className={`relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-br ${activeBanner.accent} p-5 md:p-7`}
      >
        <div className="absolute inset-0 bg-[#07080d]/60 backdrop-blur-[2px]" />
        <div className="relative z-10 flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
          <div className="max-w-xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-cyan-300 tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              {activeBanner.subtitle}
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              {activeBanner.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{activeBanner.description}</p>

            {/* Pool & Pity Info */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <div className="rounded-lg bg-slate-950/75 border border-slate-800 px-3 py-1.5 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-slate-400">卡池收集:</span>
                <span className="font-mono-tech font-bold text-white">
                  {ownedInBanner} / {bannerPool.length}
                </span>
              </div>
              <div className="rounded-lg bg-slate-950/75 border border-slate-800 px-3 py-1.5 flex items-center gap-2">
                <Flame className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-slate-400">UR 保底计数:</span>
                <span className="font-mono-tech font-bold text-rose-300">
                  {save.pityCount} / {PITY_HARD}
                </span>
              </div>
              <div className="text-[11px] font-mono-tech text-slate-400">
                UR 3% · SSR 9% · SR 22% · 十连必出 SR+
              </div>
            </div>

            {/* Pity progress bar */}
            <div className="w-full max-w-md h-1.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-500 transition-all duration-300"
                style={{ width: `${pityPct}%` }}
              />
            </div>
          </div>

          {/* Featured Preview Strip */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 max-w-full">
            {featuredCards.map((c) => {
              const rc = RARITY_CONFIG[c.rarity];
              return (
                <button
                  key={c.cardId}
                  onClick={() => onOpenDemon(c.demonId, c.cardId)}
                  className={`relative shrink-0 w-24 sm:w-28 rounded-xl border ${rc.border} bg-gradient-to-b ${rc.bg} p-1.5 text-left transition-transform hover:-translate-y-1 cursor-pointer`}
                  title="点击查看全部立绘与作品版本"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-[9px] px-1 py-0.5 rounded ${rc.badge}`}>{c.rarity}</span>
                    <span className="text-[9px] font-mono-tech text-slate-400 truncate max-w-[54px]">
                      {c.variantLabel}
                    </span>
                  </div>
                  <DemonImage
                    src={c.imageUrl}
                    alt={c.names.en}
                    className="w-full h-24 rounded-lg bg-slate-950/60"
                  />
                  <div className="mt-1.5 truncate text-[11px] font-bold text-white">
                    {getDisplayName(c.names)}
                  </div>
                  <div className="truncate text-[9px] text-slate-400">{c.artist.zh}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Controls */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              disabled={save.gems < PULL_COST || summoning}
              onClick={() => handleSummon(1)}
              className="group relative inline-flex items-center gap-2.5 rounded-xl border border-cyan-400/70 bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-40 disabled:cursor-not-allowed px-5 py-3 text-sm font-bold text-cyan-100 transition-all cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.18)]"
            >
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <span>单次召唤 ×1</span>
              <span className="font-mono-tech text-xs px-2 py-0.5 rounded bg-slate-950/80 text-cyan-300">
                {PULL_COST} 魔石
              </span>
            </button>

            <button
              disabled={save.gems < PULL_COST * 10 || summoning}
              onClick={() => handleSummon(10)}
              className="group relative inline-flex items-center gap-2.5 rounded-xl border border-amber-400/80 bg-gradient-to-r from-amber-500/30 via-rose-500/30 to-cyan-500/25 hover:brightness-115 disabled:opacity-40 disabled:cursor-not-allowed px-6 py-3 text-sm font-black text-white transition-all cursor-pointer shadow-[0_0_26px_rgba(251,191,36,0.28)]"
            >
              <Flame className="w-4 h-4 text-amber-300" />
              <span>十连仪式召唤 ×10</span>
              <span className="font-mono-tech text-xs px-2 py-0.5 rounded bg-slate-950/80 text-amber-300">
                {PULL_COST * 10} 魔石
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setFastMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                fastMode
                  ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              <FastForward className="w-3.5 h-3.5" />
              极速出卡
            </button>
            <button
              onClick={handleFreeRefill}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-2 text-xs font-semibold text-emerald-300 transition-colors cursor-pointer"
              title="测试模式：免费补充 16,000 魔石"
            >
              <Coins className="w-3.5 h-3.5" />
              +16,000 魔石
            </button>
          </div>
        </div>
      </div>

      {/* Summoning Ritual Overlay / Results Grid */}
      {summoning ? (
        <div className="rounded-2xl border border-cyan-500/40 bg-slate-950/85 py-20 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="relative flex items-center justify-center w-24 h-24">
            <div className="absolute inset-0 rounded-full border-2 border-cyan-400 summon-ring" />
            <div className="w-16 h-16 rounded-full border-2 border-amber-400/80 border-t-transparent animate-spin" />
            <Sparkles className="absolute w-7 h-7 text-cyan-300" />
          </div>
          <p className="mt-5 font-mono-tech text-sm tracking-[0.25em] text-cyan-300 uppercase">
            COMP SUMMONING PROGRAM EXECUTING...
          </p>
        </div>
      ) : lastResults.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              本次召唤结果（点击任意卡牌可切换该恶魔的全部画师/作品版本）
            </h3>
            <button
              onClick={() => setLastResults([])}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              清空结果区
            </button>
          </div>

          <div
            key={pullSeq}
            className={`grid gap-3.5 ${
              lastResults.length === 1
                ? 'grid-cols-1 max-w-xs mx-auto'
                : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
            }`}
          >
            {lastResults.map((res, idx) => {
              const { card } = res;
              const rc = RARITY_CONFIG[card.rarity];
              const isHigh = card.rarity === 'UR' || card.rarity === 'SSR';
              return (
                <button
                  key={`${card.cardId}-${idx}`}
                  onClick={() => onOpenDemon(card.demonId, card.cardId)}
                  style={{ animationDelay: `${idx * 55}ms` }}
                  className={`animate-card-reveal group relative overflow-hidden rounded-xl border ${rc.border} bg-gradient-to-b ${rc.bg} ${rc.glow} ${
                    isHigh ? 'holo-sheen' : ''
                  } p-2.5 text-left flex flex-col transition-transform hover:-translate-y-1.5 cursor-pointer`}
                >
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${rc.badge}`}>
                      {card.rarity}
                    </span>
                    <div className="flex items-center gap-1">
                      {res.isNew ? (
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950">
                          NEW
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono-tech px-1.5 py-0.5 rounded bg-slate-900/90 text-slate-300 border border-slate-700">
                          +{res.duplicateCount}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Artwork */}
                  <div className="relative rounded-lg bg-slate-950/75 border border-white/5 overflow-hidden">
                    <DemonImage
                      src={card.imageUrl}
                      alt={card.names.en}
                      className="w-full aspect-[4/4.2]"
                    />
                    <div className="absolute bottom-1 left-1 right-1 flex items-center justify-between gap-1">
                      <span className="truncate text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-950/85 text-cyan-200 border border-cyan-500/30">
                        {card.variantLabelZh}
                      </span>
                      {card.variantCount > 1 && (
                        <span className="shrink-0 text-[9px] font-mono-tech px-1 py-0.5 rounded bg-amber-500/25 text-amber-200 border border-amber-400/40">
                          {card.variantCount}版
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Demon Info */}
                  <div className="mt-2 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] text-cyan-400 font-medium truncate">
                          {card.race.zh || card.race.en}
                        </span>
                        <span className="text-[10px] font-mono-tech text-slate-400">
                          Lv.{card.level}
                        </span>
                      </div>
                      <div className="text-sm font-black text-white truncate">
                        {getDisplayName(card.names)}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {card.names.en}
                        {card.names.ja ? ` · ${card.names.ja}` : ''}
                      </div>
                    </div>

                    <div className="pt-1.5 border-t border-white/5 space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="truncate">{card.artist.zh}</span>
                        <span className="inline-flex items-center gap-0.5 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <Eye className="w-3 h-3" />详情
                        </span>
                      </div>
                      <ResistBar resists={card.resists} compact />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 py-14 text-center space-y-2">
          <p className="text-slate-300 font-semibold">点击上方「单次召唤」或「十连仪式召唤」启动恶魔召唤程序</p>
          <p className="text-xs text-slate-500">
            同一恶魔的不同画师重绘版（如金子一马版 vs 土居政之版）与不同作品立绘均可独立抽取并对比收藏
          </p>
        </div>
      )}
    </div>
  );
};
