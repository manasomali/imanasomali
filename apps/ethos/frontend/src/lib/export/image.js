// Imagem do relatório para redes sociais: PNG 1080×1350 (retrato), desenhado num <canvas> sem
// biblioteca. De cima para baixo: marca, título e período; um bloco por hábito com a sigla/nome, o
// mapa de calor do hábito no período (ETH-65) e as linhas de números: marcações, dias com
// marcação (quando diferem das marcações), períodos da meta cumpridos e, quando escolhidos e
// ligados no hábito, pontuação e sucesso/falha, minutos, gasto e limite, recompensa e punição;
// rodapé com a data. Nunca traz emails nem observações.
//
// Mapa de calor: semanas em colunas, domingo a sábado nas linhas, como o calendário; dia com
// marcação na cor do hábito, dia sem marcação na cor de superfície. Mapa estreito (períodos
// curtos): os números ficam ao lado dele; senão, embaixo.
//
// Cores e fonte vêm dos tokens e da paleta lidos em runtime (readImageTheme), nunca de valores
// fixos: a imagem sai no tema da tela, com o mesmo contraste garantido pelos tokens e pela paleta
// (src/styles/palette.test.js), nos dois temas. A cor própria de um hábito ("#rrggbb", ETH-49) é
// a mesma nos dois temas e vem do próprio hábito. Todo texto passa por `fitText`, que corta com "…"
// o que não cabe na largura, então nenhum idioma estoura a imagem.
//
// Até MAX_IMAGE_HABITS hábitos: a tela pede para escolher no máximo esse número e drawReport
// recusa mais. Para caber, o layout testa as linhas (STAGES), a letra (SCALES) e o mapa
// (CELL_SIZES) e fica com a melhor arrumação que cabe, nesta ordem de preferência: nada cortado;
// células de pelo menos COMFORTABLE_CELL (menores só se o mapa maior obrigasse a cortar números);
// letra maior; mapa maior.
//
// MAX_IMAGE_HABITS sai da conta, não de um número escrito: a altura entre o cabeçalho e o rodapé
// (HABITS_BOTTOM − HABITS_TOP = 1250 − 262 = 988 px) dividida pela altura de um hábito na última
// tentativa (letra 0,7, célula de 12 px, uma linha de números, mapa e números empilhados:
// 36,4 + 82 + 9,8 + 26,6 + 19,6 = 174,4 px), arredondada para baixo: 5. Essa tentativa cabe em
// qualquer período aceito (até 5 anos): período mais longo tem célula menor, para caber na largura,
// e mapa mais baixo; números ao lado do mapa ocupam menos altura que embaixo. O valor é conferido em
// image.test.js.
//
// O layout é medido antes de desenhar (layoutReport): o rodapé vem logo depois dos hábitos e o
// bloco inteiro, da tinta da marca à do rodapé, fica centrado na altura, nunca com margem menor que
// a do encaixe (PAD em cima, 52 px até a linha de base do rodapé).
//
// Testes: o jsdom não tem canvas de verdade. drawReport recebe o contexto 2D, então os testes
// passam um contexto falso que grava as chamadas (src/lib/export/image.test.js) e conferem o
// tamanho, os textos, as cores e os limites; renderReportImage cria o <canvas>, carrega a fonte e
// gera o PNG.

import { weekColumn } from '../calendar';
import { formatShortDay } from '../format';
import { formatMoney } from '../money';
import { HABIT_COLORS, isCustomColor } from '../palette';
import { addDays } from '../time';
import { reportFilename } from './files';
import { daysBetween } from './period';

export const IMAGE_WIDTH = 1080;
export const IMAGE_HEIGHT = 1350;
export const IMAGE_MIME = 'image/png';

const PAD = 72;
const CONTENT_WIDTH = IMAGE_WIDTH - 2 * PAD;
// Tamanhos máximos da célula do mapa de calor, do maior para o menor (ver chooseLayout). Períodos
// longos têm células menores que isso, para caber na largura. A partir de COMFORTABLE_CELL o mapa
// fica bom de ver
const CELL_SIZES = [40, 32, 24, 18, 12];
const COMFORTABLE_CELL = 18;
// A partir do topo do conteúdo (sem deslocamento, PAD: a linha de base da marca menos o tamanho da
// letra dela): linhas de base da marca, do título e do período, e o topo do primeiro hábito
const HEADER = Object.freeze({ brand: 28, title: 100, period: 148, habits: 190 });
// Letra da marca e do rodapé
const BRAND = Object.freeze({ size: 28, weight: 700 });
const FOOTER = Object.freeze({ size: 22, weight: 500 });
// Topo dos hábitos sem deslocamento; linha de base mais baixa do rodapé, distância dela até o fim
// dos hábitos e o fim da área deles
const HABITS_TOP = PAD + HEADER.habits;
const FOOTER_BASELINE = IMAGE_HEIGHT - PAD + 20;
const FOOTER_GAP = 48;
const HABITS_BOTTOM = FOOTER_BASELINE - FOOTER_GAP;
const HABITS_HEIGHT = HABITS_BOTTOM - HABITS_TOP;
// Sem hábitos: linha de base do aviso e altura do bloco (a mesma folga depois da última linha)
const EMPTY_BASELINE = 32;
const EMPTY_HEIGHT = 64;
// Os números vão para o lado do mapa quando sobra pelo menos esta largura para eles
const BESIDE_MIN_WIDTH = 520;
// Escalas de letra testadas para os hábitos caberem; a última é o mínimo legível
const SCALES = [1, 0.9, 0.8, 0.7];
// Tentativas, em ordem: linhas de recompensa/punição e quantas linhas de números for preciso (nada
// cortado: ao lado do mapa, a coluna é estreita e pode passar de 3), depois 2 linhas; sem
// recompensa/punição; números numa linha só
const STAGES = [
  { extras: true, statLines: Infinity },
  { extras: true, statLines: 2 },
  { extras: false, statLines: 2 },
  { extras: false, statLines: 1 },
];
const SEPARATOR = ' · ';
const ELLIPSIS = '…';

const COLOR_TOKENS = Object.freeze({
  fg: '--fg',
  bg: '--bg',
  muted: '--muted',
  surface: '--surface',
});

function sizesFor(scale) {
  return {
    title: 36 * scale,
    text: 28 * scale,
    // Da linha do título até o topo do mapa
    titleLine: 52 * scale,
    textLine: 38 * scale,
    // Do mapa até os números: embaixo dele e ao lado
    mapGap: 14 * scale,
    gutter: 24 * scale,
    // Entre um hábito e o próximo
    gap: 28 * scale,
  };
}

// Espaço entre as células; sem espaço quando elas ficam pequenas demais (períodos longos)
function cellGap(pitch) {
  return pitch >= 6 ? Math.max(1, Math.round(pitch * 0.15)) : 0;
}

// Altura de um hábito: título, mapa e números (embaixo do mapa ou ao lado) e a folga até o próximo
function blockHeight(sizes, mapHeight, lines, beside) {
  const text = lines * sizes.textLine;
  const body = beside ? Math.max(mapHeight, text) : mapHeight + sizes.mapGap + text;
  return sizes.titleLine + body + sizes.gap;
}

const SMALLEST_CELL = CELL_SIZES[CELL_SIZES.length - 1];
const LAST_STAGE = STAGES[STAGES.length - 1];
// Altura máxima de um hábito na última tentativa, em qualquer período (ver o topo do arquivo)
const SMALLEST_BLOCK = blockHeight(
  sizesFor(SCALES[SCALES.length - 1]),
  7 * SMALLEST_CELL - cellGap(SMALLEST_CELL),
  LAST_STAGE.statLines,
  false,
);

/** Quantos hábitos a imagem comporta, inteiros, em qualquer período do relatório. */
export const MAX_IMAGE_HABITS = Math.floor(HABITS_HEIGHT / SMALLEST_BLOCK);

/**
 * Cores e fonte da imagem, lidas dos tokens (packages/tokens) e da paleta (src/styles/palette.css)
 * no tema atual da página. Lança Error se faltar um token (CSS não carregado).
 */
export function readImageTheme(element = globalThis.document.documentElement) {
  const style = globalThis.getComputedStyle(element);
  const read = (name) => {
    const value = style.getPropertyValue(name).trim();
    if (!value) throw new Error(`token ausente: ${name}`);
    return value;
  };
  return {
    colors: Object.fromEntries(
      Object.entries(COLOR_TOKENS).map(([key, name]) => [key, read(name)]),
    ),
    habits: Object.fromEntries(HABIT_COLORS.map((name) => [name, read(`--habit-${name}`)])),
    font: read('--font'),
  };
}

function graphemes(text) {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter().segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/** O texto, cortado com "…" se passar de `maxWidth` na fonte atual do contexto. */
export function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const parts = graphemes(text);
  let low = 0;
  let high = parts.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    const candidate = `${parts.slice(0, middle).join('').trimEnd()}${ELLIPSIS}`;
    if (ctx.measureText(candidate).width <= maxWidth) low = middle;
    else high = middle - 1;
  }
  return `${parts.slice(0, low).join('').trimEnd()}${ELLIPSIS}`;
}

/**
 * Junta os trechos com " · " em até `maxLines` linhas de até `maxWidth`; o que sobra entra na
 * última linha, cortada com "…".
 */
export function wrapSegments(ctx, segments, maxWidth, maxLines) {
  const lines = [];
  let current = '';
  for (const segment of segments) {
    const candidate = current ? `${current}${SEPARATOR}${segment}` : segment;
    if (!current || ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = segment;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    lines.splice(maxLines - 1, lines.length, lines.slice(maxLines - 1).join(SEPARATOR));
  }
  return lines.map((line) => fitText(ctx, line, maxWidth));
}

function setFont(ctx, theme, size, weight) {
  ctx.font = `${weight} ${Math.round(size)}px ${theme.font}`;
}

function drawText(ctx, theme, value, x, y, { size, weight = 500, color, maxWidth }) {
  setFont(ctx, theme, size, weight);
  ctx.fillStyle = color;
  const width = maxWidth ?? IMAGE_WIDTH - PAD - x;
  ctx.fillText(fitText(ctx, value, width), x, y, width);
}

// Nome da paleta: o valor do tema da tela; cor própria (#rrggbb): ela mesma, nos dois temas
function habitColor(theme, habit) {
  if (isCustomColor(habit.color)) return habit.color;
  return theme.habits[habit.color] ?? theme.colors.muted;
}

// --- mapa de calor ---

// Semanas em colunas a partir do domingo antes de `from` (WEEK_START, como o calendário; só o
// desenho: os períodos da meta seguem de segunda a domingo) em até `maxWidth`. `pitch`: distância
// entre as células, inteira para as bordas saírem nítidas; `width`/`height`: o tamanho do mapa
function heatmapGeometry(report, maxCell, maxWidth) {
  const start = addDays(report.from, -weekColumn(report.from));
  const weeks = Math.ceil((daysBetween(start, report.to) + 1) / 7);
  const pitch = Math.max(1, Math.min(maxCell, Math.floor(maxWidth / weeks)));
  const size = pitch - cellGap(pitch);
  return { start, pitch, size, width: (weeks - 1) * pitch + size, height: 6 * pitch + size };
}

// Posição de cada dia do período no mapa, a partir do canto de cima à esquerda: a mesma para
// todos os hábitos, então é calculada uma vez
function heatmapCells(report, { start, pitch }) {
  const cells = [];
  let index = daysBetween(start, report.from);
  for (let day = report.from; day <= report.to; day = addDays(day, 1)) {
    cells.push({ day, x: Math.floor(index / 7) * pitch, y: (index % 7) * pitch });
    index += 1;
  }
  return cells;
}

// Mapa de calor de um hábito: um quadrado por dia, na cor do hábito nos dias com marcação
function drawHeatmap(ctx, item, cells, left, top, size, { color, empty }) {
  for (const cell of cells) {
    ctx.fillStyle = item.days.has(cell.day) ? color : empty;
    ctx.fillRect(left + cell.x, top + cell.y, size, size);
  }
}

// --- hábitos ---

function habitTitle(item, t) {
  const { habit } = item;
  let title = habit.code ? `${habit.code} · ${habit.name}` : habit.name;
  if (habit.status !== 'active') title += ` (${t(`report.status.${habit.status}`)})`;
  return title;
}

function statSegments(item, t, language) {
  const segments = [t('report.image.marks', { count: item.marks.length })];
  // Só quando diz algo a mais: com uma marcação por dia, os dois números são iguais
  if (item.days.size !== item.marks.length) {
    segments.push(t('report.image.days_marked', { count: item.days.size }));
  }
  segments.push(
    item.countedPeriods > 0
      ? t('report.image.periods', { met: item.metPeriods, total: item.countedPeriods })
      : t('report.image.no_periods'),
  );
  if (item.score) {
    segments.push(
      item.score.value === null
        ? t('report.image.score_no_data')
        : t('report.image.score', { value: item.score.value }),
    );
    if (item.score.success !== null) {
      segments.push(item.score.success ? t('report.success') : t('report.failure'));
    }
  }
  if (item.durationMinutes !== null) {
    segments.push(t('report.image.minutes', { count: item.durationMinutes }));
  }
  if (item.cost) {
    segments.push(t('report.image.spend', { value: formatMoney(item.cost.spendCents, language) }));
    const latest = item.cost.latestLimit;
    if (latest && item.cost.limitCents !== null) {
      segments.push(
        t(`report.image.limit_${item.cost.limitPeriod}`, {
          spend: formatMoney(latest.spend_cents, language),
          limit: formatMoney(item.cost.limitCents, language),
        }),
      );
    }
  }
  return segments;
}

function extraSegments(item, t) {
  const segments = [];
  if (item.reward) segments.push(t('report.image.reward', { text: item.reward }));
  if (item.punishment) segments.push(t('report.image.punishment', { text: item.punishment }));
  return segments;
}

// Os hábitos numa tentativa: escala da letra, linhas (`stage`) e célula máxima do mapa. Devolve o
// mapa (`map`, igual para todos), se os números vão ao lado dele (`beside`), onde começam (`textX`,
// a partir de PAD) e as linhas de cada hábito, já quebradas e cortadas
function layoutHabits(ctx, theme, report, t, language, { scale, stage, maxCell }) {
  const sizes = sizesFor(scale);
  const indent = Math.round(sizes.title * 0.6) + 14;
  const width = CONTENT_WIDTH - indent;
  const map = heatmapGeometry(report, maxCell, width);
  const gutter = Math.round(sizes.gutter);
  const beside = width - map.width - gutter >= BESIDE_MIN_WIDTH;
  const textX = beside ? indent + map.width + gutter : indent;
  const textWidth = CONTENT_WIDTH - textX;
  setFont(ctx, theme, sizes.text, 500);
  const blocks = report.habits.map((item) => {
    const stats = wrapSegments(ctx, statSegments(item, t, language), textWidth, stage.statLines);
    const extras = stage.extras ? wrapSegments(ctx, extraSegments(item, t), textWidth, 2) : [];
    const lines = [...stats, ...extras];
    return { item, lines, height: blockHeight(sizes, map.height, lines.length, beside) };
  });
  return { sizes, indent, width, map, beside, textX, textWidth, blocks };
}

const blocksHeight = (blocks) => blocks.reduce((sum, block) => sum + block.height, 0);

// A melhor tentativa com células de até `maxCell` que cabe: `{layout, rank}`, com `rank` menor para
// a preferida (0: nada cortado, mapa bom de ver e letra maior); sem nenhuma,
// `{layout: null, rank: Infinity}`. A ordem: menos linhas cortadas (STAGES), mapa com células de
// pelo menos COMFORTABLE_CELL, letra maior (SCALES)
function chooseLayout(ctx, theme, report, t, language, maxCell) {
  const small = maxCell < COMFORTABLE_CELL ? 1 : 0;
  for (const [stageIndex, stage] of STAGES.entries()) {
    for (const [scaleIndex, scale] of SCALES.entries()) {
      const layout = layoutHabits(ctx, theme, report, t, language, { scale, stage, maxCell });
      if (blocksHeight(layout.blocks) <= HABITS_HEIGHT) {
        return { layout, rank: (stageIndex * 2 + small) * SCALES.length + scaleIndex };
      }
    }
  }
  return { layout: null, rank: Infinity };
}

// A arrumação preferida (chooseLayout); entre as de mesma preferência, a do maior mapa. Com até
// MAX_IMAGE_HABITS hábitos, a última tentativa com a menor célula sempre cabe
function planLayout(ctx, theme, report, t, language) {
  let best = { layout: null, rank: Infinity };
  for (const maxCell of CELL_SIZES) {
    const choice = chooseLayout(ctx, theme, report, t, language, maxCell);
    if (choice.rank < best.rank) best = choice;
    if (best.rank === 0) break;
  }
  if (best.layout === null) throw new Error('os hábitos não cabem na imagem');
  return best.layout;
}

// Tinta do texto acima e abaixo da linha de base, como o canvas desenha; sem essa medida, a altura
// da fonte acima e nada abaixo
function inkExtent(ctx, theme, text, { size, weight }) {
  setFont(ctx, theme, size, weight);
  const metrics = ctx.measureText(fitText(ctx, text, CONTENT_WIDTH));
  return {
    ascent: metrics.actualBoundingBoxAscent ?? size,
    descent: metrics.actualBoundingBoxDescent ?? 0,
  };
}

/**
 * Mede tudo antes de desenhar: `{top, habitsTop, habits, footer}`, com `top` o topo do conteúdo
 * (de onde saem as linhas do cabeçalho, HEADER), `habits` de layoutHabits (null sem hábitos) e
 * `footer` a linha de base do rodapé (`footerText`), já deslocados para a tinta ficar centrada na
 * altura: margem de cima até a letra mais alta da marca igual à de baixo a partir do rodapé. O
 * deslocamento nunca é negativo, então as margens nunca ficam menores que as do encaixe (PAD e
 * IMAGE_HEIGHT − FOOTER_BASELINE).
 */
function layoutReport(ctx, theme, report, t, language, footerText) {
  const habits = report.habits.length === 0 ? null : planLayout(ctx, theme, report, t, language);
  const height = habits === null ? EMPTY_HEIGHT : blocksHeight(habits.blocks);
  const footer = HABITS_TOP + height + FOOTER_GAP;
  // Centra a tinta, da letra mais alta da marca à parte mais baixa do rodapé
  const inkTop = PAD + HEADER.brand - inkExtent(ctx, theme, 'ethos', BRAND).ascent;
  const inkBottom = footer + inkExtent(ctx, theme, footerText, FOOTER).descent;
  const offset = Math.max(0, Math.floor((IMAGE_HEIGHT - (inkBottom - inkTop)) / 2 - inkTop));
  return {
    top: PAD + offset,
    habitsTop: HABITS_TOP + offset,
    habits,
    footer: footer + offset,
  };
}

function drawHabits(ctx, theme, report, t, top, layout) {
  const { colors } = theme;
  if (layout === null) {
    drawText(ctx, theme, t('report.image.no_habits'), PAD, top + EMPTY_BASELINE, {
      size: 28,
      color: colors.muted,
    });
    return;
  }

  const { sizes, indent, width, map, beside, textX, textWidth } = layout;
  const cells = heatmapCells(report, map);
  let y = top;
  for (const { item, lines, height } of layout.blocks) {
    const color = habitColor(theme, item.habit);
    const radius = sizes.title * 0.3;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(PAD + radius, y + sizes.title * 0.62, radius, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, theme, habitTitle(item, t), PAD + indent, y + sizes.title, {
      size: sizes.title,
      weight: 700,
      color: colors.fg,
      maxWidth: width,
    });
    const mapTop = Math.round(y + sizes.titleLine);
    drawHeatmap(ctx, item, cells, PAD + indent, mapTop, map.size, { color, empty: colors.surface });
    const linesTop = beside ? mapTop : mapTop + map.height + sizes.mapGap;
    lines.forEach((line, index) => {
      drawText(ctx, theme, line, PAD + textX, linesTop + index * sizes.textLine + sizes.text, {
        size: sizes.text,
        color: colors.muted,
        maxWidth: textWidth,
      });
    });
    y += height;
  }
}

/**
 * Desenha o relatório no contexto 2D (de um canvas IMAGE_WIDTH × IMAGE_HEIGHT). `theme`: de
 * readImageTheme; `today`: hoje no fuso do relatório (a data do rodapé); `t` e `language`: o
 * idioma dos textos. Lança Error com mais de MAX_IMAGE_HABITS hábitos.
 */
export function drawReport(ctx, report, { t, language, theme, today }) {
  if (report.habits.length > MAX_IMAGE_HABITS) {
    throw new Error(`a imagem comporta no máximo ${MAX_IMAGE_HABITS} hábitos`);
  }
  const { colors } = theme;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = 1;
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);

  const footer = t('report.image.footer', { date: formatShortDay(today, language) });
  const layout = layoutReport(ctx, theme, report, t, language, footer);
  const { top } = layout;
  drawText(ctx, theme, 'ethos', PAD, top + HEADER.brand, { ...BRAND, color: colors.muted });
  drawText(ctx, theme, t('report.image.title'), PAD, top + HEADER.title, {
    size: 56,
    weight: 700,
    color: colors.fg,
  });
  const period = t('report.image.period', {
    from: formatShortDay(report.from, language),
    to: formatShortDay(report.to, language),
  });
  drawText(ctx, theme, period, PAD, top + HEADER.period, { size: 30, color: colors.muted });

  drawHabits(ctx, theme, report, t, layout.habitsTop, layout.habits);
  drawText(ctx, theme, footer, PAD, layout.footer, { ...FOOTER, color: colors.muted });
  ctx.restore();
}

async function loadFonts(doc, font) {
  if (typeof doc.fonts?.load !== 'function') return;
  try {
    await Promise.all([500, 700].map((weight) => doc.fonts.load(`${weight} 32px ${font}`)));
  } catch {
    // Sem a fonte, o canvas usa a reserva da lista (monoespaçada do sistema)
  }
}

function canvasBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('o canvas não gerou o PNG'));
    }, IMAGE_MIME);
  });
}

/**
 * Gera a imagem do relatório: Promise de um File PNG IMAGE_WIDTH × IMAGE_HEIGHT, com o nome
 * "ethos-<from>_<to>.png". `theme` padrão: o tema atual da página. Rejeita com mais de
 * MAX_IMAGE_HABITS hábitos.
 */
export async function renderReportImage(report, { t, language, today, theme, doc = globalThis.document }) {
  const imageTheme = theme ?? readImageTheme(doc.documentElement);
  const canvas = doc.createElement('canvas');
  canvas.width = IMAGE_WIDTH;
  canvas.height = IMAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas 2D indisponível');
  await loadFonts(doc, imageTheme.font);
  drawReport(ctx, report, { t, language, theme: imageTheme, today });
  const blob = await canvasBlob(canvas);
  return new File([blob], reportFilename(report.from, report.to, 'png'), { type: IMAGE_MIME });
}
