import {useEffect, useState} from 'react';
import {ArrowUpRight} from '@phosphor-icons/react';
import ContactCard from '../components/Contact';
import Logo from '../components/Logo';
import Reveal from '../components/Reveal';
import {Timeline} from '../components/Notes';
import {articles, directions, settings} from '../lib/site';
import {READING_GROUPS, readingDomain, readingList} from '../lib/reading';
import {bioText, directionDescription, directionName, tagLabel, useLang, useT} from '../lib/i18n';

const reducedMotionScroll = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');

function ReadingShelf() {
  const lang = useLang(), t = useT();
  const [group, setGroup] = useState('all');
  const visible = group === 'all' ? readingList : readingList.filter(entry => entry.groups.includes(group));
  return <section id="about-reading" className="about-block about-reading" aria-labelledby="reading-title">
    <Reveal className="reading-head">
      <div className="reading-head-copy">
        <p className="eyebrow">{t('about.readingEyebrow')}</p>
        <h2 id="reading-title" className="reading-title">{t('about.reading')}</h2>
        <p className="reading-lede">{t('about.readingLede')}</p>
      </div>
      <div className="reading-filters" role="radiogroup" aria-label={t('about.readingFilter')}>
        {READING_GROUPS.map(item => {
          const count = item.id === 'all' ? readingList.length : readingList.filter(entry => entry.groups.includes(item.id)).length;
          return <button key={item.id} type="button" role="radio" aria-checked={group === item.id} onClick={() => setGroup(item.id)}>
            {lang === 'en' ? item.en : item.zh}<span className="reading-count">{count}</span>
          </button>;
        })}
      </div>
    </Reveal>
    <ul className="reading-grid" role="list">
      {visible.map(entry => <li key={entry.id} className="reading-item">
        <div className="reading-top">
          <a className="reading-primary" href={entry.url} target="_blank" rel="noreferrer">
            <span className="reading-name">{lang === 'en' ? entry.enName : entry.name}</span>
            <ArrowUpRight size={15} className="reading-arrow" aria-hidden="true"/>
          </a>
          <span className="reading-affil">{entry.affiliation}</span>
        </div>
        <p className="reading-note">{lang === 'en' ? entry.en : entry.zh}</p>
        <div className="reading-meta">
          <span className="reading-domain">{readingDomain(entry.url)}</span>
          {entry.extra?.map(link => <a key={link.url} className="reading-extra" href={link.url} target="_blank" rel="noreferrer">
            {link.label}<ArrowUpRight size={12} aria-hidden="true"/>
          </a>)}
        </div>
      </li>)}
    </ul>
  </section>;
}

export default function About({focus}) {
  const lang = useLang(), t = useT();
  useEffect(() => {
    if (focus !== 'reading') return;
    const frame = requestAnimationFrame(() => {
      document.getElementById('about-reading')?.scrollIntoView({behavior: reducedMotionScroll(), block: 'start'});
    });
    return () => cancelAnimationFrame(frame);
  }, [focus]);
  return <div className="container page about">
    <header className="about-hero">
      <div className="about-copy">
        <p className="eyebrow">{t('about.eyebrow')}</p>
        <h1 className="about-title" tabIndex={-1}>{t('about.hello')}</h1>
        <p className="about-intro">{t('about.intro')}</p>
        <p className="about-bio">{bioText(settings, lang)}</p>
      </div>
      <div className="about-mark" aria-hidden="true">
        <span className="about-orbit"/>
        <span className="about-orbit about-orbit-2"/>
        <Logo size={120}/>
      </div>
    </header>

    <section className="about-block" aria-labelledby="interests-title">
      <Reveal className="about-block-head"><h2 id="interests-title" className="section-title">{t('about.interests')}</h2></Reveal>
      <Reveal as="ul" stagger className="interest-list" role="list">
        {directions.map((direction, index) => {
          const count = articles.filter(item => item.tag === direction.tag).length;
          return <li key={direction.tag}>
            <a className="interest" href={`#blog/${encodeURIComponent(direction.tag)}`}>
              <span className="interest-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="interest-tag">{tagLabel(direction.tag, lang)}</span>
              <span className="interest-copy">
                <strong>{directionName(direction, lang)}</strong>
                <span>{directionDescription(direction, lang)}</span>
              </span>
              <span className="interest-count">{t('blog.count', count)}<ArrowUpRight size={18} aria-hidden="true"/></span>
            </a>
          </li>;
        })}
      </Reveal>
    </section>

    <section className="about-block about-path" aria-labelledby="path-title">
      <Reveal className="about-block-head"><h2 id="path-title" className="section-title">{t('about.path')}</h2></Reveal>
      <Timeline/>
    </section>

    <ReadingShelf/>

    <section className="about-block about-contact" aria-labelledby="contact-title">
      <ContactCard headingId="contact-title" title={t('about.contact')} lede={t('about.contactLede')}/>
    </section>
  </div>;
}
