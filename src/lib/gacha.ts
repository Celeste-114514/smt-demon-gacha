import type { GachaCard, PlayerSave, PullResult, Rarity } from '../types';

export interface GachaBanner {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  accent: string;
  description: string;
  filter: (card: GachaCard) => boolean;
}

export const BANNERS: GachaBanner[] = [
  {
    id: 'grand-all',
    title: '邪教之馆 · 全系列常驻召唤',
    subtitle: 'MEGATEN GRAND COMPENDIUM',
    tag: '全系列收录',
    accent: 'from-cyan-500/30 via-indigo-500/20 to-rose-500/25',
    description: '收录真·女神转生正传、Persona、恶魔召唤师、恶魔幸存者、魔神转生、D×2 全部可收集版本卡面。',
    filter: () => true,
  },
  {
    id: 'artist-redesign',
    title: '画师重绘对照 · 多造型专场',
    subtitle: 'KANEKO × DOI × GUEST REDESIGNS',
    tag: '多版本精选',
    accent: 'from-amber-500/30 via-rose-500/25 to-purple-500/25',
    description: '专注收录拥有 2 种以上不同立绘/画师重绘版本的经典恶魔（奥丁、路西法、莉莉丝、杰克霜精、宙斯等）。',
    filter: (c) => c.variantCount >= 2 || c.isRedesign,
  },
  {
    id: 'smt-mainline',
    title: '真·女神转生正传卡池',
    subtitle: 'SHIN MEGAMI TENSEI I ~ V VENGEANCE',
    tag: '正传血统',
    accent: 'from-emerald-500/25 via-cyan-500/20 to-slate-900',
    description: '仅包含 SMT I / II / if / III / 奇妙之旅 / IV / IV FINAL / V / V Vengeance 正传体系恶魔卡面。',
    filter: (c) => c.series === 'SMT' || c.allSeries.includes('SMT'),
  },
  {
    id: 'persona-summoner',
    title: 'Persona & 恶魔召唤师联合池',
    subtitle: 'PERSONA · SOUL HACKERS · RAIDOU · DESU',
    tag: '衍生人气',
    accent: 'from-rose-500/30 via-fuchsia-500/20 to-amber-500/20',
    description: '女神异闻录全系列（P1~P5R/P3R/P5X）、灵魂骇客 1/2、葛叶雷道与恶魔幸存者主题卡池。',
    filter: (c) =>
      c.series === 'Persona' ||
      c.series === 'Devil Summoner' ||
      c.series === 'Devil Survivor' ||
      c.allSeries.includes('Persona') ||
      c.allSeries.includes('Devil Summoner'),
  },
  {
    id: 'dx2-local',
    title: 'D×2 3D 全立绘高速专场',
    subtitle: 'D×2 LIBERATION · LOCAL HD PORTRAITS',
    tag: '本地高清',
    accent: 'from-violet-500/30 via-cyan-500/20 to-blue-600/20',
    description: 'D×2 真·女神转生 Liberation 3D 官方立绘与异世界形态卡池，全部图片已本地化缓存，瞬时加载。',
    filter: (c) => c.sourceGame === 'dx2',
  },
];

export const RARITY_CONFIG: Record<
  Rarity,
  {
    label: string;
    stars: number;
    rate: number;
    essence: number;
    border: string;
    bg: string;
    badge: string;
    glow: string;
    text: string;
  }
> = {
  UR: {
    label: 'UR 神话',
    stars: 5,
    rate: 0.03,
    essence: 500,
    border: 'border-rose-400/90',
    bg: 'from-rose-950/90 via-amber-950/70 to-slate-950',
    badge: 'bg-gradient-to-r from-rose-500 via-amber-400 to-rose-500 text-slate-950 font-black',
    glow: 'shadow-[0_0_28px_rgba(251,113,133,0.45)]',
    text: 'text-rose-300',
  },
  SSR: {
    label: 'SSR 传说',
    stars: 5,
    rate: 0.09,
    essence: 180,
    border: 'border-amber-400/80',
    bg: 'from-amber-950/80 via-slate-900 to-slate-950',
    badge: 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-extrabold',
    glow: 'shadow-[0_0_22px_rgba(251,191,36,0.35)]',
    text: 'text-amber-300',
  },
  SR: {
    label: 'SR 精锐',
    stars: 4,
    rate: 0.22,
    essence: 60,
    border: 'border-cyan-400/70',
    bg: 'from-cyan-950/70 via-slate-900 to-slate-950',
    badge: 'bg-cyan-400 text-slate-950 font-bold',
    glow: 'shadow-[0_0_16px_rgba(34,211,238,0.25)]',
    text: 'text-cyan-300',
  },
  R: {
    label: 'R 常规',
    stars: 3,
    rate: 0.34,
    essence: 20,
    border: 'border-indigo-400/45',
    bg: 'from-indigo-950/50 via-slate-900 to-slate-950',
    badge: 'bg-indigo-500/80 text-white font-semibold',
    glow: '',
    text: 'text-indigo-300',
  },
  N: {
    label: 'N 基础',
    stars: 2,
    rate: 0.32,
    essence: 10,
    border: 'border-slate-600/60',
    bg: 'from-slate-800/60 via-slate-900 to-slate-950',
    badge: 'bg-slate-600 text-slate-100 font-medium',
    glow: '',
    text: 'text-slate-300',
  },
};

export const PULL_COST = 160;
export const PITY_HARD = 80;
export const PITY_SOFT = 65;

const STORAGE_KEY = 'smt_demon_gacha_save_v1';

export function createInitialSave(): PlayerSave {
  return {
    gems: 16000,
    essence: 0,
    pityCount: 0,
    totalPulls: 0,
    ownedCards: {},
    history: [],
  };
}

export function loadSave(): PlayerSave {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSave();
    const parsed = JSON.parse(raw);
    return {
      ...createInitialSave(),
      ...parsed,
      ownedCards: parsed.ownedCards || {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return createInitialSave();
  }
}

export function persistSave(save: PlayerSave) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore quota errors
  }
}

export function getDisplayName(names: { en: string; zhHans: string; zhHant: string }): string {
  return names.zhHans || names.zhHant || names.en;
}

function rollRarity(pity: number, guaranteeSrPlus: boolean): Rarity {
  if (pity + 1 >= PITY_HARD) return 'UR';
  const extraUr = pity >= PITY_SOFT ? (pity - PITY_SOFT + 1) * 0.05 : 0;
  const urRate = Math.min(0.85, RARITY_CONFIG.UR.rate + extraUr);
  const ssrRate = RARITY_CONFIG.SSR.rate;
  const srRate = RARITY_CONFIG.SR.rate;
  const rRate = RARITY_CONFIG.R.rate;

  const r = Math.random();
  if (r < urRate) return 'UR';
  if (r < urRate + ssrRate) return 'SSR';
  if (guaranteeSrPlus) return 'SR';
  if (r < urRate + ssrRate + srRate) return 'SR';
  if (r < urRate + ssrRate + srRate + rRate) return 'R';
  return 'N';
}

export function executeSummon(
  pool: GachaCard[],
  count: 1 | 10,
  bannerId: string,
  prevSave: PlayerSave
): { results: PullResult[]; nextSave: PlayerSave } {
  const byRarity: Record<Rarity, GachaCard[]> = {
    UR: [],
    SSR: [],
    SR: [],
    R: [],
    N: [],
  };
  for (const c of pool) {
    byRarity[c.rarity]?.push(c);
  }

  const pickFrom = (target: Rarity): GachaCard => {
    const order: Rarity[] = [target, 'SSR', 'SR', 'R', 'N', 'UR'];
    for (const tier of order) {
      if (byRarity[tier].length > 0) {
        return byRarity[tier][Math.floor(Math.random() * byRarity[tier].length)];
      }
    }
    return pool[Math.floor(Math.random() * pool.length)];
  };

  let pity = prevSave.pityCount;
  let essence = prevSave.essence;
  const owned = { ...prevSave.ownedCards };
  const newHistory = [...prevSave.history];
  const results: PullResult[] = [];
  let hasSrPlus = false;
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const forceSrPlus = count === 10 && i === 9 && !hasSrPlus;
    const rarity = rollRarity(pity, forceSrPlus);
    const card = pickFrom(rarity);

    if (card.rarity === 'UR') {
      pity = 0;
    } else {
      pity += 1;
    }
    if (card.rarity === 'UR' || card.rarity === 'SSR' || card.rarity === 'SR') {
      hasSrPlus = true;
    }

    const prevCount = owned[card.cardId] || 0;
    const isNew = prevCount === 0;
    owned[card.cardId] = prevCount + 1;
    const refund = isNew ? 0 : RARITY_CONFIG[card.rarity].essence;
    essence += refund;

    results.push({
      card,
      isNew,
      duplicateCount: prevCount + 1,
      essenceRefund: refund,
      timestamp: now + i,
      bannerId,
    });

    newHistory.unshift({
      cardId: card.cardId,
      demonName: getDisplayName(card.names),
      variantLabelZh: card.variantLabelZh,
      rarity: card.rarity,
      bannerId,
      timestamp: now + i,
    });
  }

  const nextSave: PlayerSave = {
    gems: Math.max(0, prevSave.gems - count * PULL_COST),
    essence,
    pityCount: pity,
    totalPulls: prevSave.totalPulls + count,
    ownedCards: owned,
    history: newHistory.slice(0, 150),
  };

  return { results, nextSave };
}
