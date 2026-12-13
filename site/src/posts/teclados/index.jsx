import { useTranslation } from 'react-i18next';
import { intlLocale } from '../../i18n';
import DataTable from '../../components/DataTable';
import Photo from '../../components/Photo';
import { costRows, prices } from './data';
import copy from './copy';
import cover from './photos/capa.webp';
import eYooso from './photos/e-yooso.webp';
import alice from './photos/alice.webp';
import splits from './photos/splits.webp';
import cheapino from './photos/cheapino.webp';
import totem from './photos/totem.webp';
import position from './photos/posicao-correta.webp';
import styles from './styles.module.css';

// Photos of the post, with the files' own width and height so the page keeps their space
// before they load. Their alt and caption are in copy.<lang>.photos.
const LANDSCAPE = { width: 1221, height: 919 };
const PORTRAIT = { width: 692, height: 919 };
const PHOTOS = {
  cover: { src: cover, ...PORTRAIT },
  eYooso: { src: eYooso, ...LANDSCAPE },
  alice: { src: alice, ...LANDSCAPE },
  splits: { src: splits, ...PORTRAIT },
  cheapino: { src: cheapino, ...LANDSCAPE },
  totem: { src: totem, ...PORTRAIT },
  position: { src: position, width: 692, height: 234 },
};

// Reais in the page's language. Whole values drop the cents ("R$ 50"), the others keep
// both digits ("R$ 209,04").
function moneyFormatter(locale) {
  const cents = new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' });
  const whole = new Intl.NumberFormat(locale, {
    style: 'currency', currency: 'BRL', maximumFractionDigits: 0,
  });
  return (value) => (Number.isInteger(value) ? whole : cents).format(value);
}

// Paragraphs of a section: a single text or a list of them. They are fixed content that is
// never reordered, so their position is a stable key.
function Paragraphs({ text }) {
  const list = Array.isArray(text) ? text : [text];
  return list.map((paragraph, index) => <p key={index}>{paragraph}</p>);
}

function Keyboards() {
  const { i18n } = useTranslation();
  const lang = i18n.resolvedLanguage === 'pt' ? 'pt' : 'en';
  const brl = moneyFormatter(intlLocale(lang));
  const c = copy[lang](brl);
  const photo = (key, lazy = true) => (
    <Photo photo={PHOTOS[key]} text={c.photos[key]} lazy={lazy} />
  );

  return (
    <>
      {photo('cover', false)}
      <p className={styles.intro}>{c.intro}</p>

      <h2>{c.main.title}</h2>
      {photo('eYooso')}
      <Paragraphs text={c.main.text} />

      <h2>{c.alice.title}</h2>
      {photo('alice')}
      <Paragraphs text={c.alice.text} />

      <h2>{c.built.title}</h2>
      {photo('splits')}
      <Paragraphs text={c.built.text} />

      <h3>{c.cheapino.title}</h3>
      {photo('cheapino')}
      <Paragraphs text={c.cheapino.text} />

      <h3>{c.totem.title}</h3>
      {photo('totem')}
      <Paragraphs text={c.totem.text} />

      <h3>{c.versus.title}</h3>
      <p>{c.versus.intro}</p>
      <ul>
        {c.versus.reasons.map(([term, text]) => (
          <li key={term}>
            <strong>{term}</strong>
            {' '}
            {text}
          </li>
        ))}
      </ul>
      <p>{c.versus.outro}</p>

      <h2>{c.razer.title}</h2>
      <Paragraphs text={c.razer.text} />

      <h2>{c.typing.title}</h2>
      <p>{c.typing.before}</p>
      {photo('position')}
      <Paragraphs text={c.typing.after} />

      <h2>{c.homeRow.title}</h2>
      <Paragraphs text={c.homeRow.text} />

      <h2>{c.escape.title}</h2>
      <Paragraphs text={c.escape.text} />

      <h2>{c.next.title}</h2>
      <Paragraphs text={c.next.text} />

      <h2>{c.end.title}</h2>
      <Paragraphs text={c.end.text} />

      <h2>{c.costs.title}</h2>
      <DataTable
        label={c.costs.title}
        columns={c.costs.columns}
        numeric={[1]}
        rows={costRows.map((key) => [c.costs.items[key], brl(prices[key])])}
      />
      <p className={styles.note}>{c.costs.note}</p>
    </>
  );
}

export default Keyboards;
