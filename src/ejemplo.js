function dia(base, desplazamiento) {
  const d = new Date(base + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + desplazamiento);
  return d.toISOString().slice(0, 10);
}

function plano(filas, columnas, celdas) {
  return { filas, columnas, celdas };
}

export function crearDatosEjemplo(hoy) {
  let n = 0;
  const id = () => 'ej' + Date.now().toString(36) + (n++).toString(36);

  const actual = { id: id(), nombre: 'Temporada actual', inicio: dia(hoy, -90), fin: dia(hoy, 60) };
  const anterior = { id: id(), nombre: 'Temporada anterior', inicio: dia(hoy, -270), fin: dia(hoy, -91) };

  const parcelas = [
    { id: id(), nombre: 'Bancal 1', metros: 6, ubicacion: 'Patio trasero', gastos: 6, notas: 'Tierra con compost' },
    { id: id(), nombre: 'Bancal 2', metros: 8, ubicacion: 'Patio trasero', gastos: 2, notas: '' },
    { id: id(), nombre: 'Mesa de cultivo', metros: 2, ubicacion: 'Terraza', gastos: 3, notas: '' },
    { id: id(), nombre: 'Macetas', metros: 1, ubicacion: 'Balcón', gastos: 2, notas: '' },
  ];
  const [b1, b2, mesa, macetas] = parcelas;
  b1.plano = plano(3, 4, [
    'tomate',
    'tomate',
    'tomate',
    'tomate',
    '',
    '',
    '',
    '',
    'pimiento',
    'pimiento',
    'pimiento',
    '',
  ]);
  b2.plano = plano(2, 4, ['calabacin', '', 'calabacin', '', '', 'calabacin', '', 'calabacin']);
  mesa.plano = plano(2, 4, ['lechuga', 'lechuga', 'lechuga', 'lechuga', 'zanahoria', 'zanahoria', 'zanahoria', '']);
  macetas.plano = plano(1, 4, ['fresa', 'fresa', 'rabano', 'rabano']);

  const siembras = [
    {
      id: id(),
      cultivo: 'Tomate',
      variedad: 'Cherry',
      parcelaId: b1.id,
      temporadaId: actual.id,
      fecha: dia(hoy, -80),
      cantidad: 10,
      notas: '',
    },
    {
      id: id(),
      cultivo: 'Pimiento',
      parcelaId: b1.id,
      temporadaId: actual.id,
      fecha: dia(hoy, -75),
      cantidad: 6,
      notas: '',
    },
    {
      id: id(),
      cultivo: 'Calabacín',
      parcelaId: b2.id,
      temporadaId: actual.id,
      fecha: dia(hoy, -70),
      cantidad: 4,
      notas: '',
    },
    {
      id: id(),
      cultivo: 'Lechuga',
      parcelaId: mesa.id,
      temporadaId: actual.id,
      fecha: dia(hoy, -60),
      cantidad: 12,
      notas: '',
    },
    {
      id: id(),
      cultivo: 'Fresa',
      parcelaId: macetas.id,
      temporadaId: actual.id,
      fecha: dia(hoy, -85),
      cantidad: 8,
      notas: '',
    },
    {
      id: id(),
      cultivo: 'Cebolla',
      parcelaId: b2.id,
      temporadaId: anterior.id,
      fecha: dia(hoy, -250),
      cantidad: 30,
      notas: '',
    },
    {
      id: id(),
      cultivo: 'Habas',
      parcelaId: b1.id,
      temporadaId: anterior.id,
      fecha: dia(hoy, -240),
      cantidad: 20,
      notas: '',
    },
  ];
  const [tomate, pimiento, calabacin, lechuga, fresa, cebolla, habas] = siembras;
  siembras.push(
    {
      id: id(),
      cultivo: 'Zanahoria',
      parcelaId: mesa.id,
      temporadaId: actual.id,
      fecha: dia(hoy, -80),
      cantidad: 20,
      notas: '',
    },
    {
      id: id(),
      cultivo: 'Rábano',
      parcelaId: macetas.id,
      temporadaId: actual.id,
      fecha: dia(hoy, -22),
      cantidad: 15,
      notas: '',
    },
    {
      id: id(),
      cultivo: 'Rábano',
      parcelaId: macetas.id,
      temporadaId: anterior.id,
      fecha: dia(hoy, -200),
      cantidad: 15,
      notas: '',
    },
    {
      id: id(),
      cultivo: 'Rábano',
      parcelaId: macetas.id,
      temporadaId: anterior.id,
      fecha: dia(hoy, -160),
      cantidad: 15,
      notas: '',
    },
  );
  const [rabanos1, rabanos2] = siembras.slice(-2);
  const raf = {
    id: id(),
    cultivo: 'Tomate',
    variedad: 'Raf',
    parcelaId: b2.id,
    temporadaId: anterior.id,
    fecha: dia(hoy, -215),
    cantidad: 6,
    notas: '',
  };
  siembras.push(raf);

  const cosechas = [
    [tomate, -30, 3.5],
    [tomate, -18, 6],
    [tomate, -6, 4.2],
    [pimiento, -20, 1.8],
    [pimiento, -8, 1.4],
    [calabacin, -25, 3],
    [calabacin, -12, 2.5],
    [lechuga, -15, 1.2],
    [lechuga, -3, 1.6],
    [fresa, -10, 0.9],
    [cebolla, -120, 6.5],
    [habas, -130, 4],
    [rabanos1, -164, 0.6],
    [rabanos2, -122, 0.5],
    [raf, -130, 3.2],
    [raf, -112, 2.6],
  ].map(([s, d, kilos]) => ({ id: id(), siembraId: s.id, fecha: dia(hoy, d), kilos, notas: '' }));

  Object.assign(cosechas[1], { destino: 'venta', precioVenta: 2.5 });
  Object.assign(parcelas[0], { goteros: 12, litrosGotero: 2 });

  const riegos = [];
  const plan = [
    [b1, 2, 10, 'Goteo', 0],
    [b2, 3, 12, 'Manguera', 4],
    [mesa, 2, 5, 'Regadera', 1],
    [macetas, 1, 3, 'Regadera', 0],
  ];
  plan.forEach(([p, cada, litros, metodo, ultimo]) => {
    for (let d = -84; d < -ultimo; d += cada) {
      riegos.push({ id: id(), parcelaId: p.id, fecha: dia(hoy, d), litros, metodo });
    }
    riegos.push({ id: id(), parcelaId: p.id, fecha: dia(hoy, -ultimo), litros, metodo });
  });

  const planAnterior = [
    [b1, 4, 10, 'Goteo'],
    [b2, 6, 12, 'Manguera'],
    [macetas, 3, 3, 'Regadera'],
  ];
  planAnterior.forEach(([p, cada, litros, metodo]) => {
    for (let d = -240; d < -110; d += cada) {
      riegos.push({ id: id(), parcelaId: p.id, fecha: dia(hoy, d), litros, metodo });
    }
  });

  const plagas = [
    {
      id: id(),
      parcelaId: tomate.parcelaId,
      siembraId: tomate.id,
      fecha: dia(hoy, -26),
      clase: 'plaga',
      problema: 'Pulgón',
      tratamiento: 'Jabón potásico',
      resultado: 'bien',
      notas: '',
    },
    {
      id: id(),
      parcelaId: calabacin.parcelaId,
      siembraId: calabacin.id,
      fecha: dia(hoy, -9),
      clase: 'enfermedad',
      problema: 'Oídio',
      tratamiento: 'Azufre',
      resultado: 'pendiente',
      notas: '',
    },
  ];

  return { temporadas: [actual, anterior], parcelas, siembras, riegos, cosechas, plagas };
}
