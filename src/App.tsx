import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, BookOpen, Trophy, Database, Coins, Flame } from 'lucide-react';
import type { Demon, GachaCard, MetaBundle, PlayerSave } from './types';
import { loadSave, persistSave } from './lib/gacha';
import { GachaView } from './components/GachaView';
import { CompendiumView } from './components/CompendiumView';
import { CollectionView } from './components/CollectionView';
import { StatsView } from './components/StatsView';
import { DemonModal } from './components/DemonModal';

type TabId = 'gacha' | 'compendium' | 'collection' | 'stats';

export default function App() {
  const [tab, setTab] = useState<TabId>('gacha');
  const [demons, setDemons] = useState<Demon[]>([]);
  const [cards, setCards] = useState<GachaCard[]>([]);
  const [meta, setMeta] = useState<MetaBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [save, setSave] = useState<PlayerSave>(() => loadSave());
  const [modalState, setModalState] = useState<{ demonId: string; variantId?: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      try {
        const [compRes, cardsRes, metaRes] = await Promise.all([
          fetch('https://cdn.jsdelivr.net/gh/Celeste-114514/smt-demon-gacha@main/public/data/compendium.json'),
          fetch('https://cdn.jsdelivr.net/gh/Celeste-114514/smt-demon-gacha@main/public/data/cards.json'),
          fetch('https://cdn.jsdelivr.net/gh/Celeste-114514/smt-demon-gacha@main/public/data/meta.json'),
        ]);
        if (!compRes.ok || !cardsRes.ok || !metaRes.ok) {
          throw new Error('无法加载恶魔数据库文件，请确认已运行数据采集管线。');
        }
        const [compData, cardsData, metaData] = await Promise.all([
          compRes.json(),
          cardsRes.json(),
          metaRes.json(),
        ]);
        if (!cancelled) {
          setDemons(compData);
          setCards(cardsData);
          setMeta(metaData);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : String(e));
          setLoading(false);
        }
      }
    }
    boot();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpdateSave = (next: PlayerSave) => {
    setSave(next);
    persistSave(next);
  };

  const demonById = useMemo(() => {
    const m = new Map<string, Demon>();
    for (const d of demons) m.set(d.id, d);
    return m;
  }, [demons]);

  const activeDemon = modalState ? demonById.get(modalState.demonId) || null : null;
  const ownedCount = Object.values(save.ownedCards).filter((c) => c > 0).length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Cathedral Terminal Header */}
      <header className="sticky top-0 z-30 border-b border-cyan-500/20 bg-[#07080d]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl border border-cyan-400/60 bg-gradient-to-br from-cyan-500/30 to-rose-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(0,229,255,0.25)]">
              <Sparkles className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-white leading-tight">
                邪教之馆 <span className="text-cyan-400 font-display text-sm tracking-widest ml-1">COMPENDIUM GACHA</span>
              </h1>
              <p className="text-[11px] text-slate-400">
                女神转生全系列 · 多画师/多作品版本恶魔召唤与恶魔全书
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/90 p-1">
            {[
              { id: 'gacha' as TabId, label: '恶魔召唤', icon: Sparkles },
              { id: 'compendium' as TabId, label: '多版本全书', icon: BookOpen },
              { id: 'collection' as TabId, label: `我的卡库 (${ownedCount})`, icon: Trophy },
              { id: 'stats' as TabId, label: '数据管线', icon: Database },
            ].map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-[0_0_12px_rgba(0,229,255,0.18)]'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Currency HUD */}
          <div className="flex items-center gap-2 text-xs font-mono-tech">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-amber-200">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-bold">{save.gems.toLocaleString()}</span>
              <span className="text-[10px] text-amber-300/70">魔石</span>
            </div>
            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-rose-200">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span className="font-bold">{save.essence.toLocaleString()}</span>
              <span className="text-[10px] text-rose-300/70">精髓</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {loading ? (
          <div className="py-28 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
            <p className="font-mono-tech text-xs tracking-widest text-cyan-300 uppercase">
              LOADING MEGATEN MULTI-VERSION COMPENDIUM...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-500/50 bg-rose-950/30 p-6 text-center text-rose-200">
            {error}
          </div>
        ) : (
          <>
            {tab === 'gacha' && (
              <GachaView
                cards={cards}
                save={save}
                onUpdateSave={handleUpdateSave}
                onOpenDemon={(demonId, variantId) => setModalState({ demonId, variantId })}
              />
            )}
            {tab === 'compendium' && (
              <CompendiumView
                demons={demons}
                save={save}
                onOpenDemon={(demonId, variantId) => setModalState({ demonId, variantId })}
              />
            )}
            {tab === 'collection' && (
              <CollectionView
                cards={cards}
                save={save}
                onUpdateSave={handleUpdateSave}
                onOpenDemon={(demonId, variantId) => setModalState({ demonId, variantId })}
              />
            )}
            {tab === 'stats' && meta && <StatsView meta={meta} demons={demons} />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-[#05060a] py-4 text-center text-[11px] text-slate-500">
        Megami Tensei Multi-Version Compendium & Gacha MVP · 数据来源于开源合体数据库 (aqiu384 / dx2_fusion) 与 Megami Tensei Wiki · 仅供学习与同人研究
      </footer>

      {/* Multi-Version Demon Detail Modal */}
      <DemonModal
        demon={activeDemon}
        initialVariantId={modalState?.variantId}
        save={save}
        onClose={() => setModalState(null)}
      />
    </div>
  );
}
