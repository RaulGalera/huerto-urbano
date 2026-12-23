import { cultivos } from './cultivos';
import { nombreCultivo } from './precios';
import { idioma } from './idioma';
import { mayuscula } from './util';
import { mesesEnZona } from './clima';

export const BASICOS = [
  {
    icono: 'sunny-outline',
    es: {
      titulo: 'Busca sol',
      texto:
        'Casi todas las hortalizas necesitan al menos 6 horas de sol directo. Si tu terraza tiene menos, empieza por lechuga, espinaca, acelga o rábano, que aguantan la semisombra.',
    },
    en: {
      titulo: 'Look for sun',
      texto:
        'Most vegetables need at least 6 hours of direct sun. If your balcony gets less, start with lettuce, spinach, chard or radish, which cope with partial shade.',
    },
  },
  {
    icono: 'water-outline',
    es: {
      titulo: 'Riega poco y a menudo',
      texto:
        'Mete un dedo en la tierra: si los primeros 2 cm están secos, toca regar. Riega al pie de la planta, temprano o al atardecer, y sin mojar las hojas.',
    },
    en: {
      titulo: 'Water little and often',
      texto:
        'Push a finger into the soil: if the top 2 cm are dry, it is time to water. Water at the base of the plant, early or at dusk, without wetting the leaves.',
    },
  },
  {
    icono: 'cube-outline',
    es: {
      titulo: 'Buena tierra y agujeros',
      texto:
        'Usa sustrato para huerto con algo de compost, no tierra del jardín. La maceta o la mesa de cultivo tiene que tener agujeros para que salga el agua que sobra.',
    },
    en: {
      titulo: 'Good soil and drainage',
      texto:
        'Use vegetable potting mix with some compost, not garden soil. Pots and grow tables need holes so the extra water can drain away.',
    },
  },
  {
    icono: 'leaf-outline',
    es: {
      titulo: 'Empieza con poco',
      texto:
        'Dos o tres cultivos fáciles bastan para la primera temporada. Filtra por "Fáciles" aquí abajo y elige los que te gusten comer.',
    },
    en: {
      titulo: 'Start small',
      texto:
        'Two or three easy crops are enough for your first season. Filter by "Easy" below and pick the ones you like to eat.',
    },
  },
  {
    icono: 'repeat-outline',
    es: {
      titulo: 'Cambia de sitio cada temporada',
      texto:
        'No repitas la misma familia en la misma parcela dos temporadas seguidas: cansa la tierra y atrae plagas. La app te avisa al apuntar una siembra.',
    },
    en: {
      titulo: 'Rotate every season',
      texto:
        'Do not grow the same family in the same plot two seasons in a row: it tires the soil and attracts pests. The app warns you when you add a sowing.',
    },
  },
];

export const FICHAS = {
  tomate: {
    nombreEn: 'tomato',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 50,
    maceta: 40,
    es_consejo: 'Ponle un tutor (una caña) al plantarlo y quita los brotes que salen entre el tallo y las hojas.',
    en_consejo: 'Give it a stake when planting and pinch out the shoots that grow between the stem and the leaves.',
  },
  lechuga: {
    nombreEn: 'lettuce',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 30,
    maceta: 20,
    es_consejo: 'Siembra unas pocas cada 2 o 3 semanas para tener siempre. Con mucho calor se sube a flor y amarga.',
    en_consejo: 'Sow a few every 2 or 3 weeks to always have some. In strong heat it bolts and turns bitter.',
  },
  pimiento: {
    nombreEn: 'pepper',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 40,
    maceta: 30,
    es_consejo: 'Necesita calor para crecer. Mejor compra plantel en vez de sembrar la semilla.',
    en_consejo: 'It needs warmth to grow. Buying young plants is easier than starting from seed.',
  },
  calabacin: {
    nombreEn: 'courgette',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 80,
    maceta: 50,
    es_consejo: 'Con una o dos plantas basta para una familia. Cógelos pequeños, de unos 20 cm.',
    en_consejo: 'One or two plants are enough for a family. Pick them small, about 20 cm long.',
  },
  cebolla: {
    nombreEn: 'onion',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 10,
    maceta: 20,
    es_consejo: 'Riega poco. Está lista cuando las hojas se doblan y se ponen amarillas.',
    en_consejo: 'Water lightly. It is ready when the leaves fall over and turn yellow.',
  },
  patata: {
    nombreEn: 'potato',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 35,
    maceta: 40,
    es_consejo: 'Planta trozos con dos o tres ojos y arrima tierra al tallo cuando crezca.',
    en_consejo: 'Plant pieces with two or three eyes and hill soil up around the stem as it grows.',
  },
  zanahoria: {
    nombreEn: 'carrot',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 5,
    maceta: 30,
    es_consejo: 'La tierra tiene que estar suelta y sin piedras. Aclara las plantitas para que no se toquen.',
    en_consejo: 'The soil must be loose and stone free. Thin the seedlings so they do not touch.',
  },
  berenjena: {
    nombreEn: 'aubergine',
    dificultad: 'dificil',
    sol: 'pleno',
    distancia: 50,
    maceta: 40,
    es_consejo: 'Es la que más calor pide. Riega sin falta en verano y vigila el escarabajo de la patata.',
    en_consejo: 'It needs the most heat. Water regularly in summer and watch for Colorado beetles.',
  },
  pepino: {
    nombreEn: 'cucumber',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 40,
    maceta: 40,
    es_consejo: 'Dale una red o malla para trepar. Si le falta agua, sale amargo.',
    en_consejo: 'Give it a net to climb. If it lacks water, the fruit turns bitter.',
  },
  'judia verde': {
    nombreEn: 'green bean',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 15,
    maceta: 30,
    es_consejo: 'Siembra directa cuando ya no haga frío. Las de enrame necesitan cañas para subir.',
    en_consejo: 'Sow straight in the ground once frosts are over. Climbing types need canes.',
  },
  fresa: {
    nombreEn: 'strawberry',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 30,
    maceta: 20,
    es_consejo:
      'Pon paja debajo para que la fruta no toque la tierra. Corta los estolones si quieres fresas más grandes.',
    en_consejo: 'Put straw underneath so the fruit does not touch the soil. Cut the runners for bigger berries.',
  },
  espinaca: {
    nombreEn: 'spinach',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 15,
    maceta: 20,
    es_consejo: 'Es de tiempo fresco: siémbrala en otoño o a finales de invierno. Corta las hojas de fuera.',
    en_consejo: 'It likes cool weather: sow it in autumn or late winter. Pick the outer leaves.',
  },
  acelga: {
    nombreEn: 'chard',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 30,
    maceta: 30,
    es_consejo: 'Corta las hojas de fuera y la planta sigue dando durante meses.',
    en_consejo: 'Cut the outer leaves and the plant keeps producing for months.',
  },
  ajo: {
    nombreEn: 'garlic',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 15,
    maceta: 20,
    es_consejo: 'Planta los dientes con la punta hacia arriba. Riega muy poco, sobre todo al final.',
    en_consejo: 'Plant the cloves pointy end up. Water very little, especially near harvest.',
  },
  brocoli: {
    nombreEn: 'broccoli',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 50,
    maceta: 40,
    es_consejo: 'Corta la cabeza antes de que se abran las flores amarillas. Después salen brotes pequeños.',
    en_consejo: 'Cut the head before the yellow flowers open. Smaller side shoots grow afterwards.',
  },
  puerro: {
    nombreEn: 'leek',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 15,
    maceta: 30,
    es_consejo: 'Arrima tierra al tallo para que salga más parte blanca.',
    en_consejo: 'Hill soil up around the stem to get a longer white part.',
  },
  haba: {
    nombreEn: 'broad bean',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 25,
    maceta: 30,
    es_consejo: 'Se siembra en otoño y aguanta el frío. Despunta la planta si salen pulgones.',
    en_consejo: 'Sow it in autumn, it handles the cold. Pinch out the tips if aphids appear.',
  },
  guisante: {
    nombreEn: 'pea',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 10,
    maceta: 25,
    es_consejo: 'Ponle ramas o una malla para trepar. Cógelos a menudo y dará más.',
    en_consejo: 'Give it twigs or a net to climb. Pick often and it will give more.',
  },
  rabano: {
    nombreEn: 'radish',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 5,
    maceta: 15,
    es_consejo: 'El más rápido: en un mes ya se come. Ideal para empezar y para niños.',
    en_consejo: 'The fastest one: ready to eat in a month. Ideal to start with and for kids.',
  },
  melon: {
    nombreEn: 'melon',
    dificultad: 'dificil',
    sol: 'pleno',
    distancia: 80,
    maceta: 40,
    es_consejo: 'Necesita mucho sitio y calor. Está maduro cuando huele dulce y el rabito se agrieta.',
    en_consejo: 'It needs lots of space and heat. It is ripe when it smells sweet and the stalk cracks.',
  },
  sandia: {
    nombreEn: 'watermelon',
    dificultad: 'dificil',
    sol: 'pleno',
    distancia: 100,
    maceta: 50,
    es_consejo: 'Pide mucho espacio, sol y agua. Está lista cuando el zarcillo de al lado se seca.',
    en_consejo: 'It needs lots of space, sun and water. It is ready when the tendril next to it dries up.',
  },
  coliflor: {
    nombreEn: 'cauliflower',
    dificultad: 'dificil',
    sol: 'pleno',
    distancia: 50,
    maceta: 40,
    es_consejo: 'Cuando asome la pella, tápala con sus propias hojas para que quede blanca.',
    en_consejo: 'When the head appears, cover it with its own leaves to keep it white.',
  },
  calabaza: {
    nombreEn: 'pumpkin',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 100,
    maceta: 50,
    es_consejo: 'Ocupa mucho: déjala correr por el suelo. Se recoge cuando la piel está dura.',
    en_consejo: 'It spreads a lot: let it run along the ground. Harvest when the skin is hard.',
  },
  remolacha: {
    nombreEn: 'beetroot',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 15,
    maceta: 25,
    es_consejo: 'De cada semilla salen varias plantas: deja solo una. Está mejor cuando mide como una pelota de tenis.',
    en_consejo: 'Each seed gives several plants: keep only one. It is best at tennis ball size.',
  },
  col: {
    nombreEn: 'cabbage',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 50,
    maceta: 40,
    es_consejo: 'También se llama repollo. Vigila las orugas por debajo de las hojas y córtala cuando esté dura.',
    en_consejo: 'Check for caterpillars under the leaves and cut it when the head feels firm.',
  },
  lombarda: {
    nombreEn: 'red cabbage',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 50,
    maceta: 40,
    es_consejo: 'Se cuida como la col. Con el frío coge más color y sabe más dulce.',
    en_consejo: 'Grow it like cabbage. Cold weather gives it more colour and a sweeter taste.',
  },
  'col de bruselas': {
    nombreEn: 'Brussels sprout',
    dificultad: 'dificil',
    sol: 'pleno',
    distancia: 70,
    maceta: 40,
    es_consejo: 'Necesita frío para salir rica. Recoge de abajo hacia arriba.',
    en_consejo: 'It needs cold to taste good. Pick from the bottom up.',
  },
  kale: {
    nombreEn: 'kale',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 40,
    maceta: 30,
    es_consejo: 'Es la col rizada. Corta las hojas de fuera y sigue dando todo el invierno.',
    en_consejo: 'Pick the outer leaves and it keeps producing all winter.',
  },
  nabo: {
    nombreEn: 'turnip',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 15,
    maceta: 25,
    es_consejo: 'Siémbralo directo en la tierra y no lo dejes crecer mucho, que se pone duro.',
    en_consejo: 'Sow it straight in the ground and do not let it get too big or it turns woody.',
  },
  colirrabano: {
    nombreEn: 'kohlrabi',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 25,
    maceta: 25,
    es_consejo: 'Se come el tallo redondo que crece fuera de la tierra. Córtalo cuando mida unos 7 cm.',
    en_consejo: 'You eat the round stem that grows above the soil. Cut it at about 7 cm.',
  },
  rucula: {
    nombreEn: 'rocket',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 20,
    maceta: 15,
    es_consejo: 'Siembra un poco cada 3 semanas. Con calor pica más y se sube a flor.',
    en_consejo: 'Sow a little every 3 weeks. In the heat it gets spicier and bolts.',
  },
  'pak choi': {
    nombreEn: 'pak choi',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 25,
    maceta: 20,
    es_consejo: 'Es una col china pequeña y rápida. No le dejes pasar sed o se sube a flor.',
    en_consejo: 'A small, fast Chinese cabbage. Keep it moist or it bolts.',
  },
  escarola: {
    nombreEn: 'endive',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 30,
    maceta: 25,
    es_consejo: 'Ata las hojas una o dos semanas antes de cortarla para que quede blanca y menos amarga.',
    en_consejo: 'Tie the leaves one or two weeks before cutting so the heart turns pale and less bitter.',
  },
  achicoria: {
    nombreEn: 'chicory',
    dificultad: 'media',
    sol: 'semisombra',
    distancia: 25,
    maceta: 25,
    es_consejo: 'Aguanta bien el frío, y con él pierde algo de amargor.',
    en_consejo: 'It copes well with cold, which makes it a little less bitter.',
  },
  canonigo: {
    nombreEn: "lamb's lettuce",
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 10,
    maceta: 15,
    es_consejo: 'Va muy bien en maceta en otoño e invierno. Corta la mata entera a ras de suelo.',
    en_consejo: 'Great in pots in autumn and winter. Cut the whole rosette at soil level.',
  },
  alcachofa: {
    nombreEn: 'artichoke',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 100,
    maceta: 50,
    es_consejo:
      'Se planta de esqueje o de zueca en verano y dura varios años. Corta las cabezas antes de que se abran.',
    en_consejo: 'Plant offsets in summer; it lasts several years. Cut the heads before they open.',
  },
  cardo: {
    nombreEn: 'cardoon',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 80,
    maceta: 50,
    es_consejo: 'Tapa los tallos con cartón o papel un mes antes de cortarlos para que queden blancos.',
    en_consejo: 'Wrap the stems in cardboard or paper a month before cutting to blanch them.',
  },
  apio: {
    nombreEn: 'celery',
    dificultad: 'dificil',
    sol: 'semisombra',
    distancia: 30,
    maceta: 30,
    es_consejo: 'Siempre con la tierra húmeda. Puedes cortar solo los tallos de fuera.',
    en_consejo: 'Keep the soil moist at all times. You can cut just the outer stalks.',
  },
  perejil: {
    nombreEn: 'parsley',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 15,
    maceta: 20,
    es_consejo: 'Tarda casi un mes en nacer: ten paciencia. Corta los tallos de fuera desde abajo.',
    en_consejo: 'It takes almost a month to come up, so be patient. Cut the outer stems at the base.',
  },
  cilantro: {
    nombreEn: 'coriander',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 20,
    maceta: 20,
    es_consejo: 'No le gusta que lo trasplanten. Siembra poco y a menudo, que florece pronto.',
    en_consejo: 'It dislikes being transplanted. Sow little and often because it flowers early.',
  },
  hinojo: {
    nombreEn: 'fennel',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 30,
    maceta: 30,
    es_consejo: 'Cuando el bulbo empiece a engordar, arrima tierra para que quede blanco y tierno.',
    en_consejo: 'When the bulb starts to swell, hill soil around it to keep it white and tender.',
  },
  chirivia: {
    nombreEn: 'parsnip',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 10,
    maceta: 40,
    es_consejo: 'Usa semilla del año, que la vieja no nace. Aguanta en la tierra hasta que la necesites.',
    en_consejo: 'Use fresh seed, old seed will not come up. It keeps in the ground until you need it.',
  },
  albahaca: {
    nombreEn: 'basil',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 20,
    maceta: 20,
    es_consejo: 'Corta las puntas a menudo y quita las flores para que eche más hojas. El frío la mata.',
    en_consejo: 'Pinch the tips often and remove the flowers to get more leaves. Cold kills it.',
  },
  borraja: {
    nombreEn: 'borage',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 35,
    maceta: 30,
    es_consejo: 'Siémbrala donde se vaya a quedar. Recógela joven, con los tallos tiernos.',
    en_consejo: 'Sow it where it will stay. Pick it young, while the stems are tender.',
  },
  maiz: {
    nombreEn: 'sweetcorn',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 30,
    maceta: 40,
    es_consejo: 'Siembra varias filas juntas, no una sola, para que se polinice bien.',
    en_consejo: 'Sow several short rows together, not a single one, so it pollinates well.',
  },
  boniato: {
    nombreEn: 'sweet potato',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 35,
    maceta: 40,
    es_consejo: 'Se planta el brote que sale del boniato, no la semilla. Necesita calor y sitio para correr.',
    en_consejo: 'Plant the shoots that grow from the tuber, not seed. It needs heat and room to spread.',
  },
  garbanzo: {
    nombreEn: 'chickpea',
    dificultad: 'facil',
    sol: 'pleno',
    distancia: 20,
    maceta: 30,
    es_consejo: 'Casi no hay que regarlo. Se arranca cuando la planta está seca.',
    en_consejo: 'It hardly needs watering. Pull the plant when it is dry.',
  },
  esparrago: {
    nombreEn: 'asparagus',
    dificultad: 'dificil',
    sol: 'pleno',
    distancia: 40,
    maceta: 50,
    es_consejo: 'Se plantan las raíces, llamadas garras. Hasta el segundo año no se corta, pero luego dura muchos.',
    en_consejo: 'Plant the roots, called crowns. Do not cut any until the second year; then it lasts for many.',
  },
  cebollino: {
    nombreEn: 'chives',
    dificultad: 'facil',
    sol: 'semisombra',
    distancia: 15,
    maceta: 15,
    es_consejo: 'Córtalo a dos dedos del suelo y vuelve a salir. Dura varios años.',
    en_consejo: 'Cut it two fingers above the soil and it grows back. It lasts several years.',
  },
  guindilla: {
    nombreEn: 'chilli',
    dificultad: 'media',
    sol: 'pleno',
    distancia: 40,
    maceta: 30,
    es_consejo: 'Se cuida como el pimiento. Déjala secar en la planta si la quieres picante.',
    en_consejo: 'Grow it like a pepper. Let it dry on the plant if you want it hot.',
  },
};

const ORDEN = { facil: 0, media: 1, dificil: 2 };

export function nombreEnFrase(clave, lengua = idioma()) {
  return lengua === 'en' && FICHAS[clave] ? FICHAS[clave].nombreEn : nombreCultivo(clave);
}

export function nombreFicha(clave, lengua = idioma()) {
  return mayuscula(nombreEnFrase(clave, lengua));
}

export function fichasGuia(filtro, mes, lengua = 'es', zona) {
  return Object.keys(FICHAS)
    .filter((k) => cultivos[k])
    .filter((k) => filtro !== 'faciles' || FICHAS[k].dificultad === 'facil')
    .filter((k) => filtro !== 'mes' || mesesEnZona(cultivos[k], zona).includes(mes))
    .map((k) => ({
      clave: k,
      nombre: lengua === 'en' ? FICHAS[k].nombreEn : nombreCultivo(k),
      consejo: lengua === 'en' ? FICHAS[k].en_consejo : FICHAS[k].es_consejo,
      ...cultivos[k],
      ...FICHAS[k],
      meses: mesesEnZona(cultivos[k], zona),
    }))
    .sort((a, b) => ORDEN[a.dificultad] - ORDEN[b.dificultad] || a.nombre.localeCompare(b.nombre));
}

export function basicos(lengua = 'es') {
  return BASICOS.map((b) => ({ icono: b.icono, ...(lengua === 'en' ? b.en : b.es) }));
}
