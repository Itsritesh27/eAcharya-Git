# Thematic Map Studio: starter datasets

The Thematic Map Studio has two small built-in examples plus ten country-level World Development Indicators. World Bank datasets are fetched only after a learner selects one; the server-side route caches each indicator response for one day.

## World Bank country indicators

| Theme | Dataset | Indicator code | Unit |
|---|---|---|---|
| Population & Society | Population density | `EN.POP.DNST` | people per km² |
| Population & Society | Life expectancy at birth | `SP.DYN.LE00.IN` | years |
| Population & Society | Adult literacy rate (age 15+) | `SE.ADT.LITR.ZS` | percent |
| Economy & Development | GDP per capita (current US$) | `NY.GDP.PCAP.CD` | current US$ per person |
| Economy & Development | Urban population share | `SP.URB.TOTL.IN.ZS` | percent of population |
| Infrastructure & Connectivity | Internet users | `IT.NET.USER.ZS` | percent of population |
| Climate & Environment | CO₂ emissions per capita | `EN.ATM.CO2E.PC` | metric tonnes per person |
| Climate & Environment | Forest area | `AG.LND.FRST.ZS` | percent of land area |
| Energy & Resources | Renewable energy consumption | `EG.FEC.RNEW.ZS` | percent of final energy consumption |
| Energy & Resources | Access to electricity | `EG.ELC.ACCS.ZS` | percent of population |

The service requests the most recent non-empty value (`mrnev=1`) from World Development Indicators (`source=2`). It also looks up the World Bank country metadata and excludes entries whose region is `Aggregates`, so regional and income-group totals are not treated as individual countries. The year is stored separately for each country and shown in the regional-values table. Therefore, the data year can differ by country and indicator. Countries without a reported value are omitted. The linked World Bank indicator page provides the indicator metadata and contributing source organisation.

World Bank API documentation:

- https://datahelpdesk.worldbank.org/knowledgebase/articles/889392
- https://datahelpdesk.worldbank.org/knowledgebase/articles/898581

## Other built-in examples

- **Population estimate by country:** approximate `POP_EST` values carried in the Natural Earth 1:110m country boundary file. This is a boundary-file estimate, not a current census or official World Bank population indicator.
- **Practice scores (SYNTHETIC):** invented values for practising classification and legends. These are not observations and must not be cited as real-world statistics.

## India state/UT datasets

The Geography Lab's separate India dataset catalogue contains state/UT-focused material such as literacy, sex ratio, urbanisation, rainfall, crop yields, irrigation, electricity capacity and road length. Those records are not automatically added to this country-level map: the current Thematic Map Studio map layer is a world country-boundary layer. A proper India state choropleth requires a dedicated state/UT GeoJSON boundary layer and state-name/code matching. Keeping the datasets separate avoids silently mapping 36 state/UT records onto one India country polygon.
