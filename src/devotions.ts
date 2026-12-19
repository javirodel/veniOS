export type PrayerViewId = 'rosario' | 'pentecostes' | 'humildad' | 'propias';

export interface PrayerNavItem {
  id: PrayerViewId;
  shortLabel: string;
  title: string;
  subtitle: string;
}

export const PRAYER_NAV_ITEMS: readonly PrayerNavItem[] = [
  {
    id: 'rosario',
    shortLabel: 'Rosario',
    title: 'Santo Rosario',
    subtitle: 'Misterios del día',
  },
  {
    id: 'pentecostes',
    shortLabel: 'Pentecostés',
    title: 'Secuencia de Pentecostés',
    subtitle: 'Veni, Sancte Spiritus',
  },
  {
    id: 'humildad',
    shortLabel: 'Humildad',
    title: 'Letanías de la Humildad',
    subtitle: 'Cardenal Rafael Merry del Val',
  },
  {
    id: 'propias',
    shortLabel: 'Propias',
    title: 'Oraciones propias',
    subtitle: 'Tu devocionario personal',
  },
] as const;

export interface SequenceStanza {
  step: string;
  roman: string;
  lines: readonly string[];
  amen?: boolean;
}

export const PENTECOST_SEQUENCE: readonly SequenceStanza[] = [
  {
    step: 'pentecostes-1',
    roman: 'I',
    lines: [
      'Ven, Espíritu divino,',
      'manda tu luz desde el cielo.',
      'Padre amoroso del pobre;',
      'don, en tus dones espléndido;',
      'luz que penetra las almas;',
      'fuente del mayor consuelo.',
    ],
  },
  {
    step: 'pentecostes-2',
    roman: 'II',
    lines: [
      'Ven, dulce huésped del alma,',
      'descanso de nuestro esfuerzo,',
      'tregua en el duro trabajo,',
      'brisa en las horas de fuego,',
      'gozo que enjuga las lágrimas',
      'y reconforta en los duelos.',
    ],
  },
  {
    step: 'pentecostes-3',
    roman: 'III',
    lines: [
      'Entra hasta el fondo del alma,',
      'divina luz, y enriquécenos.',
      'Mira el vacío del hombre',
      'si tú le faltas por dentro;',
      'mira el poder del pecado',
      'cuando no envías tu aliento.',
    ],
  },
  {
    step: 'pentecostes-4',
    roman: 'IV',
    lines: [
      'Riega la tierra en sequía,',
      'sana el corazón enfermo,',
      'lava las manchas, infunde',
      'calor de vida en el hielo,',
      'doma el espíritu indómito,',
      'guía al que tuerce el sendero.',
    ],
  },
  {
    step: 'pentecostes-5',
    roman: 'V',
    lines: [
      'Reparte tus siete dones',
      'según la fe de tus siervos;',
      'por tu bondad y tu gracia,',
      'dale al esfuerzo su mérito;',
      'salva al que busca salvarse',
      'y danos tu gozo eterno.',
    ],
    amen: true,
  },
] as const;

export interface LitanyGroup {
  step: string;
  sectionId?: string;
  sectionTitle?: string;
  title: string;
  response: string;
  items: readonly string[];
}

export const LITANY_OF_HUMILITY = {
  opening: {
    step: 'humildad-intro',
    invocation: 'Jesús, manso y humilde de Corazón,',
    response: 'Óyeme.',
  },
  groups: [
    {
      step: 'humildad-deseo',
      sectionId: 'humildad-librame',
      sectionTitle: 'Líbrame, Jesús',
      title: 'Del deseo',
      response: 'Líbrame, Jesús.',
      items: [
        'Del deseo de ser estimado,',
        'Del deseo de ser alabado,',
        'Del deseo de ser honrado,',
        'Del deseo de ser aplaudido,',
        'Del deseo de ser preferido a otros,',
        'Del deseo de ser consultado,',
        'Del deseo de ser aceptado,',
      ],
    },
    {
      step: 'humildad-temor',
      title: 'Del temor',
      response: 'Líbrame, Jesús.',
      items: [
        'Del temor de ser humillado,',
        'Del temor de ser despreciado,',
        'Del temor de ser reprendido,',
        'Del temor de ser calumniado,',
        'Del temor de ser olvidado,',
        'Del temor de ser puesto en ridículo,',
        'Del temor de ser injuriado,',
        'Del temor de ser juzgado con malicia,',
      ],
    },
    {
      step: 'humildad-desearlo',
      sectionId: 'humildad-gracia',
      sectionTitle: 'Gracia de desearlo',
      title: 'Por los demás',
      response: 'Jesús, dame la gracia de desearlo.',
      items: [
        'Que otros sean más estimados que yo,',
        'Que otros crezcan en la opinión del mundo y yo me eclipse,',
        'Que otros sean alabados y de mí no se haga caso,',
        'Que otros sean empleados en cargos y a mí se me juzgue inútil,',
        'Que otros sean preferidos a mí en todo,',
        'Que los demás sean más santos que yo con tal que yo sea todo lo santo que pueda,',
      ],
    },
  ] as readonly LitanyGroup[],
  closingPrayer: {
    step: 'humildad-oracion',
    title: 'Oración',
    text: 'Oh Jesús que, siendo Dios, te humillaste hasta la muerte, y muerte de cruz, para ser ejemplo perenne que confunda nuestro orgullo y amor propio. Concédenos la gracia de aprender y practicar tu ejemplo, para que humillándonos como corresponde a nuestra miseria aquí en la tierra, podamos ser ensalzados hasta gozar eternamente de ti en el cielo. Amén.',
  },
} as const;
