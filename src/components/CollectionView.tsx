import React, { useMemo } from 'react';
import { Trophy, History, Trash2, Sparkles } from 'lucide-react';
import type { GachaCard, PlayerSave, Rarity } from '../types';
import { RARITY_CONFIG, createInitialSave, getDisplayName } from '../lib/gacha';
import { DemonImage } from './DemonImage';

interface CollectionViewProps {
  cards: GachaCard[];
  save: PlayerSave;
  onUpdateSave: (next: PlayerSave) => void;
  onOpenDemon: (demonId: string, variantId?: string) => void;
}

export const CollectionView: React.FC<CollectionViewProps> = ({
  cards,
  save,
  onUpdateSave,
  onOpenDemon,
}) => {
  const cardById = useMemo(() => {
    const map = new Map<string, GachaCard>();
    for (const c of cards) map.set(c.cardId, c);
    return map;
  }, [cards]);

  const ownedList = useMemo(() => {
    const rarityWeight: Record<Rarity, number> = { UR: 5, SSR: 4, SR: 3, R: 2, N: 1 };
    return Object.entries(save.ownedCards)
      .filter(([, cnt]) => cnt > 0)
      .map(([cid, count]) => ({ card: cardById.get(cid), count }))
      .filter((x): x is { card: GachaCard; count: number } => Boolean(x.card))
      .sort(
        (a, b) =>
          rarityWeight[b.card.rarity] - rarityWeight[a.card.rarity] ||
          b.card.level - a.card.level
      );
  }, [save.ownedCards, cardById]);

  const rarityProgress = useMemo(() => {
    const tiers: Rarity[] = ['UR', 'SSR', 'SR', 'R', 'N'];
    return tiers.map((tier) => {
      const total = cards.filter((c) => c.rarity === tier).length;
      const owned = ownedList.filter((x) => x.card.rarity === tier).length;
      return { tier, total, owned };
    });
  }, [cards, ownedList]);

  const pct = cards.length > 0 ? ((ownedList.length / cards.length) * 100).toFixed(2) : '0.00';

  const handleReset = () => {
    if (window.confirm('确定要重置本地抽卡存档与收集进度吗？（不影响恶魔数据库）')) {
      onUpdateSave(createInitialSave());
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/70 p-5 space-y-2">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-400" />
            全系列立绘卡面收集度
          </div>
          <div className="text-3xl font-black font-mono-tech text-white">
            {ownedList.length} <span className="text-base text-slate-500">/ {cards.length}</span>
          </div>
          <div className="text-xs font-mono-tech text-cyan-300">完成率 {pct}% · 累计召唤 {save.totalPulls} 次</div>
        </div>

        <div className="md:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">各稀有度收集进度</span>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              重置本地存档
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2.5">
            {rarityProgress.map(({ tier, total, owned }) => {
              const rc = RARITY_CONFIG[tier];
              return (
                <div key={tier} className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                  <div className={`text-xs font-black ${rc.text}`}>{tier}</div>
                  <div className="mt-1 font-mono-tech text-sm font-bold text-white">{owned}</div>
                  <div className="font-mono-tech text-[10px] text-slate-500">/ {total}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Owned Cards Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          已召唤的恶魔版本卡库 ({ownedList.length})
        </h3>
        {ownedList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 py-14 text-center text-sm text-slate-400">
            还没有抽到任何恶魔，快去「恶魔召唤」试试十连抽吧！
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {ownedList.map(({ card, count }) => {
              const rc = RARITY_CONFIG[card.rarity];
              return (
                <button
                  key={card.cardId}
                  onClick={() => onOpenDemon(card.demonId, card.cardId)}
                  className={`rounded-xl border ${rc.border} bg-gradient-to-b ${rc.bg} p-2 text-left transition-transform hover:-translate-y-1 cursor-pointer`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded ${rc.badge}`}>{card.rarity}</span>
                    <span className="text-[10px] font-mono-tech text-slate-300">×{count}</span>
                  </div>
                  <DemonImage
                    src={card.imageUrl}
                    alt={card.names.en}
                    className="w-full aspect-square rounded-lg bg-slate-950/70"
                  />
                  <div className="mt-1.5 truncate text-xs font-bold text-white">
                    {getDisplayName(card.names)}
                  </div>
                  <div className="truncate text-[10px] text-cyan-300">{card.variantLabelZh}</div>
                  <div className="truncate text-[9px] text-slate-400">{card.artist.zh}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Pull History */}
      {save.history.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            最近召唤记录（最多保留 150 条）
          </h3>
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70 text-xs">
            {save.history.slice(0, 50).map((h, idx) => {
              const rc = RARITY_CONFIG[h.rarity];
              return (
                <div
                  key={`${h.cardId}-${h.timestamp}-${idx}`}
                  onClick={() => onOpenDemon(h.cardId.split('::')[0], h.cardId)}
                  className="py-2 px-2 flex items-center justify-between gap-2 hover:bg-slate-800/50 rounded cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${rc.badge}`}>{h.rarity}</span>
                    <span className="font-bold text-white truncate">{h.demonName}</span>
                    <span className="text-cyan-300 truncate">[{h.variantLabelZh}]</span>
                  </div>
                  <span className="font-mono-tech text-[10px] text-slate-500 shrink-0">
                    {new Date(h.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
