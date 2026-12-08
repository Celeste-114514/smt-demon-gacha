import React from 'react';

const ELEM_LABELS: Record<string, { zh: string; short: string; color: string }> = {
  phys: { zh: '物理', short: '物', color: 'text-orange-300' },
  gun: { zh: '枪击', short: '枪', color: 'text-amber-300' },
  fire: { zh: '火焰', short: '火', color: 'text-red-400' },
  ice: { zh: '冰冻', short: '冰', color: 'text-sky-300' },
  elec: { zh: '电击', short: '电', color: 'text-yellow-300' },
  force: { zh: '冲击', short: '冲', color: 'text-emerald-300' },
  wind: { zh: '疾风', short: '风', color: 'text-teal-300' },
  psy: { zh: '念动', short: '念', color: 'text-pink-300' },
  nuke: { zh: '核热', short: '核', color: 'text-cyan-300' },
  light: { zh: '破魔', short: '破', color: 'text-yellow-200' },
  dark: { zh: '咒杀', short: '咒', color: 'text-purple-300' },
  earth: { zh: '地变', short: '地', color: 'text-amber-400' },
  mind: { zh: '精神', short: '精', color: 'text-fuchsia-300' },
  mystic: { zh: '神秘', short: '秘', color: 'text-violet-300' },
  almighty: { zh: '万能', short: '万', color: 'text-slate-200' },
};

const VAL_STYLE: Record<string, { zh: string; cls: string }> = {
  wk: { zh: '弱', cls: 'bg-rose-500/25 text-rose-300 border-rose-500/50 font-bold' },
  rs: { zh: '耐', cls: 'bg-sky-500/20 text-sky-300 border-sky-500/40 font-semibold' },
  nu: { zh: '无', cls: 'bg-slate-200/15 text-slate-100 border-slate-300/40 font-bold' },
  rp: { zh: '反', cls: 'bg-amber-500/25 text-amber-300 border-amber-400/50 font-bold' },
  ab: { zh: '吸', cls: 'bg-emerald-500/25 text-emerald-300 border-emerald-400/50 font-bold' },
  '-': { zh: '-', cls: 'bg-slate-900/60 text-slate-600 border-slate-800' },
};

const ELEM_ORDER = ['phys', 'gun', 'fire', 'ice', 'elec', 'force', 'wind', 'psy', 'nuke', 'light', 'dark'];

export const ResistBar: React.FC<{ resists: Record<string, string>; compact?: boolean }> = ({
  resists,
  compact = false,
}) => {
  const keys = Object.keys(resists || {});
  if (keys.length === 0) return null;

  const ordered = [
    ...ELEM_ORDER.filter((k) => k in resists),
    ...keys.filter((k) => !ELEM_ORDER.includes(k)),
  ];

  // In compact mode, show only non-neutral affinities to keep cards super clean
  const displayKeys = compact ? ordered.filter((k) => resists[k] && resists[k] !== '-') : ordered;
  if (displayKeys.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1">
      {displayKeys.map((k) => {
        const val = resists[k] || '-';
        const el = ELEM_LABELS[k] || { zh: k, short: k.slice(0, 2), color: 'text-slate-300' };
        const st = VAL_STYLE[val] || VAL_STYLE['-'];
        return (
          <div
            key={k}
            title={`${el.zh}: ${st.zh}`}
            className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[10px] leading-none ${st.cls}`}
          >
            <span className={el.color}>{compact ? el.short : el.zh}</span>
            <span>{st.zh}</span>
          </div>
        );
      })}
    </div>
  );
};
