export type QuickStartLang = 'en' | 'fr' | 'ja' | 'es' | 'pt-BR';

export interface QuickStartStep {
  number: string;
  title: string;
  body: string;
  tag?: string;
}

export interface QuickStartContent {
  lang: QuickStartLang;
  tabLabel: string;
  htmlLang: string;
  title: string;
  subtitle: string;
  goalLabel: string;
  goalText: string;
  stepsHeading: string;
  steps: QuickStartStep[];
  statusHeading: string;
  statuses: Array<{ label: string; meaning: string }>;
  tradeTitle: string;
  tradeBody: string;
  doneButton: string;
  closeLabel: string;
}

export const QUICK_START_LANG_ORDER: QuickStartLang[] = ['en', 'fr', 'ja', 'es', 'pt-BR'];

export const QUICK_START_CONTENT: Record<QuickStartLang, QuickStartContent> = {
  en: {
    lang: 'en',
    tabLabel: 'English',
    htmlLang: 'en',
    title: 'Quick Start: Card Arena',
    subtitle: 'Everything you need to play your first turn fast.',
    goalLabel: 'How to Win',
    goalText: 'Race to 20 Clues first! Win 2 out of 3 matches to unlock the next Vault.',
    stepsHeading: 'Play in 5 Easy Steps',
    steps: [
      {
        number: '1',
        title: 'Start Your Turn',
        body: 'All your resting cards stand back up, your Signet Wax refills, and you draw 1 card.',
      },
      {
        number: '2',
        title: 'Melt a Card to Make Wax',
        body: 'Tap "Melt a Card", then pick 1 card from your hand. It turns into Signet Wax and gives you +1 Max Wax for the rest of the match.',
        tag: '1 per turn',
      },
      {
        number: '3',
        title: 'Play Cards',
        body: 'Spend your Wax to play heroes (Agents), spells (Writs), or Relics from your hand. The number in the top corner is the Wax cost.',
      },
      {
        number: '4',
        title: 'Get Clues or Battle',
        body: 'Click a ready hero on your board to grab Clues toward 20 — OR click a tired (Exerted) enemy hero to battle them and knock them out!',
      },
      {
        number: '5',
        title: 'Defend & End Turn',
        body: 'Keep strong heroes ready if you want to stay safe — tired heroes can be battled by your opponent. Hit "End Turn" when you are done.',
      },
    ],
    statusHeading: 'Quick Status Guide',
    statuses: [
      {
        label: 'Exerted (Tired)',
        meaning: 'This card already acted. It stands back up at the start of your next turn.',
      },
      {
        label: 'Sealed Shut',
        meaning: 'Locked for 1 turn! A Sealed card cannot get Clues or battle until your turn ends.',
      },
    ],
    tradeTitle: 'Want to Swap Cards?',
    tradeBody:
      'Have extra cards? Visit the Trade tab to swap 1-for-1 safely with other players — both cards are held until the trade finishes.',
    doneButton: "Got It — Let's Play!",
    closeLabel: 'Close quick start guide',
  },

  fr: {
    lang: 'fr',
    tabLabel: 'Français',
    htmlLang: 'fr',
    title: 'Démarrage rapide : Arène',
    subtitle: 'Tout ce qu’il faut pour jouer ton premier tour en quelques secondes.',
    goalLabel: 'Comment gagner',
    goalText: 'Sois le premier à atteindre 20 Indices ! Gagne 2 matchs sur 3 pour ouvrir le coffre suivant.',
    stepsHeading: 'Joue en 5 étapes simples',
    steps: [
      {
        number: '1',
        title: 'Débute ton tour',
        body: 'Tes cartes fatiguées se redressent, ta Cire se recharge au maximum et tu pioches 1 carte.',
      },
      {
        number: '2',
        title: 'Fais fondre une carte (Cire)',
        body: 'Clique sur « Melt a Card », puis choisis 1 carte de ta main. Elle devient de la Cire et augmente ton Max de Cire de +1 pour toute la partie.',
        tag: '1 par tour',
      },
      {
        number: '3',
        title: 'Joue tes cartes',
        body: 'Dépense ta Cire pour poser des héros (Agents), des sorts ou des reliques. Le chiffre en haut indique le coût en Cire.',
      },
      {
        number: '4',
        title: 'Cherche des Indices ou attaque',
        body: 'Clique sur un héros prêt pour gagner des Indices vers 20 — OU défie un héros adverse fatigué (Exerted) pour le vaincre !',
      },
      {
        number: '5',
        title: 'Défends et termine ton tour',
        body: 'Garde tes héros solides debout pour te protéger : seuls les héros fatigués peuvent être défiés. Clique sur « End Turn » quand tu as fini.',
      },
    ],
    statusHeading: 'États des cartes',
    statuses: [
      {
        label: 'Fatiguée (Exerted)',
        meaning: 'Cette carte a déjà agi. Elle se redresse au début de ton prochain tour.',
      },
      {
        label: 'Scellée (Sealed Shut)',
        meaning: 'Bloquée pendant 1 tour ! Elle ne peut ni chercher d’Indices ni attaquer avant la fin de ton tour.',
      },
    ],
    tradeTitle: 'Envie d’échanger des cartes ?',
    tradeBody:
      'Tu as des doubles ? Va dans l’onglet Trade pour échanger 1 carte contre 1 en toute sécurité avec d’autres joueurs.',
    doneButton: 'Compris — À moi de jouer !',
    closeLabel: 'Fermer le guide rapide',
  },

  ja: {
    lang: 'ja',
    tabLabel: '日本語',
    htmlLang: 'ja',
    title: 'クイックスタート：カードアリーナ',
    subtitle: 'はじめてでもすぐ遊べる！かんたんルール。',
    goalLabel: '勝ち方',
    goalText: '先に手がかり（Clues）を20こ集めたら勝ち！3回勝負で2勝すると次の金庫が開きます。',
    stepsHeading: '5ステップでプレイしよう',
    steps: [
      {
        number: '1',
        title: 'ターンの始まり',
        body: 'お休み中のカードが起き上がり、ワックス（Wax）が満タンになって、カードを1枚引きます。',
      },
      {
        number: '2',
        title: 'カードを溶かしてワックスにする',
        body: '「Melt a Card」を押して、手札から1枚えらぼう。ずっと最大ワックスが +1 増えます。',
        tag: '1ターン1回',
      },
      {
        number: '3',
        title: 'カードを出す',
        body: 'ワックスを使ってヒーロー（Agent）や魔法、レリックを場に出そう。右上の数字が必要なワックスです。',
      },
      {
        number: '4',
        title: '手がかりを集めるか、バトルする',
        body: '起きているヒーローを選ぶと手がかりゲット！または、お休み中（Exerted）の相手ヒーローに勝負をしかけられます。',
      },
      {
        number: '5',
        title: '守ってターン終了',
        body: 'お休み中のカードは相手にねらわれやすいよ。強いヒーローを残して、「End Turn」で交代しよう。',
      },
    ],
    statusHeading: 'カードの状態',
    statuses: [
      {
        label: 'お休み中 (Exerted)',
        meaning: 'このターンは行動ずみ。次の自分のターンでまた起き上がります。',
      },
      {
        label: '封印 (Sealed Shut)',
        meaning: '1ターンおあずけ！自分のターンが終わるまで、手がかり集めもバトルもできません。',
      },
    ],
    tradeTitle: 'カードを交換したい？',
    tradeBody:
      '余ったカードは「Trade」タブで、ほかのプレイヤーと1対1で安全に交換できます。',
    doneButton: 'わかった！あそぶ',
    closeLabel: 'クイックスタートを閉じる',
  },

  es: {
    lang: 'es',
    tabLabel: 'Español',
    htmlLang: 'es',
    title: 'Inicio rápido: Arena de Cartas',
    subtitle: 'Todo lo que necesitas para jugar tu primer turno rápido.',
    goalLabel: 'Cómo ganar',
    goalText: '¡Llega primero a 20 Pistas (Clues)! Gana 2 de 3 partidas para abrir la siguiente Bóveda.',
    stepsHeading: 'Juega en 5 pasos fáciles',
    steps: [
      {
        number: '1',
        title: 'Empieza tu turno',
        body: 'Tus cartas cansadas se levantan, tu Cera (Wax) se recarga al máximo y robas 1 carta.',
      },
      {
        number: '2',
        title: 'Derrite una carta para crear Cera',
        body: 'Toca «Melt a Card» y elige 1 carta de tu mano. Se convierte en Cera y te da +1 de Cera Máxima por toda la partida.',
        tag: '1 por turno',
      },
      {
        number: '3',
        title: 'Juega cartas',
        body: 'Gasta tu Cera para poner héroes (Agents), hechizos o reliquias en la mesa. El número arriba muestra su costo de Cera.',
      },
      {
        number: '4',
        title: 'Consigue Pistas o batalla',
        body: 'Haz clic en un héroe listo para sumar Pistas hacia 20, o desafía a un héroe rival cansado (Exerted) para derrotarlo.',
      },
      {
        number: '5',
        title: 'Defiende y termina tu turno',
        body: 'Los héroes cansados pueden ser atacados. Deja héroes fuertes listos y presiona «End Turn» cuando termines.',
      },
    ],
    statusHeading: 'Guía rápida de estados',
    statuses: [
      {
        label: 'Cansada (Exerted)',
        meaning: 'Ya actuó en este turno. Se vuelve a levantar al empezar tu próximo turno.',
      },
      {
        label: 'Sellada (Sealed Shut)',
        meaning: '¡Bloqueada por 1 turno! No puede conseguir Pistas ni pelear hasta que termine tu turno.',
      },
    ],
    tradeTitle: '¿Quieres intercambiar cartas?',
    tradeBody:
      'Si tienes cartas repetidas, entra a la pestaña Trade para intercambiar 1 por 1 de forma segura con otros jugadores.',
    doneButton: '¡Listo — A jugar!',
    closeLabel: 'Cerrar guía rápida',
  },

  'pt-BR': {
    lang: 'pt-BR',
    tabLabel: 'Português',
    htmlLang: 'pt-BR',
    title: 'Início rápido: Arena de Cartas',
    subtitle: 'Tudo o que você precisa para jogar seu primeiro turno rapidinho.',
    goalLabel: 'Como vencer',
    goalText: 'Chegue a 20 Pistas (Clues) primeiro! Vença 2 de 3 partidas para abrir o próximo Cofre.',
    stepsHeading: 'Jogue em 5 passos fáceis',
    steps: [
      {
        number: '1',
        title: 'Comece seu turno',
        body: 'Suas cartas descansando ficam de pé de novo, sua Cera (Wax) enche e você compra 1 carta.',
      },
      {
        number: '2',
        title: 'Derreta uma carta para criar Cera',
        body: 'Clique em “Melt a Card” e escolha 1 carta da mão. Ela vira Cera e dá +1 de Cera Máxima pelo resto da partida.',
        tag: '1 por turno',
      },
      {
        number: '3',
        title: 'Jogue cartas',
        body: 'Gaste Cera para colocar heróis (Agents), feitiços ou relíquias na mesa. O número no topo é o custo de Cera.',
      },
      {
        number: '4',
        title: 'Pegue Pistas ou batalhe',
        body: 'Clique em um herói pronto para ganhar Pistas rumo a 20 — OU desafie um herói rival cansado (Exerted) para derrotá-lo!',
      },
      {
        number: '5',
        title: 'Defenda e passe a vez',
        body: 'Heróis cansados podem ser desafiados. Deixe heróis fortes prontos e clique em “End Turn” ao terminar.',
      },
    ],
    statusHeading: 'Status das cartas',
    statuses: [
      {
        label: 'Cansada (Exerted)',
        meaning: 'Já agiu neste turno. Ela volta a ficar pronta no começo do seu próximo turno.',
      },
      {
        label: 'Selada (Sealed Shut)',
        meaning: 'Travada por 1 turno! Não pode pegar Pistas nem batalhar até o fim do seu turno.',
      },
    ],
    tradeTitle: 'Quer trocar cartas?',
    tradeBody:
      'Tem cartas repetidas? Use a aba Trade para trocar 1 por 1 com segurança com outros jogadores.',
    doneButton: 'Entendi — Bora jogar!',
    closeLabel: 'Fechar guia rápido',
  },
};
