export type PrayerId =
  | 'senal'
  | 'credo'
  | 'padrenuestro'
  | 'avemaria'
  | 'gloria'
  | 'fatima'
  | 'salve'
  | 'oracionFinal';

export interface Prayer {
  id: PrayerId;
  title: string;
  paragraphs: string[];
}

export const PRAYERS: Record<PrayerId, Prayer> = {
  senal: {
    id: 'senal',
    title: 'Señal de la cruz',
    paragraphs: [
      'Por la señal de la Santa Cruz, de nuestros enemigos líbranos, Señor, Dios nuestro.',
      'En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.',
    ],
  },
  credo: {
    id: 'credo',
    title: 'Credo de los Apóstoles',
    paragraphs: [
      'Creo en Dios, Padre todopoderoso, creador del cielo y de la tierra.',
      'Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de Santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios, Padre todopoderoso.',
      'Desde allí ha de venir a juzgar a vivos y muertos.',
      'Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén.',
    ],
  },
  padrenuestro: {
    id: 'padrenuestro',
    title: 'Padrenuestro',
    paragraphs: [
      'Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo.',
      'Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación y líbranos del mal. Amén.',
    ],
  },
  avemaria: {
    id: 'avemaria',
    title: 'Avemaría',
    paragraphs: [
      'Dios te salve, María, llena eres de gracia, el Señor es contigo.',
      'Bendita tú eres entre todas las mujeres y bendito es el fruto de tu vientre, Jesús.',
      'Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.',
    ],
  },
  gloria: {
    id: 'gloria',
    title: 'Gloria',
    paragraphs: [
      'Gloria al Padre, y al Hijo, y al Espíritu Santo.',
      'Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.',
    ],
  },
  fatima: {
    id: 'fatima',
    title: 'Oración de Fátima',
    paragraphs: [
      'Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu misericordia. Amén.',
    ],
  },
  salve: {
    id: 'salve',
    title: 'Salve',
    paragraphs: [
      'Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve.',
      'A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando en este valle de lágrimas.',
      'Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro, muéstranos a Jesús, fruto bendito de tu vientre.',
      '¡Oh clementísima, oh piadosa, oh dulce siempre Virgen María!',
      'Ruega por nosotros, Santa Madre de Dios, para que seamos dignos de alcanzar las promesas de Nuestro Señor Jesucristo. Amén.',
    ],
  },
  oracionFinal: {
    id: 'oracionFinal',
    title: 'Oración final',
    paragraphs: [
      'Oh Dios, cuyo Hijo unigénito, con su vida, muerte y resurrección, nos alcanzó los premios de la vida eterna, concédenos a los que meditamos los misterios del Santísimo Rosario de la bienaventurada Virgen María, imitar lo que contienen y alcanzar lo que prometen. Por Jesucristo nuestro Señor. Amén.',
    ],
  },
};

export type MysterySetId = 'gozosos' | 'dolorosos' | 'gloriosos' | 'luminosos';

export interface Mystery {
  name: string;
  reference?: string;
  reflection: string;
  question: string;
}

export interface MysterySet {
  id: MysterySetId;
  title: string;
  mysteries: Mystery[];
}

export const MYSTERY_SETS: Record<MysterySetId, MysterySet> = {
  gozosos: {
    id: 'gozosos',
    title: 'Misterios gozosos',
    mysteries: [
      {
        name: 'La Anunciación del ángel a María',
        reference: 'Lc 1, 26-38',
        reflection:
          'María recibe una noticia que no entiende del todo, y responde con confianza. Su «sí» abre la puerta a Dios en la vida cotidiana.',
        question: '¿A qué me está invitando Dios hoy, y qué me cuesta responderle?',
      },
      {
        name: 'La Visitación de María a Isabel',
        reference: 'Lc 1, 39-56',
        reflection:
          'Apenas ha recibido la noticia, María sale deprisa a servir a su prima. Quien lleva a Jesús en el corazón no puede quedarse quieto: se pone en camino hacia los demás.',
        question: '¿A quién podría visitar o ayudar esta semana?',
      },
      {
        name: 'El nacimiento de Jesús',
        reference: 'Lc 2, 1-20',
        reflection:
          'Dios llega pequeño, pobre y sin ruido, en un establo. Los sencillos lo reconocen porque tienen el corazón abierto.',
        question: '¿Dónde busco a Dios con demasiado ruido y poca sencillez?',
      },
      {
        name: 'La presentación de Jesús en el templo',
        reference: 'Lc 2, 22-40',
        reflection:
          'María y José ofrecen a Dios lo más querido que tienen. Simeón y Ana, tras una larga espera, reconocen al Salvador en un niño.',
        question: '¿Qué puedo poner hoy en manos de Dios con confianza?',
      },
      {
        name: 'El Niño Jesús perdido y hallado en el templo',
        reference: 'Lc 2, 41-52',
        reflection:
          'María y José buscan con angustia a Jesús y lo encuentran en la casa del Padre. A veces Dios parece ausente y la búsqueda perseverante es ya una forma de oración.',
        question: '¿Qué lugar ocupa Jesús en mi día a día?',
      },
    ],
  },
  dolorosos: {
    id: 'dolorosos',
    title: 'Misterios dolorosos',
    mysteries: [
      {
        name: 'La oración de Jesús en el huerto de Getsemaní',
        reference: 'Mt 26, 36-46',
        reflection:
          'Jesús conoce la angustia y la soledad, y se abandona en la voluntad del Padre. Sus amigos duermen, pero Él no deja de orar.',
        question: '¿Qué carga necesito poner hoy ante Dios con total sinceridad?',
      },
      {
        name: 'La flagelación de Jesús',
        reference: 'Jn 19, 1',
        reflection:
          'El Inocente soporta el sufrimiento sin devolver violencia. Contemplarlo nos enseña a mirar con compasión a quienes sufren.',
        question: '¿Qué dolor ajeno estoy pasando por alto?',
      },
      {
        name: 'La coronación de espinas',
        reference: 'Mt 27, 27-31',
        reflection:
          'Se burlan de Jesús como rey, sin saber que lo es. Su reinado no se impone: se entrega con humildad y mansedumbre.',
        question: '¿Dónde me cuesta aceptar la humillación o la incomprensión?',
      },
      {
        name: 'Jesús con la cruz a cuestas',
        reference: 'Lc 23, 26-32',
        reflection:
          'Jesús carga con la cruz hacia el Calvario, y un desconocido, Simón de Cirene, le ayuda. Seguir a Cristo es llevar la propia cruz y también ayudar a llevar la de otros.',
        question: '¿Qué cruz me pesa hoy y quién puede ayudarme a llevarla?',
      },
      {
        name: 'La crucifixión y muerte de Jesús',
        reference: 'Lc 23, 33-46',
        reflection:
          'Desde la cruz Jesús perdona y se entrega al Padre. Su amor llega hasta el final y no deja fuera a nadie.',
        question: '¿A quién necesito perdonar, o de quién necesito pedir perdón?',
      },
    ],
  },
  gloriosos: {
    id: 'gloriosos',
    title: 'Misterios gloriosos',
    mysteries: [
      {
        name: 'La Resurrección de Jesús',
        reference: 'Jn 20, 1-18',
        reflection:
          'La tumba vacía cambia el llanto en alegría: la muerte no tiene la última palabra. Cristo vive y camina a nuestro lado.',
        question: '¿Qué situación mía necesita la luz de la esperanza pascual?',
      },
      {
        name: 'La Ascensión de Jesús al cielo',
        reference: 'Hch 1, 6-11',
        reflection:
          'Jesús vuelve al Padre y confía su misión a los discípulos. No nos deja solos: nos abre el camino al cielo y nos envía a vivir con los pies en la tierra.',
        question: '¿Cómo puedo ser hoy testigo suyo allí donde estoy?',
      },
      {
        name: 'La venida del Espíritu Santo',
        reference: 'Hch 2, 1-13',
        reflection:
          'Los discípulos, encerrados por el miedo, reciben el Espíritu y salen a anunciar. Él da valor, unidad y luz para lo que no sabemos hacer solos.',
        question: '¿Qué miedo me frena y qué necesito pedirle al Espíritu?',
      },
      {
        name: 'La Asunción de María',
        reference: 'Lc 1, 48-49 · Ap 11, 19',
        reflection:
          'La Iglesia cree que María, al terminar su vida, fue llevada en cuerpo y alma a la gloria de Dios. Es la primera en alcanzar lo que a todos nos espera.',
        question: '¿Vivo con la mirada puesta en el cielo al que estoy llamado?',
      },
      {
        name: 'La Coronación de María',
        reference: 'Ap 12, 1',
        reflection:
          'La Iglesia contempla a María junto a su Hijo, asociada a su gloria como Madre y Reina de misericordia. Quien se fio de Dios hasta la cruz participa de su alegría.',
        question: '¿Qué pido hoy a María para mí y para quienes quiero?',
      },
    ],
  },
  luminosos: {
    id: 'luminosos',
    title: 'Misterios luminosos',
    mysteries: [
      {
        name: 'El Bautismo de Jesús en el Jordán',
        reference: 'Mt 3, 13-17',
        reflection:
          'Jesús se mezcla con los pecadores y el Padre lo proclama su Hijo amado. Por el bautismo también yo soy hijo de Dios.',
        question: '¿Vivo como hijo amado del Padre o como quien tiene que ganarse su cariño?',
      },
      {
        name: 'Las bodas de Caná',
        reference: 'Jn 2, 1-12',
        reflection:
          'María advierte la necesidad de los novios y se la presenta a su Hijo. Su consejo sigue siendo el mismo: hacer lo que Él nos diga.',
        question: '¿Qué necesidad concreta puedo presentarle hoy a Jesús por medio de María?',
      },
      {
        name: 'El anuncio del Reino de Dios y la invitación a la conversión',
        reference: 'Mc 1, 14-15',
        reflection:
          'Jesús anuncia que Dios está cerca e invita a volver a Él y a creer en la Buena Noticia. La conversión empieza con un paso pequeño y sincero.',
        question: '¿Qué pequeño cambio me pide Dios en esta etapa de mi vida?',
      },
      {
        name: 'La Transfiguración',
        reference: 'Lc 9, 28-36',
        reflection:
          'En la montaña, los discípulos ven por un instante la gloria de Jesús. Esa luz les sostendrá cuando llegue la oscuridad de la cruz.',
        question: '¿Qué momentos de luz recuerdo para sostenerme en los días difíciles?',
      },
      {
        name: 'La institución de la Eucaristía',
        reference: 'Lc 22, 14-20',
        reflection:
          'En la última cena Jesús se queda con nosotros bajo el signo del pan y del vino. Se hace alimento para que aprendamos a entregarnos como Él.',
        question: '¿Cómo puedo vivir con más agradecimiento y atención la Eucaristía?',
      },
    ],
  },
};

type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const SET_BY_WEEKDAY: Record<Weekday, MysterySetId> = {
  0: 'gloriosos', // Domingo
  1: 'gozosos',   // Lunes
  2: 'dolorosos', // Martes
  3: 'gloriosos', // Miércoles
  4: 'luminosos', // Jueves
  5: 'dolorosos', // Viernes
  6: 'gozosos',   // Sábado
};

const weekdayFormatter = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
});

const dayMonthFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
});

export interface TodayRosary {
  key: string;
  label: string;
  set: MysterySet;
}

export function getTodayRosary(now: Date = new Date()): TodayRosary {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const weekday = now.getDay() as Weekday;

  const weekdayName = weekdayFormatter.format(now);
  const capitalized = weekdayName.charAt(0).toUpperCase() + weekdayName.slice(1);

  return {
    key: `${year}-${month}-${day}`,
    label: `${capitalized}, ${dayMonthFormatter.format(now)}`,
    set: MYSTERY_SETS[SET_BY_WEEKDAY[weekday]],
  };
}
