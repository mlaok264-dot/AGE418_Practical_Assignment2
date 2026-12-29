// AGE 418 Practical Assignment 2
// Farm-level Sentinel-2 vegetation index workflow, 2021-2025.
// Import six_farms.kml into a GEE asset/table and replace FARM_ASSET below.
// IMPORTANT: Run and inspect outputs before reporting any seasonal values.

var farms = ee.FeatureCollection('users/REPLACE_WITH_USERNAME/six_farms');
var start = '2021-01-01';
var end = '2026-01-01';

function maskS2(image) {
  var scl = image.select('SCL');
  // Exclude no-data, defective, cloud shadow, clouds, cirrus and snow.
  var mask = scl.neq(0).and(scl.neq(1)).and(scl.neq(3))
    .and(scl.neq(8)).and(scl.neq(9)).and(scl.neq(10)).and(scl.neq(11));
  return image.updateMask(mask)
    .select(['B2','B3','B4','B5','B6','B7','B8','B8A','B11','B12'])
    .multiply(0.0001)
    .copyProperties(image, ['system:time_start']);
}
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterDate(start, end).filterBounds(farms)
  .filter(ee.Filter.lte('CLOUDY_PIXEL_PERCENTAGE', 80))
  .map(maskS2);

function addIndices(image) {
  var b = image.select('B2'), g = image.select('B3'), r = image.select('B4');
  var re1 = image.select('B5'), n = image.select('B8'), sw1 = image.select('B11');
  var sw2 = image.select('B12');
  var ndvi = n.subtract(r).divide(n.add(r)).rename('NDVI');
  var evi = n.subtract(r).multiply(2.5)
    .divide(n.add(r.multiply(6)).subtract(b.multiply(7.5)).add(1)).rename('EVI');
  var evi2 = n.subtract(r).multiply(2.5)
    .divide(n.add(r.multiply(2.4)).add(1)).rename('EVI2');
  var savi = n.subtract(r).multiply(1.5)
    .divide(n.add(r).add(0.5)).rename('SAVI');
  var ndre = n.subtract(re1).divide(n.add(re1)).rename('NDRE');
  var ndmi = n.subtract(sw1).divide(n.add(sw1)).rename('NDMI');
  var gndvi = n.subtract(g).divide(n.add(g)).rename('GNDVI');
  var nbr = n.subtract(sw2).divide(n.add(sw2)).rename('NBR');
  return image.addBands([ndvi,evi,evi2,savi,ndre,ndmi,gndvi,nbr]);
}
var indexed = s2.map(addIndices);
var indices = ['NDVI','EVI','EVI2','SAVI','NDRE','NDMI','GNDVI','NBR'];

// Create monthly median composites and count valid source observations.
var months = ee.List.sequence(0, 59);
var monthly = ee.ImageCollection.fromImages(months.map(function(i) {
  var d = ee.Date(start).advance(i, 'month');
  var col = indexed.filterDate(d, d.advance(1,'month'));
  var med = col.select(indices).median();
  var count = col.select('B8').count().rename('valid_obs');
  return med.addBands(count).set('system:time_start', d.millis())
    .set('year', d.get('year')).set('month', d.get('month'));
}));

// Farm-level monthly mean, peak index and valid pixel/observation indicator.
var rows = monthly.map(function(img) {
  var reduced = img.select(indices.concat(['valid_obs'])).reduceRegions({
    collection: farms,
    reducer: ee.Reducer.mean(),
    scale: 20,
    tileScale: 4
  });
  return reduced.map(function(ft) {
    return ft.set('date', ee.Date(img.get('system:time_start')).format('YYYY-MM-dd'));
  });
}).flatten();

print('Monthly farm-level results', rows.limit(20));
Export.table.toDrive({
  collection: rows,
  description: 'AGE418_farm_monthly_indices_2021_2025',
  fileFormat: 'CSV'
});

// Seasonal windows MUST be checked against local rainfall/agricultural calendars.
// The dates below are placeholders only; edit after documenting local definitions.
// Example structure: Masika start year through the locally justified end date;
// Vuli may cross calendar year boundaries and should be assigned to its start year.
