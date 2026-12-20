const catalog = require('../docs/js/catalog.js');

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { gender, category, minPrice = 0, maxPrice = 1e9, sort = 'price_asc' } = req.query || {};
  let items = catalog.ALL_WATCHES.filter(w => {
    if (gender && w.gender !== gender) return false;
    if (category && category !== 'All' && w.category !== category) return false;
    if (w.price < Number(minPrice) || w.price > Number(maxPrice)) return false;
    return true;
  });
  if (sort === 'price_desc') items.sort((a, b) => b.price - a.price);
  else if (sort === 'demand_desc') items.sort((a, b) => b.demandScore - a.demandScore);
  else items.sort((a, b) => a.price - b.price);

  res.status(200).json({
    total: items.length,
    currency: 'USD',
    mensCount: catalog.MENS_WATCHES.length,
    womensCount: catalog.WOMENS_WATCHES.length,
    watches: items
  });
};
