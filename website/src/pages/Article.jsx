import {useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {ArrowLeft, ArrowRight, CaretDown} from '@phosphor-icons/react';
import '../styles/article.css';
import {BlogList, TagPill} from '../components/Notes';
import {copyText} from '../components/Toast';
import {articleHref, articles, formatDate, loadFullContent, readingMinutes, SITE_URL} from '../lib/site';
import {noteSummary, noteTitle, tagLabel, useLang, useT} from '../lib/i18n';
import {renderArticle} from '../lib/markdown';

function useReadingProgress(ref, progressRef) {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = ref.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const total = rect.height - innerHeight * .6;
      const value = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      document.documentElement.style.setProperty('--reading-progress', value.toFixed(4));
      if (progressRef?.current) progressRef.current.textContent = `${Math.round(value * 100)}%`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); document.documentElement.style.removeProperty('--reading-progress'); };
  }, [ref, progressRef]);
}

function useActiveHeading(container, headings) {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!headings.length || !container.current) return;
    const elements = headings.map(heading => container.current.querySelector(`#${CSS.escape(heading.id)}`)).filter(Boolean);
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target.id) : visible.delete(entry.target.id));
      const first = elements.find(element => visible.has(element.id));
      if (first) setActive(first.id);
      else {
        const above = elements.filter(element => element.getBoundingClientRect().top < 120);
        setActive(above.length ? above[above.length - 1].id : elements[0].id);
      }
    }, {rootMargin: '-80px 0px -60% 0px'});
    elements.forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [headings]);
  return active;
}

function scrollToSection(id) {
  const element = document.getElementById(id);
  if (!element) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView({behavior: reduced ? 'instant' : 'smooth', block: 'start'});
  element.setAttribute('tabindex', '-1');
  element.focus({preventScroll: true});
}

function Toc({item, headings, active, progressRef, mobile = false}) {
  const t = useT();
  const activeParent = useMemo(() => {
    let currentH2 = '';
    for (const heading of headings) {
      if (heading.level === 2) currentH2 = heading.id;
      if (heading.id === active) return heading.level === 2 ? heading.id : currentH2;
    }
    return '';
  }, [headings, active]);

  const links = headings.map(heading => {
    const isCurrent = active === heading.id;
    const isParentActive = heading.level === 2 && activeParent === heading.id && !isCurrent;
    return <li key={heading.id} className={`toc-item toc-level-${heading.level}${isCurrent ? ' is-active' : ''}${isParentActive ? ' is-branch-active' : ''}`}>
      <a href={`#${item.kind}/${item.id}/${heading.id}`} aria-current={isCurrent ? 'location' : undefined} onClick={event => {
        event.preventDefault();
        history.replaceState(null, '', `#${item.kind}/${item.id}/${heading.id}`);
        scrollToSection(heading.id);
        if (mobile) event.currentTarget.closest('details')?.removeAttribute('open');
      }}>{heading.text}</a>
    </li>;
  });

  if (mobile) {
    return <details className="toc-mobile">
      <summary>
        <span className="toc-mobile-label"><span className="toc-mobile-dot" aria-hidden="true"/>{t('article.tocTitle')}</span>
        <span className="toc-mobile-right">
          <span className="toc-count">{t('article.tocSections', headings.length)}</span>
          <CaretDown size={15} aria-hidden="true"/>
        </span>
      </summary>
      <nav aria-label={t('article.tocLabel')}><ol className="toc-list" role="list">{links}</ol></nav>
    </details>;
  }

  return <nav className="toc" aria-label={t('article.tocLabel')}>
    <div className="toc-head">
      <p className="toc-title">{t('article.tocTitle')}</p>
      <span ref={progressRef} className="toc-progress" aria-hidden="true">0%</span>
    </div>
    <div className="toc-track">
      <span className="toc-rail-fill" aria-hidden="true"/>
      <ol className="toc-list" role="list">{links}</ol>
    </div>
  </nav>;
}

export default function Article({item, section}) {
  const lang = useLang(), t = useT();
  const [state, setState] = useState({status: 'loading', html: '', headings: [], isEn: false});
  const [figureSlots, setFigureSlots] = useState([]);
  const [figuresRegistry, setFiguresRegistry] = useState(null);
  const articleRef = useRef(null), bodyRef = useRef(null), progressRef = useRef(null);
  useReadingProgress(articleRef, progressRef);
  const active = useActiveHeading(bodyRef, state.headings);
  const markup = useMemo(() => ({__html: state.html}), [state.html]);

  useEffect(() => {
    let cancelled = false;
    setFigureSlots([]);
    setState({status: 'loading', html: '', headings: [], isEn: false});
    loadFullContent()
      .then(data => data.items.find(entry => entry.id === item.id))
      .then(full => {
        const entry = full || item;
        const isEn = lang === 'en' && Boolean(entry.bodyEn);
        const localized = {
          ...entry,
          title: noteTitle(entry, lang),
          body: isEn ? entry.bodyEn : entry.body,
        };
        return renderArticle(localized).then(result => ({...result, isEn}));
      })
      .then(result => { if (!cancelled) setState({status: 'ready', ...result}); })
      .catch(() => { if (!cancelled) setState({status: 'error', html: '', headings: [], isEn: false}); });
    return () => { cancelled = true; };
  }, [item.id, lang]);

  // Mount bespoke interactive / static figures only when the article requests them.
  useEffect(() => {
    if (state.status !== 'ready' || !bodyRef.current) { setFigureSlots([]); return; }
    const nodes = [...bodyRef.current.querySelectorAll('[data-figure]')];
    if (!nodes.length) { setFigureSlots([]); return; }
    let cancelled = false;
    const slots = nodes.map((el, index) => ({el, id: el.dataset.figure, itemId: item.id, lang, key: `${item.id}-${lang}-${index}-${el.dataset.figure}`}));
    import('../components/figures').then(({FIGURES}) => {
      if (!cancelled) {
        setFiguresRegistry(() => FIGURES);
        setFigureSlots(slots);
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [state.status, state.html, item.id, lang]);

  useEffect(() => {
    if (state.status === 'ready' && section) requestAnimationFrame(() => scrollToSection(section));
  }, [state.status, section]);

  // Copy buttons and heading anchors inside the rendered Markdown.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const click = event => {
      const copy = event.target.closest('.copy-code');
      if (copy) {
        const code = copy.closest('.code-block').querySelector('code').innerText;
        copyText(code, t('article.copied'));
        copy.textContent = t('article.copiedShort');
        clearTimeout(copy.timer);
        copy.timer = setTimeout(() => { copy.textContent = t('article.copy'); }, 1500);
        return;
      }
      const anchor = event.target.closest('.heading-anchor');
      if (anchor) {
        event.preventDefault();
        const hash = anchor.getAttribute('href');
        history.replaceState(null, '', hash);
        copyText(`${SITE_URL}/${hash}`, t('article.linkCopied'));
        scrollToSection(anchor.dataset.anchor);
      }
    };
    body.addEventListener('click', click);
    return () => body.removeEventListener('click', click);
  }, [state.html, lang]);

  const ordered = useMemo(() => [...articles].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)), []);
  const index = ordered.findIndex(entry => entry.id === item.id);
  const previous = ordered[index - 1], next = ordered[index + 1];
  const related = articles.filter(entry => entry.tag === item.tag && entry.id !== item.id).slice(0, 3);
  const others = related.length ? related : articles.filter(entry => entry.id !== item.id && entry !== previous && entry !== next).slice(0, 2);

  return <div className="article-page">
    <div className="reading-progress" aria-hidden="true"/>
    <article className="container article" ref={articleRef} aria-labelledby="article-title">
      <a className="back-link" href="#blog"><ArrowLeft size={18} aria-hidden="true"/>{t('article.all')}</a>
      <header className="article-head">
        <div className="article-meta">
          <TagPill tag={item.tag}/>
          <span className={`section-badge ${item.section === 'report' ? 'is-report' : ''}`}>{t(`section.${item.section}`)}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={item.date}>{formatDate(item.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{t('article.minutes', readingMinutes(item, lang))}</span>
          {item.updated && <><span aria-hidden="true">·</span><span>{t('article.updated')} <time dateTime={item.updated}>{formatDate(item.updated)}</time></span></>}
        </div>
        <h1 id="article-title" className="article-title" tabIndex={-1}>{noteTitle(item, lang)}</h1>
        <p className="article-lede">{noteSummary(item, lang)}</p>
        {item.sample && <p className="status-label"><span className="living-dot" aria-hidden="true"/>{t('article.growing')}</p>}
        {!item.hasEn && t('article.onlyZh') && <p className="article-lang-note">{t('article.onlyZh')}</p>}
      </header>
      <div className="article-layout">
        <div className="article-main">
          {state.headings.length > 1 && <Toc item={item} headings={state.headings} active={active} mobile/>}
          {state.status === 'loading' && <div className="prose-skeleton" role="status"><span className="visually-hidden">{t('article.loading')}</span><i/><i/><i/><i/></div>}
          {state.status === 'error' && <p className="notice" role="alert">{t('article.loadError')}</p>}
          <div key={`${item.id}-${lang}`} className="prose" lang={state.isEn ? 'en' : 'zh-CN'} ref={bodyRef} dangerouslySetInnerHTML={markup}/>
          {figuresRegistry && figureSlots.filter(slot => slot.itemId === item.id && slot.lang === lang && slot.el.isConnected).map(slot => {
            const Figure = figuresRegistry[slot.id];
            return Figure ? createPortal(<Figure/>, slot.el, slot.key) : null;
          })}
        </div>
        {state.headings.length > 1 && <aside className="article-aside"><Toc item={item} headings={state.headings} active={active} progressRef={progressRef}/></aside>}
      </div>
      <nav className="article-pager" aria-label={t('article.pager')}>
        {previous ? <a className="pager-link" href={articleHref(previous)}><span><ArrowLeft size={16} aria-hidden="true"/>{t('article.prev')}</span><strong>{noteTitle(previous, lang)}</strong></a> : <span/>}
        {next ? <a className="pager-link next" href={articleHref(next)}><span>{t('article.next')}<ArrowRight size={16} aria-hidden="true"/></span><strong>{noteTitle(next, lang)}</strong></a> : <span/>}
      </nav>
      {others.length > 0 && <section className="related" aria-labelledby="related-title">
        <h2 id="related-title" className="related-title">{related.length ? t('article.moreTag', tagLabel(item.tag, lang)) : t('article.others')}</h2>
        <BlogList notes={others} headingLevel="h3" compact/>
      </section>}
    </article>
  </div>;
}
