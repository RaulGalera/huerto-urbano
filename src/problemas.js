import { claveDeCultivo, cultivos } from './cultivos';

const MAX_RESULTADOS = 4;

export const SINTOMAS = [
  { id: 'amarillas', zona: 'hojas', es: 'Hojas amarillas', en: 'Yellow leaves' },
  {
    id: 'nervios',
    zona: 'hojas',
    es: 'Hojas nuevas amarillas con los nervios verdes',
    en: 'New leaves yellow with green veins',
  },
  { id: 'polvoBlanco', zona: 'hojas', es: 'Polvo blanco por encima', en: 'White powder on top' },
  { id: 'polvoNegro', zona: 'hojas', es: 'Polvo negro que se quita al frotar', en: 'Black powder that rubs off' },
  {
    id: 'bultos',
    zona: 'hojas',
    es: 'Bultitos naranjas o marrones por debajo',
    en: 'Orange or brown bumps underneath',
  },
  { id: 'manchas', zona: 'hojas', es: 'Manchas amarillas o marrones', en: 'Yellow or brown spots' },
  {
    id: 'mosaico',
    zona: 'hojas',
    es: 'Mezcla de verde claro y oscuro, con hojas deformadas',
    en: 'Light and dark green patches, with misshapen leaves',
  },
  { id: 'comidas', zona: 'hojas', es: 'Hojas comidas o con agujeros', en: 'Chewed leaves or holes' },
  { id: 'galerias', zona: 'hojas', es: 'Caminos dentro de la hoja', en: 'Tunnels inside the leaf' },
  { id: 'enrolladas', zona: 'hojas', es: 'Hojas nuevas enrolladas', en: 'Curled new leaves' },
  { id: 'puntas', zona: 'hojas', es: 'Puntas secas', en: 'Dry leaf tips' },
  {
    id: 'grupos',
    zona: 'planta',
    es: 'Bichitos juntos en los brotes o debajo de las hojas',
    en: 'Clusters of tiny bugs on shoots or under leaves',
  },
  {
    id: 'vuelan',
    zona: 'planta',
    es: 'Mosquitas blancas que vuelan al mover la planta',
    en: 'Tiny white flies that take off when you move the plant',
  },
  { id: 'telas', zona: 'planta', es: 'Telarañas muy finas', en: 'Very fine webs' },
  { id: 'pegajosa', zona: 'planta', es: 'Hojas o tallos pegajosos', en: 'Sticky leaves or stems' },
  { id: 'baba', zona: 'planta', es: 'Rastro de baba brillante', en: 'Shiny slime trail' },
  { id: 'orugas', zona: 'planta', es: 'Orugas o larvas', en: 'Caterpillars or grubs' },
  { id: 'rayas', zona: 'planta', es: 'Escarabajos a rayas', en: 'Striped beetles' },
  {
    id: 'cortada',
    zona: 'planta',
    es: 'Planta joven cortada a ras de tierra',
    en: 'Young plant cut off at soil level',
  },
  { id: 'mustia', zona: 'planta', es: 'Planta mustia o que no crece', en: 'Plant wilting or not growing' },
  {
    id: 'frutoNegro',
    zona: 'fruto',
    es: 'Mancha oscura y seca en la punta del fruto',
    en: 'Dark, dry patch at the tip of the fruit',
  },
  { id: 'blando', zona: 'fruto', es: 'Zonas blandas y mojadas', en: 'Soft, wet areas' },
  {
    id: 'frutoManchas',
    zona: 'fruto',
    es: 'Fruto con manchas, bultos o hendiduras',
    en: 'Fruit with spots, bumps or dents',
  },
  { id: 'nudos', zona: 'fruto', es: 'Raíces con bultos o nudos', en: 'Roots with lumps or knots' },
];

export const ZONAS = [
  { id: 'hojas', texto: 'En las hojas' },
  { id: 'planta', texto: 'En la planta' },
  { id: 'fruto', texto: 'En el fruto o la raíz' },
];

export const PROBLEMAS = {
  pulgon: {
    clase: 'plaga',
    sintomas: ['grupos', 'enrolladas', 'pegajosa', 'manchas'],
    es: {
      nombre: 'Pulgón',
      mira: 'Mira debajo de las hojas nuevas y en los brotes: son bichitos verdes, grises o negros, a menudo con hormigas.',
      hacer: 'Quítalos con un chorro de agua y echa jabón potásico por debajo de las hojas, al atardecer.',
      evitar: 'Deja flores cerca para que vengan las mariquitas, que se los comen, y vigila las hormigas.',
      tratamiento: 'Jabón potásico',
    },
    en: {
      nombre: 'Aphids',
      mira: 'Look under new leaves and on shoots: tiny green, grey or black bugs, often with ants around.',
      hacer: 'Knock them off with a jet of water and spray potassium soap under the leaves, at dusk.',
      evitar: 'Keep flowers nearby to attract ladybirds, which eat them, and watch out for ants.',
      tratamiento: 'Potassium soap',
    },
  },
  moscaBlanca: {
    clase: 'plaga',
    sintomas: ['vuelan', 'amarillas', 'pegajosa', 'mustia'],
    es: {
      nombre: 'Mosca blanca',
      mira: 'Mueve la planta: si sale una nube de mosquitas blancas, es esto. Viven debajo de las hojas.',
      hacer: 'Cuelga trampas amarillas pegajosas y echa jabón potásico por debajo de las hojas.',
      evitar: 'Revisa las plantas nuevas antes de meterlas en el huerto y quita las hojas muy atacadas.',
      tratamiento: 'Trampas amarillas y jabón potásico',
    },
    en: {
      nombre: 'Whitefly',
      mira: 'Shake the plant: if a cloud of tiny white flies comes out, this is it. They live under the leaves.',
      hacer: 'Hang yellow sticky traps and spray potassium soap under the leaves.',
      evitar: 'Check new plants before bringing them in and remove badly affected leaves.',
      tratamiento: 'Yellow traps and potassium soap',
    },
  },
  aranaRoja: {
    clase: 'plaga',
    sintomas: ['telas', 'manchas', 'mustia'],
    es: {
      nombre: 'Araña roja',
      mira: 'Busca telarañas finas y puntitos que se mueven debajo de la hoja. Sale con calor y ambiente seco.',
      hacer:
        'Moja bien la parte de abajo de las hojas con agua fría. Si sigue, usa azufre para huerto según su etiqueta.',
      evitar: 'No dejes que la planta pase sed en verano y revisa las hojas de abajo.',
      tratamiento: 'Agua fría por debajo de las hojas',
    },
    en: {
      nombre: 'Spider mites',
      mira: 'Look for fine webs and moving dots under the leaf. They show up in hot, dry weather.',
      hacer:
        'Wet the underside of the leaves well with cold water. If they persist, use garden sulphur as the label says.',
      evitar: 'Do not let the plant go thirsty in summer and check the lower leaves.',
      tratamiento: 'Cold water under the leaves',
    },
  },
  orugaCol: {
    clase: 'plaga',
    familias: ['crucíferas'],
    sintomas: ['orugas', 'comidas'],
    es: {
      nombre: 'Oruga de la col',
      mira: 'Busca orugas verdes o rayadas y grupos de huevos amarillos debajo de las hojas.',
      hacer: 'Quita a mano las orugas y los huevos. Si hay muchas, usa Bacillus thuringiensis según su etiqueta.',
      evitar: 'Tapa las coles con una malla fina para que la mariposa blanca no ponga huevos.',
      tratamiento: 'Quitar orugas y huevos a mano',
    },
    en: {
      nombre: 'Cabbage caterpillar',
      mira: 'Look for green or striped caterpillars and clusters of yellow eggs under the leaves.',
      hacer: 'Pick off caterpillars and eggs by hand. If there are many, use Bacillus thuringiensis as the label says.',
      evitar: 'Cover the plants with a fine net so the white butterfly cannot lay eggs.',
      tratamiento: 'Picking off caterpillars and eggs',
    },
  },
  polillaTomate: {
    clase: 'plaga',
    cultivos: ['tomate', 'patata', 'berenjena'],
    sintomas: ['galerias', 'orugas', 'frutoManchas'],
    es: {
      nombre: 'Polilla del tomate (tuta)',
      mira: 'Mira la hoja a contraluz: se ven caminos claros con una larva pequeña dentro.',
      hacer: 'Corta y tira a la basura las hojas y los frutos afectados. No los eches al compost.',
      evitar: 'Pon una malla fina y trampas de feromonas, y retira las plantas al acabar la temporada.',
      tratamiento: 'Quitar hojas y frutos afectados',
    },
    en: {
      nombre: 'Tomato leaf miner (Tuta)',
      mira: 'Hold the leaf to the light: you can see pale tunnels with a small grub inside.',
      hacer: 'Cut off affected leaves and fruit and put them in the bin, not in the compost.',
      evitar: 'Use a fine net and pheromone traps, and remove the plants at the end of the season.',
      tratamiento: 'Removing affected leaves and fruit',
    },
  },
  caracoles: {
    clase: 'plaga',
    sintomas: ['comidas', 'baba', 'cortada'],
    es: {
      nombre: 'Caracoles y babosas',
      mira: 'Sal de noche o después de llover: comen las hojas tiernas y dejan un rastro brillante.',
      hacer:
        'Recógelos a mano. También puedes enterrar un vaso con cerveza o dejar una teja y mirar debajo por la mañana.',
      evitar: 'Riega por la mañana y no dejes tablas ni hierba alta junto a las plantas pequeñas.',
      tratamiento: 'Recogerlos a mano y trampa de cerveza',
    },
    en: {
      nombre: 'Snails and slugs',
      mira: 'Go out at night or after rain: they eat tender leaves and leave a shiny trail.',
      hacer:
        'Pick them up by hand. You can also bury a cup of beer, or leave a roof tile and check under it in the morning.',
      evitar: 'Water in the morning and keep boards and tall grass away from small plants.',
      tratamiento: 'Hand picking and beer trap',
    },
  },
  escarabajoPatata: {
    clase: 'plaga',
    enTierra: true,
    cultivos: ['patata', 'berenjena', 'tomate'],
    sintomas: ['rayas', 'comidas', 'orugas'],
    es: {
      nombre: 'Escarabajo de la patata',
      mira: 'Los adultos son amarillos con rayas negras. Las larvas son rojizas y los huevos, naranjas, están debajo de la hoja.',
      hacer: 'Quita a mano adultos, larvas y huevos cada pocos días.',
      evitar: 'No repitas patatas en el mismo sitio y revisa las plantas desde que salen.',
      tratamiento: 'Quitar escarabajos y huevos a mano',
    },
    en: {
      nombre: 'Colorado potato beetle',
      mira: 'Adults are yellow with black stripes. Grubs are reddish and the orange eggs sit under the leaf.',
      hacer: 'Pick off adults, grubs and eggs every few days.',
      evitar: 'Do not grow potatoes in the same spot twice and check plants from the start.',
      tratamiento: 'Picking off beetles and eggs',
    },
  },
  gusanoGris: {
    clase: 'plaga',
    sintomas: ['cortada', 'orugas'],
    es: {
      nombre: 'Gusano gris',
      mira: 'Escarba junto a la planta cortada: es una oruga gris que se enrosca al tocarla.',
      hacer: 'Búscalo en la tierra alrededor de la planta y quítalo a mano.',
      evitar: 'Remueve la tierra antes de plantar y pon un aro de cartón alrededor del tallo.',
      tratamiento: 'Buscarlo en la tierra y quitarlo',
    },
    en: {
      nombre: 'Cutworm',
      mira: 'Dig next to the cut plant: it is a grey caterpillar that curls up when touched.',
      hacer: 'Look for it in the soil around the plant and remove it by hand.',
      evitar: 'Turn the soil before planting and put a cardboard collar around the stem.',
      tratamiento: 'Finding it in the soil and removing it',
    },
  },
  nematodos: {
    clase: 'plaga',
    enTierra: true,
    sintomas: ['nudos', 'mustia'],
    es: {
      nombre: 'Nematodos',
      mira: 'Arranca una planta que vaya mal: las raíces tienen bultos. No es lo mismo que las bolitas de habas, guisantes y judías, que son buenas.',
      hacer: 'No tienen cura en la planta. Retírala con toda la raíz.',
      evitar:
        'Echa compost, cambia de familia en ese bancal y, en verano, tapa la tierra mojada con un plástico transparente varias semanas.',
      tratamiento: 'Retirar la planta con la raíz',
    },
    en: {
      nombre: 'Nematodes',
      mira: 'Pull up a plant that is doing badly: the roots have lumps. The small nodules on beans and peas are different, and good.',
      hacer: 'There is no cure for the plant. Remove it with all its roots.',
      evitar:
        'Add compost, change crop family in that bed and, in summer, cover the wet soil with clear plastic for several weeks.',
      tratamiento: 'Removing the plant with its roots',
    },
  },
  mildiu: {
    clase: 'enfermedad',
    enTierra: ['aliáceas'],
    sintomas: ['manchas', 'puntas', 'frutoManchas'],
    es: {
      nombre: 'Mildiu',
      mira: 'Manchas que pasan de verde claro a amarillo y marrón, con pelusa gris por debajo. Sale después de días de lluvia.',
      hacer:
        'Quita las hojas con manchas y no mojes las demás. Si sigue lloviendo, usa un producto de cobre para huerto según su etiqueta.',
      evitar: 'Separa más las plantas para que corra el aire y riega al pie.',
      tratamiento: 'Quitar hojas con manchas',
    },
    en: {
      nombre: 'Downy mildew',
      mira: 'Spots that go from light green to yellow and brown, with grey fuzz underneath. It appears after rainy days.',
      hacer:
        'Remove spotted leaves and keep the others dry. If it keeps raining, use a garden copper product as the label says.',
      evitar: 'Space plants further apart so air can flow and water at the base.',
      tratamiento: 'Removing spotted leaves',
    },
  },
  oidio: {
    clase: 'enfermedad',
    sintomas: ['polvoBlanco', 'amarillas'],
    es: {
      nombre: 'Oídio',
      mira: 'Parece harina sobre las hojas. Es muy común en calabacín, pepino, melón y calabaza.',
      hacer: 'Quita las hojas peores y usa azufre para huerto según su etiqueta, sin echarlo con mucho calor.',
      evitar: 'Deja sitio entre plantas, no te pases con el abono y que les dé el sol.',
      tratamiento: 'Azufre',
    },
    en: {
      nombre: 'Powdery mildew',
      mira: 'It looks like flour on the leaves. Very common on courgette, cucumber, melon and pumpkin.',
      hacer: 'Remove the worst leaves and use garden sulphur as the label says, never in very hot weather.',
      evitar: 'Leave space between plants, do not overfeed and make sure they get sun.',
      tratamiento: 'Sulphur',
    },
  },
  roya: {
    clase: 'enfermedad',
    familias: ['leguminosas', 'aliáceas'],
    sintomas: ['bultos', 'manchas'],
    es: {
      nombre: 'Roya',
      mira: 'Pasa el dedo por debajo de la hoja: los bultitos sueltan un polvo naranja o marrón.',
      hacer: 'Quita las hojas afectadas y tíralas a la basura.',
      evitar: 'Riega al pie sin mojar las hojas y levanta las plantas del suelo con cañas.',
      tratamiento: 'Quitar hojas afectadas',
    },
    en: {
      nombre: 'Rust',
      mira: 'Rub under the leaf: the bumps release orange or brown powder.',
      hacer: 'Remove affected leaves and put them in the bin.',
      evitar: 'Water at the base without wetting the leaves and lift plants off the ground with canes.',
      tratamiento: 'Removing affected leaves',
    },
  },
  negrilla: {
    clase: 'enfermedad',
    sintomas: ['polvoNegro', 'pegajosa'],
    es: {
      nombre: 'Negrilla',
      mira: 'Es un polvo negro que se quita con el dedo. Sale encima de la melaza que dejan el pulgón y la mosca blanca.',
      hacer: 'Lava las hojas con agua y jabón potásico y quita el bicho que la provoca.',
      evitar: 'Trata pronto el pulgón y la mosca blanca.',
      tratamiento: 'Lavar con jabón potásico',
    },
    en: {
      nombre: 'Sooty mould',
      mira: 'A black powder that wipes off with your finger. It grows on the honeydew left by aphids and whitefly.',
      hacer: 'Wash the leaves with water and potassium soap and deal with the insect behind it.',
      evitar: 'Treat aphids and whitefly early.',
      tratamiento: 'Washing with potassium soap',
    },
  },
  podredumbre: {
    clase: 'enfermedad',
    sintomas: ['blando', 'mustia'],
    es: {
      nombre: 'Podredumbre blanda',
      mira: 'La zona está blanda, mojada y oscura, y suele oler mal.',
      hacer: 'Corta lo afectado, tíralo y riega menos.',
      evitar: 'No encharques la tierra, evita golpes en la planta y no dejes frutos tocando el suelo mojado.',
      tratamiento: 'Quitar lo podrido y regar menos',
    },
    en: {
      nombre: 'Soft rot',
      mira: 'The area is soft, wet and dark, and often smells bad.',
      hacer: 'Cut off what is affected, throw it away and water less.',
      evitar: 'Do not flood the soil, avoid bruising the plant and keep fruit off wet ground.',
      tratamiento: 'Removing rotten parts and watering less',
    },
  },
  virus: {
    clase: 'enfermedad',
    familias: ['solanáceas'],
    sintomas: ['mosaico', 'frutoManchas', 'mustia'],
    es: {
      nombre: 'Virus (mosaico o bronceado)',
      mira: 'La planta se queda pequeña, con hojas de varios verdes o deformadas y frutos con manchas y hendiduras.',
      hacer: 'No tiene cura. Arranca la planta y tírala a la basura para que no contagie a las demás.',
      evitar: 'Lávate las manos y limpia las tijeras entre plantas. Los bichos pequeños también lo llevan.',
      tratamiento: 'Retirar la planta',
    },
    en: {
      nombre: 'Virus (mosaic or spotted wilt)',
      mira: 'The plant stays small, with patchy or misshapen leaves and spotted, dented fruit.',
      hacer: 'There is no cure. Pull up the plant and bin it so it does not infect the others.',
      evitar: 'Wash your hands and clean your scissors between plants. Tiny insects also spread it.',
      tratamiento: 'Removing the plant',
    },
  },
  calcio: {
    clase: 'cuidado',
    cultivos: ['tomate', 'pimiento', 'guindilla', 'berenjena', 'calabaza', 'calabacin', 'sandia'],
    sintomas: ['frutoNegro'],
    es: {
      nombre: 'Falta de calcio en el fruto (peseta)',
      mira: 'La mancha está justo en la punta contraria al rabito, seca y hundida. No es una plaga ni se contagia.',
      hacer: 'Riega de forma regular, sin pasar de seco a encharcado, y quita los frutos dañados.',
      evitar: 'Cubre la tierra con paja para que guarde la humedad y no abones de más.',
    },
    en: {
      nombre: 'Lack of calcium in the fruit (blossom end rot)',
      mira: 'The patch is right at the end opposite the stem, dry and sunken. It is not a pest and it does not spread.',
      hacer: 'Water evenly, without going from dry to flooded, and remove damaged fruit.',
      evitar: 'Cover the soil with straw to keep it moist and do not overfeed.',
    },
  },
  hierro: {
    clase: 'cuidado',
    sintomas: ['nervios', 'amarillas'],
    es: {
      nombre: 'Falta de hierro',
      mira: 'Amarillean primero las hojas nuevas, pero los nervios siguen verdes.',
      hacer: 'Echa humus de lombriz líquido o un abono con hierro según su etiqueta.',
      evitar: 'Añade compost cada temporada y no encharques la tierra.',
    },
    en: {
      nombre: 'Lack of iron',
      mira: 'New leaves turn yellow first, but the veins stay green.',
      hacer: 'Use liquid worm castings or a fertiliser with iron as the label says.',
      evitar: 'Add compost every season and do not flood the soil.',
    },
  },
  riego: {
    clase: 'cuidado',
    sintomas: ['mustia', 'puntas', 'amarillas'],
    es: {
      nombre: 'Demasiada agua o demasiado poca',
      mira: 'Mete el dedo en la tierra. Si está seca a 2 cm, le falta agua. Si está empapada desde hace días, le sobra.',
      hacer: 'Si está seca, riega despacio y al pie. Si está empapada, no riegues hasta que se seque por arriba.',
      evitar: 'Comprueba la tierra antes de regar y mira que las macetas tengan agujeros abajo.',
    },
    en: {
      nombre: 'Too much or too little water',
      mira: 'Push a finger into the soil. If it is dry at 2 cm, it needs water. If it has been soaked for days, it has too much.',
      hacer: 'If dry, water slowly at the base. If soaked, stop watering until the top dries out.',
      evitar: 'Check the soil before watering and make sure pots have holes at the bottom.',
    },
  },
};

function afecta(problema, clave) {
  if (!clave || !(problema.familias || problema.cultivos)) return true;
  return Boolean(
    (problema.cultivos && problema.cultivos.includes(clave)) ||
    (problema.familias && problema.familias.includes(cultivos[clave].familia)),
  );
}

function raices(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
    .map((x) => x.replace(/(es|s|e)$/, ''))
    .join(' ');
}

const NOMBRES = Object.entries(PROBLEMAS)
  .filter(([, p]) => p.clase !== 'cuidado')
  .flatMap(([id, p]) =>
    [p.es.nombre, p.en.nombre].flatMap((x) =>
      x
        .replace(/\(.*\)/, '')
        .split(/ y | and /)
        .map((nombre) => ({ id, raiz: ' ' + raices(nombre) + ' ' })),
    ),
  );

export function problemaDe(texto) {
  const buscado = ' ' + raices(texto || '') + ' ';
  const encontrado = NOMBRES.find((n) => buscado.includes(n.raiz));
  return encontrado ? encontrado.id : null;
}

export function quedaEnTierra(id, cultivo) {
  const { enTierra } = PROBLEMAS[id];
  const clave = claveDeCultivo(cultivo);
  if (!enTierra || !clave || !afecta(PROBLEMAS[id], clave)) return false;
  return enTierra === true || enTierra.includes(cultivos[clave].familia);
}

function posibles(cultivo) {
  const clave = cultivo ? claveDeCultivo(cultivo) : null;
  return Object.entries(PROBLEMAS).filter(([, p]) => afecta(p, clave));
}

export function sintomasDe(cultivo) {
  const vistos = new Set(posibles(cultivo).flatMap(([, p]) => p.sintomas));
  return SINTOMAS.filter((s) => vistos.has(s.id));
}

export function buscarProblemas(cultivo, marcados) {
  return posibles(cultivo)
    .map(([id, p]) => ({
      id,
      ...p,
      aciertos: marcados.filter((s) => p.sintomas.includes(s)).length,
      principal: marcados.includes(p.sintomas[0]),
    }))
    .filter((p) => p.aciertos)
    .sort(
      (a, b) =>
        b.aciertos - a.aciertos || Number(b.principal) - Number(a.principal) || a.sintomas.length - b.sintomas.length,
    )
    .slice(0, MAX_RESULTADOS);
}
