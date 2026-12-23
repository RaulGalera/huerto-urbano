const { withGradleProperties } = require('expo/config-plugins');

const CLAVE = 'AsyncStorage_db_size_in_MB';

function ponerEspacio(propiedades, megas) {
  const otras = propiedades.filter((p) => p.key !== CLAVE);
  return [...otras, { type: 'property', key: CLAVE, value: String(megas) }];
}

module.exports = (config, { megas = 60 } = {}) =>
  withGradleProperties(config, (c) => {
    c.modResults = ponerEspacio(c.modResults, megas);
    return c;
  });
module.exports.ponerEspacio = ponerEspacio;
