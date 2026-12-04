import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { habitFixture, markFixture } from '../../test/habits';
import {
  fakeContext,
  fullHabit,
  fullMark,
  imageTheme,
  progressItem,
  reportData,
  translator,
} from '../../test/report';
import { HABIT_COLORS } from '../palette';
import { addDays } from '../time';
import {
  IMAGE_HEIGHT,
  IMAGE_WIDTH,
  MAX_IMAGE_HABITS,
  drawReport,
  fitText,
  readImageTheme,
  renderReportImage,
  wrapSegments,
} from './image';
import { ALL_OPTIONS } from './options';
import { daysBetween } from './period';
import { buildReport } from './report';

// O jsdom não tem canvas: drawReport recebe um contexto 2D falso (fakeContext), que mede o texto
// como uma fonte monoespaçada e grava cada chamada. renderReportImage é testado com getContext e
// toBlob trocados por esse contexto e por um PNG falso.

const TODAY = '2026-03-20';
let en;
let pt;

beforeAll(async () => {
  en = await translator('en');
  pt = await translator('pt');
});

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.removeAttribute('style');
});

function draw(report, { t = en, language = 'en' } = {}) {
  const fake = fakeContext();
  drawReport(fake.ctx, report, { t, language, theme: imageTheme(), today: TODAY });
  return fake;
}

function fullReport(options = ALL_OPTIONS, extra = {}) {
  const marks = [fullMark({ id: 1 }), fullMark({ id: 2, marked_at: '2026-03-05T15:00:00Z' })];
  const costPeriods = [{ first_day: '2026-03-01', last_day: '2026-03-31', spend_cents: 2500, limit_percent: 125 }];
  const periods = [{ first_day: '2026-03-02', last_day: '2026-03-08', value: 60, met: false }];
  return buildReport(
    reportData({ habits: [progressItem(fullHabit(extra), { marks, periods, cost_periods: costPeriods })] }),
    options,
    { today: TODAY },
  );
}

/** Todo texto cabe na imagem, entre as margens. */
function expectInside({ texts, rects }) {
  for (const text of texts) {
    expect(text.x, text.text).toBeGreaterThanOrEqual(0);
    expect(text.x + text.width, text.text).toBeLessThanOrEqual(IMAGE_WIDTH - 72 + 0.001);
    expect(text.y, text.text).toBeGreaterThan(0);
    expect(text.y, text.text).toBeLessThanOrEqual(IMAGE_HEIGHT - 40);
  }
  for (const rect of rects) {
    expect(rect.x + rect.width).toBeLessThanOrEqual(IMAGE_WIDTH);
    expect(rect.y + rect.height).toBeLessThanOrEqual(IMAGE_HEIGHT);
  }
}

const allText = ({ texts }) => texts.map((text) => text.text).join('\n');

const fontSize = (text) => Number(/(\d+(?:\.\d+)?)px/.exec(text.font)[1]);

/** Quadrados do mapa de calor de cada hábito: depois do fundo, `days` por hábito, na ordem. */
function habitMaps({ rects }, habits, days) {
  return Array.from({ length: habits }, (_, index) => rects.slice(1 + index * days, 1 + (index + 1) * days));
}

/** Retângulo que cobre os quadrados. */
function bounds(cells) {
  return {
    left: Math.min(...cells.map((cell) => cell.x)),
    right: Math.max(...cells.map((cell) => cell.x + cell.width)),
    top: Math.min(...cells.map((cell) => cell.y)),
    bottom: Math.max(...cells.map((cell) => cell.y + cell.height)),
  };
}

/**
 * Margens do conteúdo: em cima, até a tinta mais alta (linha de base − `ascent` × o tamanho da
 * fonte); embaixo, da tinta mais baixa (linha de base + `descent` × o tamanho) até a borda. Os
 * quadrados (fora o fundo) ficam entre elas. Os padrões são os do contexto falso, que não mede a
 * tinta: a fonte inteira acima da linha de base e nada abaixo.
 */
function margins({ texts, rects }, { ascent = 1, descent = 0 } = {}) {
  const top = Math.min(...texts.map((text) => text.y - ascent * fontSize(text)));
  const bottom = Math.max(...texts.map((text) => text.y + descent * fontSize(text)));
  for (const rect of rects.slice(1)) {
    expect(rect.y).toBeGreaterThanOrEqual(top);
    expect(rect.y + rect.height).toBeLessThanOrEqual(bottom);
  }
  return { top, bottom: IMAGE_HEIGHT - bottom };
}

/** Quadrados do mapa de calor de um relatório sem marcações: um por dia, logo depois do fundo. */
function heatmapCells(from, to) {
  const habits = [progressItem(fullHabit(), { marks: [] })];
  const report = buildReport(reportData({ from, to, habits }), ALL_OPTIONS, { today: TODAY });
  return draw(report).rects.slice(1, 1 + 7 * 2);
}

describe('report image heat map', () => {
  it('draws each week from Sunday (top) to Saturday (bottom), like the calendar', () => {
    // 1º de março de 2026 foi um domingo: a semana inteira numa coluna, de cima para baixo
    const week = heatmapCells('2026-03-01', '2026-03-07').slice(0, 7);
    expect(new Set(week.map((cell) => cell.x)).size).toBe(1);
    for (let row = 1; row < 7; row += 1) expect(week[row].y).toBeGreaterThan(week[row - 1].y);

    // De segunda a domingo: a segunda na 2ª linha e o domingo abrindo a coluna seguinte
    const goalWeek = heatmapCells('2026-03-02', '2026-03-08').slice(0, 7);
    expect(goalWeek[0].y).toBe(week[1].y);
    expect(goalWeek[6].y).toBe(week[0].y);
    expect(goalWeek[6].x).toBeGreaterThan(goalWeek[0].x);
  });
});

describe('report image', () => {
  it('draws the header, the heat map and every chosen piece of information', () => {
    const fake = draw(fullReport());
    const text = allText(fake);

    expect(fake.rects[0]).toMatchObject({ x: 0, y: 0, width: IMAGE_WIDTH, height: IMAGE_HEIGHT, color: '#ffffff' });
    expect(text).toContain('Habit report');
    expect(text).toContain('Mar 1, 2026 – Mar 31, 2026');
    expect(text).toContain('RUN · Running');
    expect(text).toContain('score 80/100');
    expect(text).toContain('Success');
    expect(text).toContain('spent 25.00');
    expect(text).toContain('this month: 25.00 of 20.00');
    expect(text).toContain('60 min');
    expect(text).toContain('Reward: Pizza');
    expect(text).toContain('Punishment: Run 5 km');
    expect(text).toContain('goal met in 0 of 1 periods');
    expect(text).toContain('Mar 20, 2026');
    // Uma marcação por dia: os dias com marcação não repetem o número das marcações
    expect(text).not.toContain('days with marks');
    // Nada de emails nem observações
    expect(text).not.toContain('@');
    expect(text).not.toContain('Good run');
    // Um quadrado por dia de março, sem legenda: os 2 dias marcados na cor do hábito
    const theme = imageTheme();
    const cells = fake.rects.slice(1);
    expect(cells).toHaveLength(31);
    expect(cells.filter((cell) => cell.color === theme.habits.teal)).toHaveLength(2);
    expect(cells.filter((cell) => cell.color === theme.colors.surface)).toHaveLength(29);
    expect(fake.rects.every((rect) => rect.alpha === 1)).toBe(true);
    expectInside(fake);
  });

  it('gives each habit its own heat map, in its color', () => {
    const theme = imageTheme();
    const colors = ['teal', 'blue', '#0a1b2c'];
    const habits = colors.map((color, index) =>
      progressItem(fullHabit({ id: index + 1, name: `Habit ${index + 1}`, code: null, color }), {
        // Hábito 1 marcado no dia 1, hábito 2 no dia 2, hábito 3 no dia 3 e todos no dia 10
        marks: [index + 1, 10].map((day, k) =>
          markFixture({ id: index * 10 + k + 1, habit_id: index + 1, marked_at: `2026-03-${String(day).padStart(2, '0')}T15:00:00Z` }),
        ),
      }),
    );
    const report = buildReport(reportData({ habits }), ALL_OPTIONS, { today: TODAY });
    const fake = draw(report);
    const maps = habitMaps(fake, 3, 31);
    const expected = [theme.habits.teal, theme.habits.blue, '#0a1b2c'];

    expect(fake.rects).toHaveLength(1 + 3 * 31);
    maps.forEach((cells, index) => {
      const marked = cells.flatMap((cell, day) => (cell.color === expected[index] ? [day + 1] : []));
      expect(marked, `Habit ${index + 1}`).toEqual([index + 1, 10]);
      expect(cells.filter((cell) => cell.color === theme.colors.surface)).toHaveLength(29);
    });
    // Nenhum quadrado na cor do texto (o mapa único e cinza de antes)
    expect(fake.rects.some((rect) => rect.color === theme.colors.fg)).toBe(false);
    // Cada mapa embaixo do título do seu hábito e acima do título do próximo
    const titles = [1, 2, 3].map((id) => fake.texts.find((text) => text.text === `Habit ${id}`));
    maps.forEach((cells, index) => {
      const box = bounds(cells);
      expect(box.top).toBeGreaterThan(titles[index].y);
      if (index < 2) expect(box.bottom).toBeLessThan(titles[index + 1].y - fontSize(titles[index + 1]));
    });
    expectInside(fake);
  });

  it('shows the days with marks when there is more than one mark a day', () => {
    const marks = ['15:00', '16:00', '17:00'].map((time, index) =>
      markFixture({ id: index + 1, marked_at: `2026-03-02T${time}:00Z` }),
    );
    const report = buildReport(
      reportData({ habits: [progressItem(fullHabit(), { marks })] }),
      ALL_OPTIONS,
      { today: TODAY },
    );
    const text = allText(draw(report));

    expect(text).toContain('3 marks · 1 day with marks');
  });

  it('puts the numbers beside a short heat map and below a long one', () => {
    const numbers = (fake) => fake.texts.find((text) => text.text.startsWith('2 marks'));

    // Março: mapa estreito, números à direita dele, a partir do topo do mapa
    const month = draw(fullReport());
    const monthMap = bounds(month.rects.slice(1));
    expect(numbers(month).x).toBeGreaterThan(monthMap.right);
    expect(numbers(month).y).toBeGreaterThan(monthMap.top);
    expect(numbers(month).y).toBeLessThan(monthMap.bottom);

    // Um ano: mapa na largura toda, números embaixo, alinhados com ele
    const habits = [
      progressItem(fullHabit(), {
        marks: [fullMark({ id: 1, marked_at: '2025-02-03T15:00:00Z' }), fullMark({ id: 2, marked_at: '2025-06-05T15:00:00Z' })],
      }),
    ];
    const year = draw(buildReport(reportData({ from: '2025-01-01', to: '2025-12-31', habits }), ALL_OPTIONS, { today: TODAY }));
    const yearMap = bounds(year.rects.slice(1));
    expect(yearMap.right - yearMap.left).toBeGreaterThan(800);
    expect(numbers(year).x).toBe(yearMap.left);
    expect(numbers(year).y - fontSize(numbers(year))).toBeGreaterThan(yearMap.bottom);
  });

  it('paints a custom color (ETH-49) as it is', () => {
    const custom = '#0a1b2c';
    const fake = draw(fullReport(ALL_OPTIONS, { color: custom }));
    const fills = new Set(fake.rects.map((rect) => rect.color));

    // Um hábito só: o mapa de calor usa a cor dele, não a de algum nome da paleta
    expect(fills).toContain(custom);
    expect(fills).not.toContain(imageTheme().habits.teal);
  });

  it('removes what was turned off', () => {
    const text = allText(draw(fullReport({ ...ALL_OPTIONS, cost: false, score: false, reward: false })));

    expect(text).not.toContain('spent');
    expect(text).not.toContain('this month');
    expect(text).not.toContain('score');
    expect(text).not.toContain('Success');
    expect(text).not.toContain('Reward');
    expect(text).toContain('Punishment: Run 5 km');
    expect(text).toContain('60 min');
  });

  it('shows "no data" for a score without value and the status of the habit', () => {
    const report = buildReport(
      reportData({
        habits: [
          progressItem(
            habitFixture({ score_enabled: true, score: { value: null, success: null }, status: 'archived', code: null }),
            { marks: [] },
          ),
        ],
      }),
      ALL_OPTIONS,
      { today: TODAY },
    );
    const text = allText(draw(report));

    expect(text).toContain('Running (archived)');
    expect(text).toContain('score: no data yet');
    expect(text).toContain('no period has started yet');
    expect(text).not.toContain('Success');
    expect(text).not.toContain('Failure');
  });

  it('is written in Portuguese too, inside the image', () => {
    const fake = draw(fullReport(), { t: pt, language: 'pt' });
    const text = allText(fake);

    expect(text).toContain('Relatório de hábitos');
    expect(text).toContain('1 de mar. de 2026 – 31 de mar. de 2026');
    expect(text).toContain('gasto 25,00');
    expect(text).toContain('neste mês: 25,00 de 20,00');
    expect(text).toContain('Sucesso');
    // Ao lado do mapa a coluna é estreita: os números quebram em mais linhas, sem corte
    expect(fake.texts.some((line) => line.text.endsWith('…'))).toBe(false);
    expectInside(fake);
  });

  it('cuts long names and texts instead of overflowing', () => {
    const long = 'A very long habit name that goes on and on '.repeat(5);
    const fake = draw(fullReport(ALL_OPTIONS, { name: long, reward: long, punishment: long, code: null }));

    expect(fake.texts.some((text) => text.text.endsWith('…'))).toBe(true);
    expectInside(fake);
  });

  it('says when there are no habits', () => {
    const report = buildReport(reportData(), ALL_OPTIONS, { today: TODAY });
    const fake = draw(report);

    expect(allText(fake)).toContain('No habits in this report.');
    const { top, bottom } = margins(fake);
    expect(Math.abs(top - bottom)).toBeLessThanOrEqual(2);
  });

  it.each(['en', 'pt'])('centers one habit and one month vertically (%s)', (language) => {
    const fake = draw(fullReport(), { t: language === 'en' ? en : pt, language });
    const { top, bottom } = margins(fake);

    // Sobra bastante altura: o bloco desce e fica com margens iguais (até 1 px do arredondamento)
    expect(top).toBeGreaterThan(200);
    expect(Math.abs(top - bottom)).toBeLessThanOrEqual(2);
    // O rodapé vem logo depois dos hábitos, não no pé da imagem
    const footer = fake.texts.at(-1);
    expect(footer.text).toContain(language === 'en' ? 'Mar 20, 2026' : '20 de mar. de 2026');
    expect(footer.y).toBe(IMAGE_HEIGHT - bottom);
    expectInside(fake);
  });

  it('centers the ink when the canvas measures it', () => {
    const fake = fakeContext();
    const { measureText } = fake.ctx;
    // Como um canvas de verdade: a tinta sobe 0,7 e desce 0,2 do tamanho da fonte
    fake.ctx.measureText = function measureInk(text) {
      const size = Number(/(\d+(?:\.\d+)?)px/.exec(this.font)[1]);
      return {
        ...measureText.call(this, text),
        actualBoundingBoxAscent: 0.7 * size,
        actualBoundingBoxDescent: 0.2 * size,
      };
    };
    drawReport(fake.ctx, fullReport(), { t: en, language: 'en', theme: imageTheme(), today: TODAY });

    const { top, bottom } = margins(fake, { ascent: 0.7, descent: 0.2 });
    expect(top).toBeGreaterThan(200);
    expect(Math.abs(top - bottom)).toBeLessThanOrEqual(2);
  });

  it('keeps cells of 18 px before the largest font, and goes below only when numbers would be cut', () => {
    const habits = Array.from({ length: MAX_IMAGE_HABITS }, (_, index) =>
      progressItem(fullHabit({ id: index + 1 }), { marks: [] }),
    );
    const cell = (from, to) =>
      draw(buildReport(reportData({ from, to, habits }), ALL_OPTIONS, { today: TODAY })).rects[1];

    // Um mês: com células de 12 px a letra seria a maior, mas o mapa fica com 18 px (15 + 3 de espaço)
    expect(cell('2026-03-01', '2026-03-31').width).toBe(15);
    // Um ano: com 17 px (o que a largura deixa), os números perderiam linhas; o mapa desce a 12
    expect(cell('2025-01-01', '2025-12-31').width).toBe(10);
  });

  it('fits 5 habits: the number is computed from the layout', () => {
    // Se o layout mudar, o número muda junto na tela e nos textos; a ajuda (help.test.js) confere
    expect(MAX_IMAGE_HABITS).toBe(5);
  });

  it(`does not break with ${MAX_IMAGE_HABITS} habits and a whole year of marks`, () => {
    const theme = imageTheme();
    const habits = Array.from({ length: MAX_IMAGE_HABITS }, (_, index) => {
      const id = index + 1;
      const marks = [];
      for (let day = '2025-01-01', n = 0; day <= '2025-12-31'; day = addDays(day, 1), n += 1) {
        // Várias marcações por dia em dias alternados; o hábito 1 sem marcação aos domingos
        if (id === 1 && n % 7 === 4) continue;
        for (let k = 0; k < (n % 2 === 0 ? 3 : 1); k += 1) {
          marks.push(markFixture({ id: id * 10_000 + n * 3 + k, habit_id: id, marked_at: `${day}T15:0${k}:00Z` }));
        }
      }
      return progressItem(fullHabit({ id, name: `Habit number ${id}`, color: HABIT_COLORS[index] }), { marks });
    });
    const data = reportData({ from: '2025-01-01', to: '2025-12-31', habits });

    const started = performance.now();
    const report = buildReport(data, ALL_OPTIONS, { today: '2026-01-10' });
    const fake = draw(report);
    const elapsed = performance.now() - started;

    // 183 dias pares com 3 marcações e 182 ímpares com 1
    expect(report.habits[1].marks).toHaveLength(731);
    for (let id = 1; id <= MAX_IMAGE_HABITS; id += 1) expect(allText(fake)).toContain(`Habit number ${id}`);
    // Um quadrado por dia e por hábito, sem uma chamada por marcação
    expect(fake.calls.fillRect).toBe(1 + 365 * MAX_IMAGE_HABITS);
    const maps = habitMaps(fake, MAX_IMAGE_HABITS, 365);
    maps.forEach((cells, index) => {
      const color = theme.habits[HABIT_COLORS[index]];
      // O hábito 1 tem os domingos (52) vazios; os outros, o ano todo marcado
      expect(cells.filter((cell) => cell.color === color)).toHaveLength(index === 0 ? 365 - 52 : 365);
    });
    expectInside(fake);
    // Centrado ou não, nunca com margens menores que as do encaixe
    const { top, bottom } = margins(fake);
    expect(top).toBeGreaterThanOrEqual(72);
    expect(bottom).toBeGreaterThanOrEqual(52);
    // Folga grande para o CI; na prática leva poucas centenas de ms
    expect(elapsed).toBeLessThan(5_000);
  });

  // 1 dia, 1 semana, 1 mês, 1 trimestre, 1 ano, 17 meses (as células batem no mínimo de 12 px pela
  // largura: o mapa mais alto possível) e 5 anos
  it.each([
    ['2026-03-20', '2026-03-20'],
    ['2026-03-15', '2026-03-21'],
    ['2026-03-01', '2026-03-31'],
    ['2026-01-01', '2026-03-31'],
    ['2025-01-01', '2025-12-31'],
    ['2025-01-01', '2026-05-31'],
    ['2021-03-21', '2026-03-20'],
  ])(`fits ${MAX_IMAGE_HABITS} habits whole from %s to %s`, (from, to) => {
    const long = 'A very long habit name that goes on and on '.repeat(3);
    const habits = Array.from({ length: MAX_IMAGE_HABITS }, (_, index) =>
      progressItem(fullHabit({ id: index + 1, code: `H${index + 1}`, name: long, reward: long, punishment: long }), {
        marks: [fullMark({ id: index + 1, habit_id: index + 1, marked_at: `${from}T15:00:00Z` })],
      }),
    );
    const fake = draw(buildReport(reportData({ from, to, habits }), ALL_OPTIONS, { today: TODAY }));
    const days = daysBetween(from, to) + 1;

    // Todos os hábitos, com o mapa inteiro de cada um
    expect(fake.rects).toHaveLength(1 + MAX_IMAGE_HABITS * days);
    const titles = fake.texts.filter((text) => /^H\d · /.test(text.text));
    expect(titles.map((title) => title.text.slice(0, 2))).toEqual(habits.map((_, index) => `H${index + 1}`));
    // Os textos descem na ordem em que são desenhados: nada sobe sobre o anterior
    for (let index = 1; index < fake.texts.length; index += 1) {
      expect(fake.texts[index].y, fake.texts[index].text).toBeGreaterThan(fake.texts[index - 1].y);
    }
    // Cada mapa entre o título do seu hábito e o título do próximo (ou o rodapé), nas margens
    const footer = fake.texts.at(-1);
    habitMaps(fake, MAX_IMAGE_HABITS, days).forEach((cells, index) => {
      const box = bounds(cells);
      const next = titles[index + 1] ?? footer;
      expect(box.top).toBeGreaterThan(titles[index].y);
      expect(box.bottom).toBeLessThan(next.y - fontSize(next));
      expect(box.left).toBeGreaterThanOrEqual(72);
      expect(box.right).toBeLessThanOrEqual(IMAGE_WIDTH - 72);
    });
    expectInside(fake);
    const { top, bottom } = margins(fake);
    expect(top).toBeGreaterThanOrEqual(72);
    expect(bottom).toBeGreaterThanOrEqual(52);
  });

  it(`refuses more than ${MAX_IMAGE_HABITS} habits`, async () => {
    const habits = Array.from({ length: MAX_IMAGE_HABITS + 1 }, (_, index) =>
      progressItem(fullHabit({ id: index + 1 }), { marks: [] }),
    );
    const report = buildReport(reportData({ habits }), ALL_OPTIONS, { today: TODAY });
    const fake = fakeContext();

    expect(() => drawReport(fake.ctx, report, { t: en, language: 'en', theme: imageTheme(), today: TODAY })).toThrow(
      `no máximo ${MAX_IMAGE_HABITS} hábitos`,
    );
    // Nada desenhado
    expect(fake.calls.fillRect).toBe(0);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fakeContext().ctx);
    await expect(
      renderReportImage(report, { t: en, language: 'en', today: TODAY, theme: imageTheme() }),
    ).rejects.toThrow('hábitos');
  });
});

describe('text fitting', () => {
  it('cuts with an ellipsis only when needed', () => {
    const { ctx } = fakeContext();
    ctx.font = '10px mono';

    expect(fitText(ctx, 'short', 100)).toBe('short');
    // 6 px por caractere: cabem 9 caracteres e o "…"
    expect(fitText(ctx, 'abcdefghijklmnop', 60)).toBe('abcdefghi…');
    expect(fitText(ctx, 'abcdef', 5)).toBe('…');
  });

  it('keeps emoji whole', () => {
    const { ctx } = fakeContext();
    ctx.font = '10px mono';

    // Cada família tem 7 pontos de código (42 px no contexto falso): cabe uma e o "…"
    const family = '👩‍👩‍👧‍👦';
    expect(fitText(ctx, family.repeat(4), 50)).toBe(`${family}…`);
  });

  it('wraps segments in lines and cuts the last one', () => {
    const { ctx } = fakeContext();
    ctx.font = '10px mono';

    // 6 px por caractere: "aaaa · bbbb · cccc" tem 18 (108 px)
    expect(wrapSegments(ctx, ['aaaa', 'bbbb', 'cccc'], 108, 2)).toEqual(['aaaa · bbbb · cccc']);
    expect(wrapSegments(ctx, ['aaaa', 'bbbb', 'cccc'], 66, 3)).toEqual(['aaaa · bbbb', 'cccc']);
    expect(wrapSegments(ctx, ['aaaa', 'bbbb', 'cccc', 'dddd'], 42, 2)).toEqual(['aaaa', 'bbbb ·…']);
    expect(wrapSegments(ctx, [], 100, 2)).toEqual([]);
  });
});

describe('renderReportImage', () => {
  function mockCanvas({ ctx = fakeContext().ctx, blob = new Blob(['png'], { type: 'image/png' }) } = {}) {
    const canvases = [];
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function getContext(kind) {
      canvases.push({ canvas: this, kind });
      return ctx;
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback, type) => {
      canvases.at(-1).type = type;
      callback(blob);
    });
    return canvases;
  }

  it('creates a 1080×1350 PNG named after the period', async () => {
    const canvases = mockCanvas();

    const file = await renderReportImage(fullReport(), { t: en, language: 'en', today: TODAY, theme: imageTheme() });

    expect(canvases).toHaveLength(1);
    expect(canvases[0].canvas.width).toBe(1080);
    expect(canvases[0].canvas.height).toBe(1350);
    expect([IMAGE_WIDTH, IMAGE_HEIGHT]).toEqual([1080, 1350]);
    expect(canvases[0].kind).toBe('2d');
    expect(canvases[0].type).toBe('image/png');
    expect(file).toBeInstanceOf(File);
    expect(file.name).toBe('ethos-2026-03-01_2026-03-31.png');
    expect(file.type).toBe('image/png');
  });

  it('reads the colors from the tokens and loads the font first', async () => {
    const fake = fakeContext();
    mockCanvas({ ctx: fake.ctx });
    const style = document.documentElement.style;
    const theme = imageTheme();
    for (const [key, value] of Object.entries(theme.colors)) style.setProperty(`--${key}`, value);
    for (const [name, value] of Object.entries(theme.habits)) style.setProperty(`--habit-${name}`, value);
    style.setProperty('--font', theme.font);
    const load = vi.fn(async () => []);
    document.fonts = { load };

    try {
      await renderReportImage(fullReport(), { t: en, language: 'en', today: TODAY });
    } finally {
      delete document.fonts;
    }

    expect(load).toHaveBeenCalledWith(`700 32px ${theme.font}`);
    expect(fake.rects[0].color).toBe('#ffffff');
    expect(fake.texts.find((text) => text.text === 'Habit report').color).toBe('#000000');
  });

  it('draws with the fallback font when it cannot load', async () => {
    mockCanvas();
    document.fonts = { load: vi.fn(async () => Promise.reject(new Error('offline'))) };
    try {
      await expect(
        renderReportImage(fullReport(), { t: en, language: 'en', today: TODAY, theme: imageTheme() }),
      ).resolves.toBeInstanceOf(File);
    } finally {
      delete document.fonts;
    }
  });

  it('fails clearly without canvas or PNG', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    await expect(
      renderReportImage(fullReport(), { t: en, language: 'en', today: TODAY, theme: imageTheme() }),
    ).rejects.toThrow('canvas');

    vi.restoreAllMocks();
    mockCanvas({ blob: null });
    await expect(
      renderReportImage(fullReport(), { t: en, language: 'en', today: TODAY, theme: imageTheme() }),
    ).rejects.toThrow('PNG');
  });

  it('refuses to draw without the tokens', () => {
    expect(() => readImageTheme(document.documentElement)).toThrow('--fg');
  });
});
