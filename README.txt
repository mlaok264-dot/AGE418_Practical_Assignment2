# AGE418 Practical Assignment 2 – Farm-level assessment

Study wards: Chita, Ifakara and Mlimba, Kilombero area, Morogoro Region, Tanzania.

## Name: Kelvin I Joseph
## Reg.NO: AGE/D/2023/0042
## Study area: Morogoro region ( Chita ward, Ifakara ward, Mlimba ward)
## Data source
- 'satellite data
- 'farm boundary data.
- 'software and platforms
## Files
- `AGE418_Practical_Assignment_2_Report_Draft.docx`: report draft based on the supplied farm boundaries and Google Earth measurements.
- `six_farms.kml` / `six_farms.kmz`: six manually delineated farm polygons.
- `farm_inventory.csv`: farm IDs, ward, perimeter and area inventory.
- `farm_coordinate_overview.png`: coordinate overview map.
- `GEE_Sentinel2_farm_indices.js`: Google Earth Engine workflow template for Sentinel-2 indices.

## Important
The 2021–2025 Masika/Vuli time series and vegetation-index results have not yet been processed. Do not submit the draft as a completed seasonal analysis until the GEE workflow is run, local season windows are justified, and the missing tables/charts/maps are added.

## Reproduction
1. Upload `six_farms.kml` to Google Earth Engine as a table asset.
2. Edit the asset path in the JavaScript file.
3. Run the script and export the monthly farm-level index table.
4. Verify local Masika and Vuli dates from credible rainfall/agricultural-calendar sources.
5. Add seasonal summaries, charts, maps, valid observation counts and missing-data flags to the report.
