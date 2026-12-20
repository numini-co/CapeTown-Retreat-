# Reproducing the observations

Use Python 3.12 with pandas, numpy and matplotlib. Run the scripts in a private working directory. The input files include personal information. Do not put them on the public web server. Only aggregate results are in the research workbook.

Get the files from sources 1 to 3 listed in sources.txt. For the 2026 release use listings.csv.gz as new.csv.gz and reviews.csv.gz with its original name. For the earlier snapshot use listings.csv as ct.csv. Use Official_Suburb.geojson as areas.json. The analysis checks file hashes.

- market.py reproduces the two supply screens, areas, public labels and language tables with the precise regular expressions. The rules and service wording columns count only literal matches, not actual availability or permissions.
- seasons.py counts all review rows by month of publication for homes in the September 2026 screen. There were 17,211 rows from September 2025 through August 2026 inclusive. One row lacked review text. Text analysis uses 17,210. Repeat reviews and topics per listing are possible.
- small.py runs the adjacent capacity analysis for units advertising four or five places with at least two bedrooms.
- The portfolio scenario in the PDF rounds property counts to the nearest whole number before multiplying by annual services and price. Distinct listing IDs can represent the same physical property. Apparent capacity is never an estimate of event entitlement.
- The market data is attributed to Inside Airbnb, CC BY 4.0. See https://insideairbnb.com/get-the-data/ and https://creativecommons.org/licenses/by/4.0/ for the source and licence. The city polygons are credited separately in the PDF.

The JSON batch in this folder is an unsubmitted DataForSEO Google Ads payload for /v3/keywords_data/google_ads/search_volume/live. It contains no credentials. Review cost and credit authorisation before submitting. Record missing results as unknown. For organic rankings use a separate location- and device-specific SERP lookup. The desktop-only helper from the prior project does not measure mobile positions. The competition examples come from the 2026 archive and do not represent a Google result set.
