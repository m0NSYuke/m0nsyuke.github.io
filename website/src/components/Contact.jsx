import {ArrowUpRight, BookOpen, Copy, GithubLogo, Rss} from '@phosphor-icons/react';
import Reveal from './Reveal';
import {TagPill} from './Notes';
import {copyText} from './Toast';
import {directions, RSS_URL, settings} from '../lib/site';
import {useT} from '../lib/i18n';

// Email, GitHub, Xiaohongshu and RSS in one card; used on About and at the end of Home.
export default function ContactCard({headingId, title, lede}) {
  const t = useT();
  return <Reveal className="contact-card">
    <h2 id={headingId} className="contact-title">{title}</h2>
    <p className="contact-lede">{lede}</p>
    {settings.email && <div className="contact-email">
      <a href={`mailto:${settings.email}`}>{settings.email}</a>
      <button type="button" className="button button-secondary icon-only" onClick={() => copyText(settings.email, t('about.emailCopied'))} aria-label={t('about.copyEmail')}><Copy size={18} aria-hidden="true"/></button>
    </div>}
    <ul className="contact-row" role="list">
      {settings.github && <li><a className="button button-secondary" href={settings.github} target="_blank" rel="noreferrer"><GithubLogo size={18} aria-hidden="true"/>GitHub<ArrowUpRight size={14} aria-hidden="true"/></a></li>}
      {settings.xiaohongshu && <li><a className="button button-secondary" href={settings.xiaohongshu} target="_blank" rel="noreferrer"><BookOpen size={18} aria-hidden="true"/>{t('about.xhs')}<ArrowUpRight size={14} aria-hidden="true"/></a></li>}
      <li><a className="button button-secondary" href={RSS_URL} target="_blank" rel="noreferrer"><Rss size={18} aria-hidden="true"/>{t('about.rss')}</a></li>
    </ul>
    <ul className="contact-tags" role="list" aria-hidden="true">{directions.map(direction => <li key={direction.tag}><TagPill tag={direction.tag}/></li>)}</ul>
  </Reveal>;
}
