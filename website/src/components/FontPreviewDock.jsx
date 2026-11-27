import {useEffect, useState} from 'react';
import {X} from '@phosphor-icons/react';
import {useLang} from '../lib/i18n';

const KEY = 'font-preset';
const PRESETS = [
  ['google', 'Google', 'Google'],
  ['anthropic', 'Anthropic 精修', 'Anthropic+'],
  ['hybrid', '混合', 'Hybrid'],
  ['baseline', 'v0 原始', 'v0 Base'],
];
const VALID = new Set(PRESETS.map(([id]) => id));

function initialPreset() {
  try {
    const param = new URLSearchParams(window.location.search).get('font');
    if (VALID.has(param)) return param;
    const saved = localStorage.getItem(KEY);
    if (VALID.has(saved)) return saved;
  } catch {}
  return 'google';
}

export default function FontPreviewDock() {
  const lang = useLang();
  const [preset, setPreset] = useState(initialPreset);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-font', preset);
    try { localStorage.setItem(KEY, preset); } catch {}
  }, [preset]);

  useEffect(() => {
    const onKey = event => {
      if (!event.altKey) return;
      const idx = {'1': 0, '2': 1, '3': 2, '4': 3}[event.key];
      if (idx !== undefined) { event.preventDefault(); setPreset(PRESETS[idx][0]); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (collapsed) {
    return <button type="button" className="font-dock-reopen" onClick={() => setCollapsed(false)}>
      {lang === 'zh' ? '字体对比' : 'Fonts'}
    </button>;
  }

  return <aside className="font-dock" role="region" aria-label={lang === 'zh' ? '字体对比预览' : 'Typography preview'}>
    <span className="font-dock-label">{lang === 'zh' ? '字体对比' : 'Type'}</span>
    {PRESETS.map(([id, zh, en], i) => (
      <button key={id} type="button" aria-pressed={preset === id} title={`Alt+${i + 1}`} onClick={() => setPreset(id)}>
        {lang === 'zh' ? zh : en}
      </button>
    ))}
    <button type="button" className="font-dock-close" aria-label={lang === 'zh' ? '收起字体对比条' : 'Collapse font switcher'} onClick={() => setCollapsed(true)}>
      <X size={14} aria-hidden="true"/>
    </button>
  </aside>;
}
