import React, { useEffect, useState } from 'react';
import { X, Layers, Gamepad2, Palette, BookOpen, CheckCircle2, Columns2, Sparkles } from 'lucide-react';
import type { Demon, PlayerSave } from '../types';
import { RARITY_CONFIG, getDisplayName } from '../lib/gacha';
import { DemonImage } from './DemonImage';
import { ResistBar } from './ResistBar';

interface DemonModalProps {
  demon: Demon | null;
  initialVariantId?: string;
  save: PlayerSave;
  onClose: () => void;
}

const STAT_META: Record<string, { label: string; max: number; color: string }> = {
  hp: { label: 'HP', max: 999, color: 'bg-emerald-400' },
  mp: { label: 'MP', max: 600, color: 'bg-sky-400' },
  st: { label: '力 St', max: 99, color: 'bg-rose-400' },
  vi: { label: '体 Vi', max: 99, color: 'bg-amber-400' },
  ma: { label: '魔 Ma', max: 99, color: 'bg-purple-400' },
  ag: { label: '速 Ag', max: 99, color: 'bg-cyan-400' },
  lu: { label: '运 Lu', max: 99, color: 'bg-yellow-300' },
};

export const DemonModal: React.FC<DemonModalProps> = ({
  demon,
  initialVariantId,
  save,
  onClose,
}) => {
  const [selectedArtIdx, setSelectedArtIdx] = useState(0);
  const [selectedGameIdx, setSelectedGameIdx] = useState(0);
  const [compareMode, setCompareMode] = useState(false);

  useEffect(() => {
    if (!demon) return;
    if (initialVariantId) {
      const idx = demon.artVariants.findIndex((v) => v.variantId === initialVariantId);
      setSelectedArtIdx(idx >= 0 ? idx : 0);
    } else {
      setSelectedArtIdx(0);
    }
    setSelectedGameIdx(0);
    setCompareMode(false);
  }, [demon, initialVariantId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!demon) return null;

  const activeArt = demon.artVariants[selectedArtIdx] || demon.artVariants[0];
  const activeGame = demon.gameVersions[selectedGameIdx] || demon.gameVersions[0];
  const rc = RARITY_CONFIG[activeArt?.rarity || demon.rarity];
  const ownedCount = activeArt ? save.ownedCards[activeArt.variantId] || 0 : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl border border-cyan-500/40 bg-[#0b0e18] shadow-[0_0_50px_rgba(0,229,255,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-800 bg-[#0b0e18]/95 backdrop-blur px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded ${rc.badge}`}>
                {activeArt?.rarity || demon.rarity}
              </span>
              <span className="text-xs font-semibold text-cyan-300">
                {activeGame?.race.zh || demon.primaryRace.zh} ({activeGame?.race.en || demon.primaryRace.en})
              </span>
              <span className="text-xs font-mono-tech text-slate-400">
                {demon.artVariants.length} 个立绘造型 · {demon.appearanceCount} 部作品登场
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {getDisplayName(demon.names)}
              </h2>
              <span className="text-sm font-medium text-slate-300">{demon.names.en}</span>
              {demon.names.ja && (
                <span className="text-sm text-slate-400">{demon.names.ja}</span>
              )}
              {demon.names.zhHant && demon.names.zhHant !== demon.names.zhHans && (
                <span className="text-xs text-slate-500">繁：{demon.names.zhHant}</span>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="shrink-0 rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 p-2 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-6">
          {/* Axis 1: Visual / Artist Variant Showcase */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <Layers className="w-4 h-4" />
                维度一：造型与画师立绘版本 ({demon.artVariants.length})
              </h3>
              {demon.artVariants.length >= 2 && (
                <button
                  onClick={() => setCompareMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    compareMode
                      ? 'border-amber-400/80 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  {compareMode ? '返回单图详情' : '并排对比全部画师版本'}
                </button>
              )}
            </div>

            {compareMode ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {demon.artVariants.map((v, idx) => {
                  const vOwned = save.ownedCards[v.variantId] || 0;
                  const vrc = RARITY_CONFIG[v.rarity];
                  return (
                    <div
                      key={v.variantId}
                      onClick={() => {
                        setSelectedArtIdx(idx);
                        setCompareMode(false);
                      }}
                      className={`rounded-xl border ${vrc.border} bg-slate-950/90 p-2.5 space-y-2 cursor-pointer hover:brightness-110 transition`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold text-cyan-200 truncate">{v.labelZh}</span>
                        {vOwned > 0 && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-300 font-bold">
                            已收藏×{vOwned}
                          </span>
                        )}
                      </div>
                      <DemonImage
                        src={v.imageUrl}
                        alt={`${demon.names.en} ${v.label}`}
                        className="w-full h-44 rounded-lg bg-slate-900/70"
                      />
                      <div className="space-y-0.5 text-[11px]">
                        <div className="text-white font-semibold truncate">{v.artist.zh}</div>
                        <div className="text-slate-400 text-[10px] flex items-center justify-between">
                          <span>{v.styleCategory}</span>
                          <span className="font-mono-tech">{v.label}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Main Artwork Canvas */}
                <div className="lg:col-span-5 space-y-3">
                  <div
                    className={`relative rounded-2xl border ${rc.border} bg-gradient-to-b ${rc.bg} ${rc.glow} p-3`}
                  >
                    <DemonImage
                      src={activeArt?.imageUrl}
                      alt={demon.names.en}
                      fallbackLabel={demon.names.en}
                      className="w-full h-72 sm:h-80 rounded-xl bg-slate-950/75"
                    />
                    {activeArt && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="space-y-0.5">
                          <div className="font-bold text-white flex items-center gap-1.5">
                            <Palette className="w-3.5 h-3.5 text-amber-300" />
                            画师：{activeArt.artist.zh}
                            <span className="text-slate-400 font-normal">({activeArt.artist.en})</span>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            版本：{activeArt.labelZh} · 风格：{activeArt.styleCategory}
                          </div>
                        </div>
                        {ownedCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-emerald-300 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            已抽到 ×{ownedCount}
                          </span>
                        ) : (
                          <span className="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1 text-slate-400">
                            未收录卡面
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Variant Switcher Pills */}
                  {demon.artVariants.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {demon.artVariants.map((v, idx) => {
                        const active = idx === selectedArtIdx;
                        const isOwned = (save.ownedCards[v.variantId] || 0) > 0;
                        return (
                          <button
                            key={v.variantId}
                            onClick={() => {
                              setSelectedArtIdx(idx);
                              // Also auto-sync matching game version if found
                              const gIdx = demon.gameVersions.findIndex((g) => g.gameId === v.sourceGame);
                              if (gIdx >= 0) setSelectedGameIdx(gIdx);
                            }}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs transition-all cursor-pointer ${
                              active
                                ? 'border-cyan-400 bg-cyan-500/25 text-white font-bold shadow-[0_0_12px_rgba(0,229,255,0.2)]'
                                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            {isOwned && <Sparkles className="w-3 h-3 text-emerald-400" />}
                            <span>{v.labelZh}</span>
                            {v.isRedesign && (
                              <span className="text-[9px] px-1 rounded bg-rose-500/30 text-rose-200">重绘</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Axis 2: Per-Game Compendium Stats & Lore */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Game Selector */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                        <Gamepad2 className="w-4 h-4" />
                        维度二：各出场作品数值版本 ({demon.gameVersions.length})
                      </h3>
                      <span className="text-[11px] font-mono-tech text-slate-400">
                        跨系列：{demon.series.join(' / ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                      {demon.gameVersions.map((gv, idx) => {
                        const active = idx === selectedGameIdx;
                        return (
                          <button
                            key={`${gv.gameId}-${gv.nameInGame}-${idx}`}
                            onClick={() => setSelectedGameIdx(idx)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                              active
                                ? 'border-amber-400/80 bg-amber-500/20 text-amber-100 font-bold'
                                : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                            }`}
                          >
                            {gv.gameNameZh}
                            {gv.formNote ? ` [${gv.formNote}]` : ''}
                            <span className="ml-1 font-mono-tech text-[10px] opacity-70">Lv.{gv.level}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Game Mechanics Panel */}
                  {activeGame && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                        <div>
                          <div className="text-xs text-slate-400 font-mono-tech">
                            {activeGame.gameName} ({activeGame.year}) · {activeGame.series}
                          </div>
                          <div className="text-base font-bold text-white mt-0.5 flex flex-wrap items-center gap-2">
                            <span>{activeGame.nameInGame}</span>
                            <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                              {activeGame.race.zh} / {activeGame.race.en}
                            </span>
                            {activeGame.formNote && (
                              <span className="text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 border border-rose-500/30">
                                {activeGame.formNote}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-slate-400 uppercase font-mono-tech">BASE LV</div>
                          <div className="text-2xl font-black font-mono-tech text-amber-300 leading-none">
                            {activeGame.level}
                          </div>
                        </div>
                      </div>

                      {/* Elemental Affinities */}
                      {Object.keys(activeGame.resists || {}).length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-slate-400">属性耐性表</div>
                          <ResistBar resists={activeGame.resists} />
                        </div>
                      )}

                      {/* Stats Bars */}
                      {Object.keys(activeGame.stats || {}).length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-slate-400">基础能力值</div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                            {Object.entries(activeGame.stats).map(([k, val]) => {
                              const sm = STAT_META[k] || { label: k.toUpperCase(), max: 99, color: 'bg-cyan-400' };
                              const pct = Math.min(100, Math.round((val / sm.max) * 100));
                              return (
                                <div key={k} className="space-y-0.5">
                                  <div className="flex justify-between text-[11px]">
                                    <span className="text-slate-400">{sm.label}</span>
                                    <span className="font-mono-tech font-bold text-slate-200">{val}</span>
                                  </div>
                                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                    <div className={`h-full ${sm.color}`} style={{ width: `${pct}%` }} />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Skills */}
                      {activeGame.skills && activeGame.skills.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-slate-400">代表技能</div>
                          <div className="flex flex-wrap gap-1.5">
                            {activeGame.skills.map((sk, i) => (
                              <span
                                key={`${sk.name}-${i}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-200"
                              >
                                {sk.name}
                                {sk.level > 0 && (
                                  <span className="text-[10px] font-mono-tech text-cyan-400">
                                    Lv.{sk.level}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Mythological Lore & Aliases */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                        恶魔背景与神话考据
                      </h4>
                      {demon.lore.sourceGame && (
                        <span className="text-[10px] font-mono-tech text-slate-500 uppercase">
                          SOURCE: {demon.lore.sourceGame}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {demon.lore.en || '暂无官方图鉴考据文本（该条目可通过 Wiki 补充）。'}
                    </p>
                    {demon.names.aliases.length > 0 && (
                      <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                        <span className="text-slate-500 mr-1.5">各作译名/变体名：</span>
                        {demon.names.aliases.join(' · ')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
