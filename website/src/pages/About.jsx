import {ArrowUpRight} from '@phosphor-icons/react';
import ContactCard from '../components/Contact';
import Logo from '../components/Logo';
import Reveal from '../components/Reveal';
import {Timeline} from '../components/Notes';
import {articles, directions, settings} from '../lib/site';
import {bioText, directionDescription, directionName, tagLabel, useLang, useT} from '../lib/i18n';

export default function About() {
  const lang = useLang(), t = useT();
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
            <a className="interest" href={`#notes/${encodeURIComponent(direction.tag)}`}>
              <span className="interest-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="interest-tag">{tagLabel(direction.tag, lang)}</span>
              <span className="interest-copy">
                <strong>{directionName(direction, lang)}</strong>
                <span>{directionDescription(direction, lang)}</span>
              </span>
              <span className="interest-count">{t('notes.count', count)}<ArrowUpRight size={18} aria-hidden="true"/></span>
            </a>
          </li>;
        })}
      </Reveal>
    </section>

    <section className="about-block about-path" aria-labelledby="path-title">
      <Reveal className="about-block-head"><h2 id="path-title" className="section-title">{t('about.path')}</h2></Reveal>
      <Timeline/>
    </section>

    <section className="about-block about-contact" aria-labelledby="contact-title">
      <ContactCard headingId="contact-title" title={t('about.contact')} lede={t('about.contactLede')}/>
    </section>
  </div>;
}
