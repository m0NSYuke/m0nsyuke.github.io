import {useLayoutEffect, useRef, useState} from 'react';
import {ChapterStream, NoteGrid} from '../components/Notes';
import {articles, directions} from '../lib/site';
import {tagLabel, useLang, useT} from '../lib/i18n';

const CORE_TAGS = directions.map(direction => direction.tag);
const EXTRA_TAGS = [...new Set(articles.map(item => item.tag).filter(tag => tag && !CORE_TAGS.includes(tag)))];
const FILTERS = ['全部', ...CORE_TAGS, ...EXTRA_TAGS];
const SECTION_ORDER = ['report', 'blog', 'foundation'];

// FLIP: snapshot card positions before the filter changes, animate from them after.
function useFlip(listRef, key) {
  const positions = useRef(new Map());
  const snapshot = () => {
    const list = listRef.current;
    positions.current = new Map(list ? [...list.children].map(element => [element.dataset.id, element.getBoundingClientRect()]) : []);
  };
  useLayoutEffect(() => {
    const list = listRef.current, before = positions.current;
    positions.current = new Map();
    if (!list || !before.size || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const element of list.children) {
      if (!element.animate) continue;
      const from = before.get(element.dataset.id), now = element.getBoundingClientRect();
      if (!from) element.animate([{opacity: 0, transform: 'scale(0.96)'}, {opacity: 1, transform: 'none'}], {duration: 400, easing: 'cubic-bezier(0.05, 0.7, 0.1, 1)'});
      else if (from.top !== now.top || from.left !== now.left) element.animate([{transform: `translate(${from.left - now.left}px, ${from.top - now.top}px)`}, {transform: 'none'}], {duration: 400, easing: 'cubic-bezier(0.2, 0, 0, 1)'});
    }
  }, [key]);
  return snapshot;
}

export default function Blog({topic}) {
  const lang = useLang(), t = useT();
  const filter = FILTERS.includes(topic) ? topic : '全部';
  const [sectionFilter, setSectionFilter] = useState('all');
  const listRef = useRef(null), groupRef = useRef(null), thumbRef = useRef(null);

  const availableSections = SECTION_ORDER.filter(sec => articles.some(item => item.section === sec));
  const activeSection = availableSections.includes(sectionFilter) ? sectionFilter : 'all';

  const byTag = articles.filter(item => filter === '全部' || item.tag === filter);
  const data = byTag.filter(item => activeSection === 'all' || item.section === activeSection);
  const snapshot = useFlip(listRef, `${filter}:${activeSection}`);

  useLayoutEffect(() => {
    const group = groupRef.current, thumb = thumbRef.current;
    if (!group || !thumb) return;
    let disposed = false, raf = 0;
    const sync = () => {
      if (disposed) return;
      const active = group.querySelector('[aria-checked="true"]');
      if (!active || !active.offsetWidth) return;
      thumb.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
      thumb.style.width = `${active.offsetWidth}px`;
      thumb.style.height = `${active.offsetHeight}px`;
      thumb.style.opacity = '1';
      group.dataset.thumb = '1';
      if (!thumb.dataset.animated) {
        raf = requestAnimationFrame(() => { if (!disposed) thumb.dataset.animated = '1'; });
      }
    };
    sync();
    const rafInit = requestAnimationFrame(sync);
    document.fonts?.ready.then(sync);
    const ro = new ResizeObserver(sync);
    ro.observe(group);
    return () => { disposed = true; cancelAnimationFrame(raf); cancelAnimationFrame(rafInit); ro.disconnect(); };
  }, [filter, lang]);

  const select = tag => { snapshot(); window.location.hash = tag === '全部' ? 'blog' : `blog/${encodeURIComponent(tag)}`; };
  const selectSection = sec => { snapshot(); setSectionFilter(sec); };

  const keydown = event => {
    const index = FILTERS.indexOf(filter);
    const next = {ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: FILTERS.length - 1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const group = event.currentTarget;
    const tag = FILTERS[(next + FILTERS.length) % FILTERS.length];
    select(tag);
    requestAnimationFrame(() => group.querySelector(`[data-tag="${tag}"]`)?.focus());
  };

  return <div className="container page">
    <header className="page-head">
      <h1 className="page-title" tabIndex={-1}>{t('blog.title')}</h1>
      <p className="page-lede">{t('blog.lede')}</p>
    </header>
    <div className="blog-controls">
      <div ref={groupRef} className="segmented" role="radiogroup" aria-label={t('blog.filter')} onKeyDown={keydown}>
        <span ref={thumbRef} className="segmented-thumb" aria-hidden="true"/>
        {FILTERS.map(tag => {
          const count = tag === '全部' ? articles.length : articles.filter(item => item.tag === tag).length;
          return <button key={tag} type="button" role="radio" data-tag={tag} aria-checked={filter === tag} tabIndex={filter === tag ? 0 : -1} onClick={() => select(tag)}>
            {tag === '全部' ? t('blog.all') : tagLabel(tag, lang)}<span className="segmented-count">{count}</span>
          </button>;
        })}
      </div>
      {availableSections.length > 1 && <div className="blog-types" role="radiogroup" aria-label={t('blog.typeFilter')}>
        <button type="button" role="radio" aria-checked={activeSection === 'all'} onClick={() => selectSection('all')}>
          {t('blog.allTypes')}<span className="segmented-count">{byTag.length}</span>
        </button>
        {availableSections.map(sec => {
          const count = byTag.filter(item => item.section === sec).length;
          return <button key={sec} type="button" role="radio" aria-checked={activeSection === sec} className={sec === 'report' ? 'is-report' : ''} onClick={() => selectSection(sec)}>
            {t(`section.${sec}`)}<span className="segmented-count">{count}</span>
          </button>;
        })}
      </div>}
    </div>
    <p className="visually-hidden" aria-live="polite">{t('blog.live', filter === '全部' ? '' : tagLabel(filter, lang), data.length)}</p>
    {data.length ? <NoteGrid notes={data} headingLevel="h2" listRef={listRef}/> : <div className="empty-note"><p>{t('blog.empty')}</p></div>}
    <div className="section"><ChapterStream/></div>
  </div>;
}
