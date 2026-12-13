import Link from '../../components/Link';
import { links, prices } from './data';

// Text of the keyboards post, one entry per site language. Each entry is a function of
// `brl`, the page's currency format, so the prices come from data.js in the language's own
// format. Paragraphs that carry links are fragments.

// an external link to links[key]
const ext = (key, text) => <Link href={links[key]} external>{text}</Link>;

const pt = (brl) => ({
  intro: 'Tenho quatro teclados. Dois eu comprei prontos e dois eu montei: soldei, escolhi switches e keycaps e configurei o firmware. Este post é sobre cada um deles, quanto custou, qual eu escolheria de novo e as duas coisas que eu tentei aprender e não consegui.',
  photos: {
    cover: {
      alt: 'Meu gato Loki, branco, deitado em cima do E-YOOSO Z686.',
      caption: 'O teclado principal, com supervisão.',
    },
    eYooso: {
      alt: 'E-YOOSO Z686 com a luz vermelha ligada, na frente do notebook, com o apoio de pulso de madeira.',
    },
    alice: {
      alt: 'CIDOO ABM066 com layout Alice, luz branca e keycaps cinza, pretas e transparentes.',
    },
    splits: {
      alt: 'Os dois splits lado a lado: o Totem atrás, ainda com keycaps brancas, e o Cheapino na frente.',
    },
    cheapino: {
      alt: 'Cheapino montado, com keycaps pretas do Razer e um knob na metade direita.',
    },
    totem: {
      alt: 'Totem com as keycaps pintadas de preto.',
    },
    position: {
      alt: 'Mãos na posição correta sobre o teclado, com os indicadores no F e no J e as teclas coloridas pelo dedo que deve apertar cada uma.',
      caption: (
        <>
          A posição correta: indicadores no F e no J, e cada cor marca as teclas de um dedo.
          Imagem:
          {' '}
          {ext('keybrHelp', 'keybr')}
          .
        </>
      ),
    },
  },
  main: {
    title: 'O principal: E-YOOSO Z686',
    text: [
      <>
        É o teclado que eu uso no dia a dia. Um 65% com fio, RGB, comprado no
        {' '}
        {ext('eYooso', 'AliExpress')}
        {' '}
        por
        {' '}
        <strong>{brl(prices.eYooso)}</strong>
        . As keycaps não são as originais: são de um Razer BlackWidow (explico mais abaixo).
      </>,
      <>
        Na frente dele fica um apoio de pulso de madeira comum, da Shopee,
        {' '}
        {ext('wristRest', 'parecido com este')}
        . Paguei
        {' '}
        <strong>{brl(prices.wristRest)}</strong>
        {' '}
        na época.
      </>,
    ],
  },
  alice: {
    title: 'O Alice: CIDOO ABM066',
    text: [
      <>
        O layout Alice separa as duas mãos e gira cada metade um pouco, mas tudo continua numa
        peça só. É um meio-termo entre o teclado comum e um split. O meu é o
        {' '}
        {ext('alice', 'CIDOO ABM066')}
        , que custou
        {' '}
        <strong>{brl(prices.alice)}</strong>
        .
      </>,
      'Foi o meu primeiro passo antes dos splits. Hoje não uso mais: ele fica guardado como teclado reserva.',
    ],
  },
  built: {
    title: 'Os dois que eu montei: Totem e Cheapino',
    text: 'Os dois são teclados split de código aberto: o projeto publica a PCB, a case para imprimir em 3D, a lista de peças e o guia de montagem. Você encomenda as peças, solda e grava o firmware.',
  },
  cheapino: {
    title: 'Cheapino',
    text: [
      <>
        O
        {' '}
        {ext('cheapino', 'Cheapino')}
        {' '}
        usa switches de perfil normal (tipo MX) e se configura pelo VIAL.
      </>,
      <>
        Gastei
        {' '}
        <strong>{brl(prices.cheapinoPair)}</strong>
        {' '}
        nele, mas isso é o preço de dois teclados. A PCB tem pedido mínimo de 5 unidades, então
        acabei comprando todas as peças em dobro, montei um e vendi as peças do segundo para um
        amigo. No fim, um Cheapino sai por
        {' '}
        <strong>{brl(prices.cheapino)}</strong>
        , já contando os
        {' '}
        {brl(prices.razerSecond)}
        {' '}
        do Razer de onde tirei as keycaps. A conta não é a metade exata do total porque no fim
        sempre sobra componente.
      </>,
      'A case não entrou na conta: um amigo que tem impressora 3D de filamento imprimiu para mim de graça.',
    ],
  },
  totem: {
    title: 'Totem',
    text: [
      <>
        O
        {' '}
        {ext('totem', 'Totem')}
        {' '}
        é low profile: usa switches Choc, mais baixos. Custou
        {' '}
        <strong>{brl(prices.totem)}</strong>
        {' '}
        com as keycaps, bem mais caro que o Cheapino. A case dele também foi impressa por um
        amigo.
      </>,
      <>
        As keycaps são o conjunto
        {' '}
        {ext('klpKeycaps', 'KLP Lame')}
        , que eu mandei imprimir na
        {' '}
        {ext('jlc3dp', 'JLC3DP')}
        {' '}
        por
        {' '}
        <strong>{brl(prices.klpKeycaps)}</strong>
        {' '}
        com frete e imposto. Escolhi o material mais barato, que só vinha em branco, e depois
        pintei tudo de preto. Devia ter pedido em preto desde o começo: acho que custava só um
        pouquinho a mais.
      </>,
    ],
  },
  versus: {
    title: 'Totem ou Cheapino?',
    intro: 'Se tivesse que ficar com um só, ficaria com o Cheapino, com certeza:',
    reasons: [
      ['Preço.', 'Saiu bem mais barato.'],
      ['Altura.', 'O Totem é low profile, e meu pulso fica mais confortável com o teclado um pouco mais alto, então o perfil normal ganha.'],
      ['Configuração.', (
        <>
          O Totem usa
          {' '}
          {ext('qmk', 'QMK')}
          : para mudar o mapa de teclas preciso editar o código, compilar, gerar o
          {' '}
          <code>.uf2</code>
          {' '}
          e gravar no teclado. O Cheapino usa
          {' '}
          {ext('vial', 'VIAL')}
          , que se configura num aplicativo com o teclado ligado, muito mais fácil.
        </>
      )],
    ],
    outro: 'A única vantagem do Totem é ter uma tecla a mais em cada ponta.',
  },
  razer: {
    title: 'As keycaps do Razer',
    text: (
      <>
        As keycaps do Cheapino e do E-YOOSO vieram de teclados Razer BlackWidow quebrados. Acho
        elas bonitas, então procurei BlackWidow com defeito na OLX e comprei dois: uns
        {' '}
        <strong>{brl(prices.razerFirst)}</strong>
        {' '}
        no primeiro e
        {' '}
        <strong>{brl(prices.razerSecond)}</strong>
        {' '}
        no segundo. Os teclados não funcionavam, mas as keycaps estavam inteiras. As do primeiro
        foram para o E-YOOSO, e as do segundo, para o Cheapino.
      </>
    ),
  },
  typing: {
    title: 'O que eu não consegui: digitar do jeito certo',
    before: 'Para usar bem um teclado split é preciso digitar do jeito certo, com os indicadores no F e no J. Eu aprendi a digitar sozinho, sem nenhuma instrução, e ficou a mania de apoiar os indicadores no D e no K. Num teclado comum isso passa; num split, onde cada metade é de uma mão, isso me atrapalha muito.',
    after: [
      <>
        Um amigo me recomendou o
        {' '}
        {ext('keybr', 'keybr')}
        , e cheguei a treinar com consistência por 3 ou 4 meses (
        {ext('keybrProfile', 'meu perfil')}
        ), mas desisti. Acho que o problema foi este: passava o dia inteiro digitando do meu
        jeito “errado” e só treinava o certo naqueles minutos, então nunca levei o treino para o
        dia a dia. Do jeito errado eu digito numa velocidade boa e estou muito acostumado. Do
        jeito certo eu fico agoniado por não chegar numa velocidade decente, e volto para o
        errado.
      </>,
      'Ainda não me dei por vencido. Um dia quero voltar a treinar.',
    ],
  },
  homeRow: {
    title: 'O que eu também não consegui: home row mods',
    text: [
      <>
        Home row mods colocam as teclas modificadoras (Ctrl, Shift, Alt, Win) na linha do meio:
        segurar o A vira Ctrl, por exemplo, e tocar continua sendo A. Assim os dedos não saem da
        posição de repouso.
        {' '}
        {ext('homeRowMods', 'Este artigo')}
        {' '}
        explica muito bem a ideia.
      </>,
      'Acho genial e queria ter me acostumado, mas falhei: o Ctrl no canto inferior esquerdo está gravado forte demais no meu cérebro. Vale a pena tentar; talvez você tenha mais sucesso que eu.',
    ],
  },
  escape: {
    title: 'O que deu certo: Esc no lugar do Caps Lock',
    text: 'A única alteração que eu mantenho nas minhas teclas é a troca do Esc com o Caps Lock. O Esc fica a um dedinho de distância, na linha do meio, em vez de lá no canto de cima, e o Caps Lock, que eu quase nunca uso, vai para longe. É a melhor mudança que dá para fazer num teclado, e recomendo muito.',
  },
  next: {
    title: 'Os próximos',
    text: (
      <>
        O que mais sinto falta nos meus splits é a linha de números. Por isso queria montar um
        {' '}
        {ext('silakka54', 'Silakka54')}
        , que tem essa linha. O
        {' '}
        {ext('sofle', 'Sofle')}
        {' '}
        também me atrai.
      </>
    ),
  },
  end: {
    title: 'No fim',
    text: [
      'Não me arrependo de ter montado os splits. Foi muito divertido soldar, pesquisar switches e keycaps, e os guias de montagem dos próprios autores são completos e fáceis de seguir.',
      'Ah, e todos são com fio. Não gosto de teclado sem fio.',
    ],
  },
  costs: {
    title: 'Quanto custou',
    columns: ['Item', 'Preço'],
    items: {
      eYooso: 'E-YOOSO Z686',
      wristRest: 'Apoio de pulso de madeira',
      alice: 'CIDOO ABM066 (Alice)',
      cheapino: 'Cheapino (componentes de um teclado e keycaps; case impressa por um amigo)',
      totem: `Totem (componentes de um teclado e keycaps KLP Lame, ${brl(prices.klpKeycaps)} com frete e imposto; case impressa por um amigo)`,
    },
    note: `As keycaps do Razer custaram uns ${brl(prices.razerFirst + prices.razerSecond)} pelos dois teclados quebrados: ${brl(prices.razerFirst)} do primeiro, cujas keycaps foram para o E-YOOSO, e ${brl(prices.razerSecond)} do segundo, que já estão na conta do Cheapino.`,
  },
});

const en = (brl) => ({
  intro: 'I have four keyboards. I bought two of them ready-made and built the other two: I soldered them, picked the switches and keycaps and set up the firmware. This post covers each one, what it cost, which one I would pick again and the two things I tried to learn and couldn’t.',
  photos: {
    cover: {
      alt: 'Loki, my white cat, lying on top of the E-YOOSO Z686.',
      caption: 'The main keyboard, under supervision.',
    },
    eYooso: {
      alt: 'The E-YOOSO Z686 with its red backlight on, in front of the laptop, with the wooden wrist rest.',
    },
    alice: {
      alt: 'The CIDOO ABM066 with its Alice layout, white backlight and grey, black and clear keycaps.',
    },
    splits: {
      alt: 'The two splits side by side: the Totem at the back, still with white keycaps, and the Cheapino in front.',
    },
    cheapino: {
      alt: 'The assembled Cheapino, with black Razer keycaps and a knob on the right half.',
    },
    totem: {
      alt: 'The Totem with its keycaps painted black.',
    },
    position: {
      alt: 'Hands in the correct position on a keyboard, with the index fingers on F and J and the keys colored by the finger that presses each one.',
      caption: (
        <>
          The correct position: index fingers on F and J, and each color marks one finger’s keys.
          Image:
          {' '}
          {ext('keybrHelp', 'keybr')}
          .
        </>
      ),
    },
  },
  main: {
    title: 'The main one: E-YOOSO Z686',
    text: [
      <>
        It is the keyboard I use every day. A wired 65% with RGB, bought on
        {' '}
        {ext('eYooso', 'AliExpress')}
        {' '}
        for
        {' '}
        <strong>{brl(prices.eYooso)}</strong>
        . The keycaps are not the original ones: they come from a Razer BlackWidow (more on
        that below).
      </>,
      <>
        In front of it sits a plain wooden wrist rest from Shopee,
        {' '}
        {ext('wristRest', 'similar to this one')}
        . I paid
        {' '}
        <strong>{brl(prices.wristRest)}</strong>
        {' '}
        at the time.
      </>,
    ],
  },
  alice: {
    title: 'The Alice: CIDOO ABM066',
    text: [
      <>
        The Alice layout splits the keys between the two hands and angles each half a little,
        but it all stays in one piece. It is a middle ground between a regular keyboard and a
        split. Mine is the
        {' '}
        {ext('alice', 'CIDOO ABM066')}
        , which cost
        {' '}
        <strong>{brl(prices.alice)}</strong>
        .
      </>,
      'It was my first step before the splits. I don’t use it anymore: it is kept as a spare.',
    ],
  },
  built: {
    title: 'The two I built: Totem and Cheapino',
    text: 'Both are open-source split keyboards: the project publishes the PCB, the 3D-printable case, the parts list and the build guide. You order the parts, solder them and flash the firmware.',
  },
  cheapino: {
    title: 'Cheapino',
    text: [
      <>
        The
        {' '}
        {ext('cheapino', 'Cheapino')}
        {' '}
        uses regular-height (MX-style) switches and is configured with VIAL.
      </>,
      <>
        I spent
        {' '}
        <strong>{brl(prices.cheapinoPair)}</strong>
        {' '}
        on it, but that is the price of two keyboards. The PCB has a minimum order of 5, so I
        ended up buying every part twice, built one and sold the parts for the second to a
        friend. In the end, one Cheapino comes to
        {' '}
        <strong>{brl(prices.cheapino)}</strong>
        , counting the
        {' '}
        {brl(prices.razerSecond)}
        {' '}
        for the Razer I took the keycaps from. It is not exactly half the total because there
        are always leftover components.
      </>,
      'The case is not in that count: a friend who has a filament 3D printer printed it for me for free.',
    ],
  },
  totem: {
    title: 'Totem',
    text: [
      <>
        The
        {' '}
        {ext('totem', 'Totem')}
        {' '}
        is low profile: it uses Choc switches, which are shorter. It cost
        {' '}
        <strong>{brl(prices.totem)}</strong>
        {' '}
        with the keycaps, much more than the Cheapino. Its case was also printed by a friend.
      </>,
      <>
        The keycaps are the
        {' '}
        {ext('klpKeycaps', 'KLP Lame')}
        {' '}
        set, which I had printed at
        {' '}
        {ext('jlc3dp', 'JLC3DP')}
        {' '}
        for
        {' '}
        <strong>{brl(prices.klpKeycaps)}</strong>
        {' '}
        including shipping and taxes. I chose the cheapest material, which only came in white,
        and painted them all black afterwards. I should have ordered them in black from the
        start: I think it cost only a little more.
      </>,
    ],
  },
  versus: {
    title: 'Totem or Cheapino?',
    intro: 'If I had to keep only one, it would be the Cheapino, no question:',
    reasons: [
      ['Price.', 'It came out much cheaper.'],
      ['Height.', 'The Totem is low profile, and my wrists are more comfortable with the keyboard a bit higher, so regular height wins.'],
      ['Configuration.', (
        <>
          The Totem uses
          {' '}
          {ext('qmk', 'QMK')}
          : to change the keymap I have to edit the code, compile it, build the
          {' '}
          <code>.uf2</code>
          {' '}
          and flash it to the keyboard. The Cheapino uses
          {' '}
          {ext('vial', 'VIAL')}
          , which you configure in an app with the keyboard plugged in, much easier.
        </>
      )],
    ],
    outro: 'The Totem’s only advantage is one extra key on each end.',
  },
  razer: {
    title: 'The Razer keycaps',
    text: (
      <>
        The keycaps on the Cheapino and the E-YOOSO came from broken Razer BlackWidow keyboards.
        I like how they look, so I searched OLX, a Brazilian classifieds site, for faulty
        BlackWidows and bought two: about
        {' '}
        <strong>{brl(prices.razerFirst)}</strong>
        {' '}
        for the first and
        {' '}
        <strong>{brl(prices.razerSecond)}</strong>
        {' '}
        for the second. The keyboards did not work, but the keycaps were intact. The first set
        went on the E-YOOSO, the second on the Cheapino.
      </>
    ),
  },
  typing: {
    title: 'What I couldn’t do: touch type properly',
    before: 'To use a split keyboard well you have to type properly, with your index fingers on F and J. I taught myself to type without any instruction and picked up the habit of resting my index fingers on D and K. On a regular keyboard that gets by; on a split, where each half belongs to one hand, it gets in my way a lot.',
    after: [
      <>
        A friend recommended
        {' '}
        {ext('keybr', 'keybr')}
        , and I trained consistently for 3 or 4 months (
        {ext('keybrProfile', 'my profile')}
        ), but I gave up. I think the problem was this: I spent the whole day typing my “wrong”
        way and only practised the right one during those minutes, so the training never carried
        over to daily use. The wrong way, I type at a decent speed and I am very used to it. The
        right way, I get frustrated at not reaching a decent speed, and go back to the wrong one.
      </>,
      'I haven’t given up yet. Some day I want to go back to training.',
    ],
  },
  homeRow: {
    title: 'What I also couldn’t do: home row mods',
    text: [
      <>
        Home row mods put the modifier keys (Ctrl, Shift, Alt, Win) on the middle row: holding A
        becomes Ctrl, for example, while tapping it is still A. That way your fingers never leave
        the resting position.
        {' '}
        {ext('homeRowMods', 'This article')}
        {' '}
        explains the idea very well.
      </>,
      'I think it is brilliant and I wish I had got used to it, but I failed: Ctrl in the bottom-left corner is burned too deep into my brain. It is worth a try; maybe you will have more luck than me.',
    ],
  },
  escape: {
    title: 'What worked: Esc in place of Caps Lock',
    text: 'The only change I keep on my keys is swapping Esc and Caps Lock. Esc sits a pinky’s reach away, on the middle row, instead of up in the corner, and Caps Lock, which I almost never use, moves out of the way. It is the best change you can make to a keyboard, and I highly recommend it.',
  },
  next: {
    title: 'What’s next',
    text: (
      <>
        What I miss most on my splits is the number row. That is why I would like to build a
        {' '}
        {ext('silakka54', 'Silakka54')}
        , which has one. The
        {' '}
        {ext('sofle', 'Sofle')}
        {' '}
        appeals to me too.
      </>
    ),
  },
  end: {
    title: 'In the end',
    text: [
      'I don’t regret building the splits. Soldering and researching switches and keycaps was a lot of fun, and the build guides by the authors themselves are thorough and easy to follow.',
      'Oh, and they are all wired. I don’t like wireless keyboards.',
    ],
  },
  costs: {
    title: 'What it cost',
    columns: ['Item', 'Price'],
    items: {
      eYooso: 'E-YOOSO Z686',
      wristRest: 'Wooden wrist rest',
      alice: 'CIDOO ABM066 (Alice)',
      cheapino: 'Cheapino (parts for one keyboard and keycaps; case printed by a friend)',
      totem: `Totem (parts for one keyboard and KLP Lame keycaps, ${brl(prices.klpKeycaps)} including shipping and taxes; case printed by a friend)`,
    },
    note: `The Razer keycaps cost about ${brl(prices.razerFirst + prices.razerSecond)} for the two broken keyboards: ${brl(prices.razerFirst)} for the first, whose keycaps went on the E-YOOSO, and ${brl(prices.razerSecond)} for the second, already counted in the Cheapino.`,
  },
});

const copy = { pt, en };

export default copy;
