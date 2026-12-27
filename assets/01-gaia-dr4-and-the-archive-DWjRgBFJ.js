const e=`---
title: Gaia DR4 and the Gaia Archive
summary: What DR4 contains, cone searches and ADQL queries with astroquery, and querying your own list of stars.
---

The Gaia space mission has produced the largest and most precise map of the sky ever made, and its data are among the most used in astronomy today. This chapter teaches you how to start working in Python with its fourth data release, Gaia DR4. It is organised in three sections:

1. **Gaia DR4 and the Gaia Archive** (this section): what DR4 contains, and how to ask the archive questions from Python.
2. **The DR4 catalogue**: the main table of the catalogue, a first real study with it, and a tour of the other tables.
3. **Epoch data and spectra**: the individual measurements and spectra behind the catalogue.

DR4 is so rich that a single chapter can only give a first taste. Everything here is treated in much more detail, with many more examples, in our companion book on Gaia DR4. The book is available at:

https://doi.org/10.5281/zenodo.25343380

## What is Gaia DR4?

Gaia is a space telescope of the European Space Agency (ESA). From 2014 to 2025 it scanned the whole sky again and again, and measured for each star:

- its **position** on the sky;
- its **parallax**, the small yearly back-and-forth motion of the star caused by our own motion around the Sun. The closer the star, the larger the parallax, so the parallax gives the distance: a star with a parallax of 10 milliarcseconds (mas) is at 100 parsecs (pc), one with 5 mas at 200 pc. In short, distance in pc = 1000 / parallax in mas;
- its **proper motion**, the slow drift of the star across the sky, in mas per year;
- its **brightness**, in three bands: G (a broad visible band), BP (blue) and RP (red). The difference BP − RP measures the colour of the star;
- for many stars, a **spectrum**, from which the temperature and, for the brighter stars, the *radial velocity* (the speed towards or away from us) are derived.

The mission publishes its results in successive *data releases*. **DR4**, the fourth, is built from five and a half years of observations, from July 2014 to January 2020, during which every star was observed many times. It contains about two billion stars.

All the positions of DR4 refer to the same moment, called the *reference epoch*: **J2017.5**, the middle of the year 2017. Stars move, so keep this in mind whenever you compare Gaia positions with positions measured at another time.

## Two kinds of data

Gaia DR4 data come in two forms.

- **Tables.** Most of the results are in database tables, with one row per star and one column per quantity. The main one is called \`gaia_source\`. You ask questions to these tables with a query language called ADQL, as we will see in a moment.
- **Files.** Some results do not fit in a table row: the list of all the measurements of a star (its *light curve*, for example), its spectrum, or the small images taken by Gaia. These are files, which you download star by star. They are the subject of the third section.

## The Gaia Archive and astroquery

All Gaia data are served by the **Gaia Archive** of ESA, at:

https://gea.esac.esa.int/archive/

You can query it in your web browser, but for real work you will want to query it from Python, so that your work is a script you can run again. The simplest way is the \`Gaia\` object of the **astroquery** package.

### A first query: what is around this position?

The most common question you can ask a catalogue is: which stars are around this position on the sky? This is called a *cone search*. Here are the Gaia stars within 1 arcminute of a position in Ursa Major:

\`\`\`python
import astropy.units as u
from astropy.coordinates import SkyCoord
from astroquery.gaia import Gaia

Gaia.MAIN_GAIA_TABLE = 'gaiadr4.gaia_source'

c = SkyCoord(ra=202.96, dec=55.19, unit='deg')
job = Gaia.cone_search_async(
    coordinate=c, radius=1*u.arcmin,
    columns=['source_id', 'ra', 'dec', 'phot_g_mean_mag'])
table = job.get_results()
table.round(6)
print(table)
\`\`\`

Output:

\`\`\`
INFO: Query finished. [astroquery.utils.tap.core]
     source_id          ra        dec    phot_g_mean_mag   dist
                       deg        deg          mag
------------------- ---------- --------- --------------- --------
1565142436929886848 202.959757 55.194396        12.26754 0.004398
1565142471291501056 202.966249 55.204862       18.030037 0.015284
1565142054676249472 202.945908 55.175954       21.117323 0.016186
\`\`\`

Let's go through the code step by step:

1. The line that sets \`Gaia.MAIN_GAIA_TABLE\` tells astroquery which table to search. **Do not forget this line**: the default table of astroquery 0.4.12 belongs to an older Gaia release, and without this line you would silently get the wrong data. The name \`gaiadr4.gaia_source\` means "the table \`gaia_source\` of Gaia DR4".
2. \`SkyCoord(...)\` is the astropy way of writing a position on the sky: right ascension 202.96° and declination 55.19°.
3. \`cone_search_async()\` sends the question to the archive: the centre, the radius (1 arcminute), and the columns we want. \`source_id\` is the identifier of each star, \`ra\` and \`dec\` its position, and \`phot_g_mean_mag\` its mean magnitude in the G band.
4. The archive answers with a *job*; \`get_results()\` gives its result as an astropy table.
5. \`table.round(6)\` rounds the numbers to six decimals, only to make the table fit on the page. Never round a table that you want to save.

The result has three stars. The archive added a column \`dist\`, the distance of each star from the centre, in degrees, and sorted the stars by it. Remember that magnitudes go backwards: the first star, with G = 12.3, is much brighter than the two others (G = 18.0 and 21.1).

### Asking a precise question with ADQL

A cone search is convenient, but it can only answer one kind of question. For anything else, we write a query in **ADQL** (Astronomical Data Query Language). If you know SQL, the language of databases, you know most of ADQL already. A query has three main parts:

\`\`\`sql
SELECT the columns you want
FROM the table
WHERE the conditions that the rows must satisfy
\`\`\`

Let's start with the simplest question: what does Gaia say about the variability of one star, whose identifier we know?

\`\`\`python
query = """
SELECT phot_variable_flag, phot_variable_score, phot_variable_best_class
FROM gaiadr4.gaia_source
WHERE source_id = 5821630777344691584
"""
print(Gaia.launch_job_async(query).get_results())
\`\`\`

Output:

\`\`\`
phot_variable_flag phot_variable_score phot_variable_best_class
------------------ ------------------- ------------------------
          VARIABLE          0.99999404                      ECL
\`\`\`

The query is a Python string, sent to the archive by \`launch_job_async()\`. It asks for three columns (\`SELECT\`) of the table \`gaiadr4.gaia_source\` (\`FROM\`), for the row whose \`source_id\` is the one given (\`WHERE\`). The answer: this star is variable, with a score of almost 1 (very sure), and its most probable type is \`ECL\`, an *eclipsing binary*, two stars orbiting each other and passing in front of each other. We will look at its light curve in the third section.

Now a question that a cone search cannot answer: **which stars within 10 degrees of our position are closer than 20 parsecs, and have a measured radial velocity?** A distance of 20 pc corresponds to a parallax of 1000 / 20 = 50 mas, so we want \`parallax > 50\`.

\`\`\`python
ra, dec = 202.96, 55.19

query = f"""
SELECT
    source_id, ra, dec, parallax, radial_velocity,
    DISTANCE(POINT(ra, dec), POINT({ra}, {dec})) AS dist
FROM gaiadr4.gaia_source
WHERE
    radial_velocity IS NOT NULL
    AND parallax > 50
    AND CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', {ra}, {dec}, 10)) = 1
ORDER BY dist
"""

job = Gaia.launch_job_async(query)
table = job.get_results()
table.round(4)
print(table)
\`\`\`

Output:

\`\`\`
INFO: Query finished. [astroquery.utils.tap.core]
     source_id         ra      dec   parallax radial_velocity  dist
                      deg      deg     mas         km / s
------------------- -------- ------- -------- --------------- ------
1554835340053676800  197.231 49.0807  56.1077         10.9631 7.0436
1661568850770761600 209.3833 61.4939  99.3191        -26.6465  7.141
1568219729458240128 191.0576 51.7584  67.9597          9.2766  7.858
1554433777791815808  197.548 47.7522  82.0351        -13.0298 8.1602
1604901876901703168 215.7636 51.7761  57.8405          27.765 8.3328
1604859511344724864 216.2973 51.8488  68.7159        -10.7995 8.5875
1604859408265509632 216.2964 51.8295  68.7503        -10.3105 8.5961
1503625448550796032 204.8501 46.1884  74.7689        -65.7112   9.08
1618010323247026560 217.6497 59.7243 100.2834        -11.9642 9.0822
1618330448634358400 216.7867  60.941  60.9504        -38.5702 9.2728
1605198298364601088 218.3687   52.91  75.5531         11.1623 9.3078
\`\`\`

This query uses a few new things:

- **An f-string.** The query starts with \`f"""\`, so Python replaces \`{ra}\` and \`{dec}\` with the values of our variables before sending the query. This way, to search another region, you only change the first line.
- **Conditions combined with \`AND\`.** A row is kept only if all three conditions are true. \`radial_velocity IS NOT NULL\` means "the radial velocity is not missing".
- **Geometry on the sky.** ADQL has functions for positions on the sky. \`POINT('ICRS', ra, dec)\` is the position of each star, and \`CIRCLE('ICRS', ra, dec, 10)\` a circle of 10 degrees around our position (ICRS is the standard system of sky coordinates). \`CONTAINS(point, circle) = 1\` is true when the star is inside the circle.
- **A computed column.** \`DISTANCE(...)\` computes, for each star, its distance in degrees from our position, and \`AS dist\` gives this new column a name.
- **Sorting.** \`ORDER BY dist\` sorts the result, nearest first.

Out of the many millions of stars in this region, only these eleven satisfy all our conditions, and only they were sent to us. This is the strength of a database: the selection is made on the server, where the data are.

## Good habits with the archive

**Use asynchronous queries.** astroquery has two functions to run a query: \`launch_job()\` and \`launch_job_async()\`. The first one is for very short queries only, and it is often refused when the archive is busy. Always use \`launch_job_async()\`, as we did: it puts your query in a queue, and waits for the result.

**Save your results.** Every query costs time, to you and to the archive. As soon as you have a result, save it to a file, and do your analysis on the file. The ECSV format keeps the units and descriptions of the columns:

\`\`\`python
table.write('my_result.ecsv', format='ascii.ecsv', overwrite=True)
\`\`\`

Later, read it back with:

\`\`\`python
from astropy.table import Table

table = Table.read('my_result.ecsv', format='ascii.ecsv')
\`\`\`

**Know the limits.** Two limits of the archive will surprise you if you don't know them:

- **At most 50,000 rows.** Without an account, a query returns at most 50,000 rows. If there are more, the result is cut *without any warning*. So if you get exactly 50,000 rows, your result is incomplete: make your conditions stricter, or split your query into several smaller ones.
- **Some queries are too slow.** The archive finds the stars of a region of the sky, or a star with a given \`source_id\`, very quickly. But a condition such as \`parallax > 50\` *on the whole sky* forces it to read two billion rows, and such a query usually ends with an error. Always limit your queries to a region of the sky, or to a list of stars.

## Querying your own list of stars

Often you have a list of stars of your own, and you want the Gaia data for all of them. Instead of sending one query per star, you can send your list to the archive together with the query. This is called an *upload*. Here is a list of five stars, each with a label:

\`\`\`python
from astropy.table import Table

ids = [5592257426113535104, 1041396979345990656, 5821630777344691584,
       5401795662560500352, 2206847865632483072]
labels = ['hot subdwarf', 'SB1 binary', 'eclipsing binary',
          'young star', 'bright star']
mine = Table([ids, labels], names=['id', 'label'])

query = """
SELECT m.id, m.label, g.phot_g_mean_mag, g.parallax
FROM tap_upload.mine AS m
JOIN gaiadr4.gaia_source AS g ON g.source_id = m.id
"""

job = Gaia.launch_job_async(query, upload_resource=mine,
                            upload_table_name='mine')
print(job.get_results())
\`\`\`

Output:

\`\`\`
INFO: Query finished. [astroquery.utils.tap.core]
         id              label       phot_g_mean_mag      parallax
                                           mag              mas
------------------- ---------------- --------------- ------------------
1041396979345990656       SB1 binary       13.431937 1.0593318215375553
5401795662560500352       young star       10.461471 16.561234553245303
5821630777344691584 eclipsing binary       11.836627 1.1810037125577222
2206847865632483072      bright star       7.6625066                 --
5592257426113535104     hot subdwarf       10.489818   4.81512930662223
\`\`\`

How does it work?

1. We build an ordinary astropy table, \`mine\`, with two columns: the Gaia identifiers and our labels.
2. In \`launch_job_async()\`, \`upload_resource=mine\` sends this table with the query, and \`upload_table_name='mine'\` gives it a name. In the query, our table is then called \`tap_upload.mine\`.
3. The query **joins** the two tables: \`JOIN ... ON g.source_id = m.id\` pairs each row of our table with the row of \`gaia_source\` that has the same identifier. \`AS m\` and \`AS g\` are short nicknames for the two tables, so that \`m.label\` means "the column \`label\` of our table" and \`g.parallax\` "the column \`parallax\` of \`gaia_source\`".

The result gives, for each of our stars, its label, its magnitude and its parallax. The rows come back in an arbitrary order; add \`ORDER BY\` to the query if the order matters. The parallax of the bright star is missing, shown as \`--\`: not every star has every value. We will meet these stars again in the next sections.
`;export{e as default};
