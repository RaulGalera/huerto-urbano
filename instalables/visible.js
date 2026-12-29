const hechas = new WeakSet();

function soloVisible(page) {
  if (hechas.has(page)) return page;
  hechas.add(page);
  ['getByText', 'getByLabel'].forEach((buscar) => {
    const original = page[buscar].bind(page);
    page[buscar] = (...datos) => original(...datos).filter({ visible: true });
  });
  return page;
}

module.exports = { soloVisible };
