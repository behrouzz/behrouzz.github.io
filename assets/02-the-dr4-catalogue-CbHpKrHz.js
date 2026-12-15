const e=`---
title: The DR4 catalogue
summary: The main table gaia_source, the Pleiades in three steps, a tour of the other tables and cross-matching.
---

The catalogue of Gaia DR4 is a set of database tables. In this section we meet the main one, \`gaia_source\`, use it for a first real study, a star cluster, and then take a short tour of the other tables. We end with a common task: matching Gaia with another catalogue.

## The main table: gaia_source

\`gaia_source\` is the table you will use most often. It has one row per star, about two billion rows in total, and more than a hundred columns. You don't need to learn them all. The ones you will use most are:

- \`source_id\`: the identifier of the star in Gaia DR4;
- \`ra\`, \`dec\`: its position on the sky, in degrees;
- \`parallax\`: its parallax, in milliarcseconds (mas), which gives its distance;
- \`pmra\`, \`pmdec\`: its proper motion, in mas per year, towards the east and towards the north;
- \`phot_g_mean_mag\`: its mean magnitude in the G band;
- \`bp_rp\`: its colour, the difference between its BP and RP magnitudes. Blue (hot) stars have a small or negative BP − RP; red (cool) stars a large one;
- \`radial_velocity\`: its speed towards or away from us, in km/s, for the brighter stars;
- \`teff\`: its temperature, estimated from its spectrum.

Every measurement has an uncertainty, in a column with the same name followed by \`_error\` (for example \`parallax_error\`). Two columns help you decide whether to trust the measurements of a star:

- \`parallax_over_error\`: the parallax divided by its uncertainty. A value of 10 means that the parallax is known to 10%. Use it when you convert parallaxes into distances: the larger, the better.
- \`ruwe\`: tells how well the motion of the star on the sky agrees with that of a single, normal star. Values around 1 are normal; values much larger, say above 1.4, often mean a problem, for example a hidden companion that makes the star wobble.

## A first study: the Pleiades

The Pleiades is a famous star cluster in the constellation Taurus, visible to the naked eye. Its stars were born together, about 100 million years ago, and they are all at about the same distance from us, roughly 135 parsecs. Let's use Gaia to find them, and to draw their colour–magnitude diagram.

### Step 1: select the stars of the region at the right distance

At 135 pc, the parallax of the cluster is about 1000 / 135 ≈ 7.4 mas. So we ask the archive for the stars within 3 degrees of the centre of the cluster, with a parallax between 6 and 9 mas, measured precisely:

\`\`\`python
from astroquery.gaia import Gaia

query = """
SELECT
    source_id, ra, dec, parallax, pmra, pmdec,
    phot_g_mean_mag, bp_rp, ruwe
FROM gaiadr4.gaia_source
WHERE
    CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', 56.75, 24.12, 3)) = 1
    AND parallax BETWEEN 6 AND 9
    AND parallax_over_error > 10
"""

stars = Gaia.launch_job_async(query).get_results()
stars.write('pleiades_dr4.ecsv', format='ascii.ecsv', overwrite=True)
print(len(stars))
\`\`\`

Output:

\`\`\`
2094
\`\`\`

The three conditions of the \`WHERE\` clause say: inside a circle of 3 degrees around the centre of the cluster (right ascension 56.75°, declination 24.12°); a parallax between 6 and 9 mas (\`BETWEEN\` includes both limits); and a parallax known to better than 10% (\`parallax_over_error > 10\`). As recommended, we save the result to a file at once.

### Step 2: keep only the stars that move with the cluster

Not all of these 2094 stars belong to the cluster: our selection also caught *field stars*, which happen to be at a similar distance. How can we tell them apart? The stars of a cluster travel through space together, so they all have almost the same proper motion. For the Pleiades, it is about +20 mas/yr in \`pmra\` and −45.5 mas/yr in \`pmdec\`. We keep the stars whose proper motion is within 5 mas/yr of these values:

\`\`\`python
import numpy as np

dpm = np.hypot(stars['pmra'] - 20.0, stars['pmdec'] + 45.5)
members = stars[dpm < 5]
print(len(members), np.median(members['parallax']))
\`\`\`

Output:

\`\`\`
1371 7.325001476472216
\`\`\`

\`np.hypot(x, y)\` computes $\\sqrt{x^2 + y^2}$: here, the difference between the proper motion of each star and that of the cluster. \`stars[dpm < 5]\` keeps the rows of the table for which this difference is smaller than 5 mas/yr. We find 1371 members, with a median parallax of 7.33 mas: the cluster is at 1000 / 7.33 ≈ 136 pc.

### Step 3: the colour–magnitude diagram

A *colour–magnitude diagram* plots the brightness of stars against their colour. To compare stars, we need their true brightness, not how bright they look from here. Astronomers measure it with the *absolute magnitude*, the magnitude a star would have at a distance of 10 pc. With the parallax $\\varpi$ in mas, it is:

$$M_G = G + 5\\log_{10}\\varpi - 10$$

We plot, side by side, the proper motions of all the stars (with the members in blue), and the colour–magnitude diagram of the members:

\`\`\`python
import matplotlib.pyplot as plt

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 5.5))

ax1.scatter(stars['pmra'], stars['pmdec'], s=3, color='0.7',
            label='all')
ax1.scatter(members['pmra'], members['pmdec'], s=3, color='tab:blue',
            label='members')
ax1.set_xlim(-60, 80)
ax1.set_ylim(-100, 40)
ax1.set_xlabel('pmra (mas/yr)')
ax1.set_ylabel('pmdec (mas/yr)')
ax1.legend()

abs_g = members['phot_g_mean_mag'] + 5 * np.log10(members['parallax']) - 10
ax2.scatter(members['bp_rp'], abs_g, s=3, color='tab:blue')
ax2.invert_yaxis()
ax2.set_xlabel('BP - RP (mag)')
ax2.set_ylabel('absolute G (mag)')
plt.show()
\`\`\`

![Left: proper motions of the 2094 stars with a parallax between 6 and 9 mas within 3 degrees of the Pleiades; the cluster members (blue) stand out as a tight clump. Right: colour–magnitude diagram of the 1371 members.](figures/pleiades_pm_cmd.png)

On the left, the members form a tight clump: they all move together, while the field stars are scattered. On the right, the members draw a thin line, the *main sequence*: the hot, blue, bright stars at the top left, and the cool, red, faint ones at the bottom right. (We inverted the vertical axis, \`invert_yaxis()\`, because brighter stars have smaller magnitudes.) The line is so thin because Gaia's parallaxes give precise distances, and because all these stars have the same age and composition. With three short steps, we have isolated a star cluster among thousands of stars.

## A tour of the other tables

\`gaia_source\` gives the essential parameters of each star. Many other tables give more information on particular subjects. Their names tell you what they contain:

| Tables | What you find there |
|---|---|
| \`all_source_*\` | Every source detected by Gaia, also the faint ones not good enough for \`gaia_source\` |
| \`ap_*\` | Physical parameters of stars: temperature, gravity, metallicity, mass, age |
| \`vari_*\` | Variable stars: statistics of their light curves, their type, their period |
| \`nss_*\` | Binary stars ("non-single stars"): their orbits and masses |
| \`qso_candidates\`, \`galaxy_candidates\` | Quasars and galaxies far beyond our own |
| \`sso_*\` | Asteroids and other Solar System objects |

They all have a \`source_id\` column, so you can combine them with \`gaia_source\`, as we did with our uploaded table in the previous section. Let's look at two examples.

### Example: RR Lyrae stars

RR Lyrae stars are old stars that pulsate: they swell and shrink regularly, with a period of less than a day, and their brightness changes accordingly. The table \`vari_rrlyrae\` gives, for each of them, its period and the amplitude of its brightness variation. There are two main types: the RRab stars, whose period is in the column \`pf\`, and the RRc stars, whose period is in \`p1_o\`. A classic plot, the *Bailey diagram*, shows the amplitude against the period. We keep the stars brighter than G = 16, to stay below the 50,000-row limit:

\`\`\`python
query = """
SELECT
    source_id, best_classification, pf, p1_o,
    peak_to_peak_g, int_average_g
FROM gaiadr4.vari_rrlyrae
WHERE int_average_g < 16
"""
rr = Gaia.launch_job_async(query).get_results()
print(len(rr))

ab = rr[rr['best_classification'] == 'RRab']
c = rr[rr['best_classification'] == 'RRc']

fig, ax = plt.subplots(figsize=(9, 5.5))
ax.scatter(ab['pf'], ab['peak_to_peak_g'], s=1, alpha=0.3,
           label='RRab (period pf)')
ax.scatter(c['p1_o'], c['peak_to_peak_g'], s=1, alpha=0.3,
           label='RRc (period p1_o)')
ax.set_xlim(0.2, 1.0)
ax.set_ylim(0, 1.6)
ax.set_xlabel('Period (days)')
ax.set_ylabel('Peak-to-peak amplitude in G (mag)')
ax.legend(markerscale=10)
plt.show()
\`\`\`

Output:

\`\`\`
38460
\`\`\`

![Amplitude against period (Bailey diagram) of the RR Lyrae stars of Gaia DR4 brighter than G = 16.](figures/rrlyrae_bailey.png)

The query selects, from \`vari_rrlyrae\`, the type of each star (\`best_classification\`), its two possible periods, its amplitude (\`peak_to_peak_g\`, the difference between its faintest and brightest magnitudes) and its mean magnitude (\`int_average_g\`). In Python, we split the table into the two types, and plot each one with the right period. The two types are clearly separated: the RRc stars have shorter periods and smaller amplitudes. In one query and a few lines of Python, we have a plot of tens of thousands of stars across the Galaxy.

### Example: black holes hidden in binary stars

Some of the most exciting results of Gaia come from binary stars. When a star orbits an invisible companion, Gaia sees the star wobble on the sky, and from its orbit we can compute the mass of the companion. When the companion is too massive to be a normal star, and yet emits no light, it is probably a black hole. The table \`bh_two_body_orbit\` lists such candidates; let's look at those with the most massive companions:

\`\`\`python
query = """
SELECT TOP 6
    gaia_black_hole_name, source_id, period, m1, m2, phot_g_mean_mag
FROM gaiadr4.bh_two_body_orbit
WHERE gaia_black_hole_name IS NOT NULL
ORDER BY m2 DESC
"""
job = Gaia.launch_job_async(query, output_format='csv')
bh = job.get_results()
bh.round(2)
print(bh)
\`\`\`

Output:

\`\`\`
gaia_black_hole_name      source_id       period  m1    m2  phot_g_mean_mag
-------------------- ------------------- ------- ---- ----- ---------------
           Gaia-BH15 4144158418573343744 2620.75  0.8  37.4           12.87
            Gaia-BH3 4318465066420528000 4399.63 0.81 31.11           11.25
           Gaia-BH18 4631221011454900864 1901.82 1.01 17.23           14.55
            Gaia-BH7 1107730481491145216 1821.13 1.11  14.3           15.36
            Gaia-BH5  269409795101728128 1174.46 0.71 12.84           17.08
           Gaia-BH22 5318768172295153664   104.2 0.93 12.14           14.67
\`\`\`

\`TOP 6\` keeps only the first six rows, and \`ORDER BY m2 DESC\` sorts them by decreasing mass of the companion (\`DESC\` means descending), so we get the six most massive. \`WHERE gaia_black_hole_name IS NOT NULL\` keeps only the candidates that have received a name. (The argument \`output_format='csv'\` is a technical detail: this table contains special characters that astroquery cannot read in its default format.)

In the result, the period of the orbit is in days, \`m1\` is the mass of the visible star and \`m2\` the mass of its invisible companion, both in solar masses. Look at Gaia-BH3: an ordinary star of 0.8 solar masses orbits, every 12 years (4400 days), an invisible object of 31 solar masses. Nothing but a black hole can be so massive and so dark.

## Matching Gaia with another catalogue

Sooner or later you will want to combine Gaia with other data: your own observations, or another survey. You must then decide, for each object of your list, which Gaia star is the same object. The simplest method compares positions: two objects closer than a small angle, say 1 arcsecond, are considered the same. This is called a *cross-match*.

As an example, we take the objects of a small region from the Sloan Digital Sky Survey (SDSS), a large survey made with a telescope on the ground. Conveniently, the Gaia Archive keeps a copy of it, in a schema called \`external\`, so we can get it with a query (in real life, this would be your own list, read from a file):

\`\`\`python
query = """
SELECT objid, ra, dec, r
FROM external.sdssdr13_photoprimary
WHERE
    CONTAINS(POINT('ICRS', ra, dec),
             CIRCLE('ICRS', 179.689, -0.454, 0.0333)) = 1
"""
sdss = Gaia.launch_job_async(query).get_results()
sdss['objid'] = sdss['objid'].astype(str)
print(len(sdss))
\`\`\`

Output:

\`\`\`
79
\`\`\`

We have 79 SDSS objects, each with its identifier \`objid\`, its position and its magnitude \`r\` (in a red band). We convert the identifiers to text, which is safer for very large integers when we upload the table. Now we upload this table, as in the previous section, and ask the archive for the Gaia stars that are less than 1 arcsecond from an SDSS object:

\`\`\`python
query = """
SELECT
    s.objid, g.source_id,
    DISTANCE(s.ra, s.dec, g.ra, g.dec) * 3600 AS sep
FROM tap_upload.sdss AS s
JOIN gaiadr4.gaia_source AS g
    ON DISTANCE(s.ra, s.dec, g.ra, g.dec) < 1.0 / 3600
"""
match = Gaia.launch_job_async(query, upload_resource=sdss,
                              upload_table_name='sdss').get_results()
print(len(match), np.median(match['sep']))
\`\`\`

Output:

\`\`\`
16 0.17787931196133838
\`\`\`

This time, the join does not pair rows with the same identifier, but rows whose positions are close: the condition after \`ON\` is that the distance between the SDSS position and the Gaia position is less than 1 arcsecond. Since \`DISTANCE\` gives degrees, and one arcsecond is 1/3600 of a degree, we write \`1.0 / 3600\`; for the same reason, we multiply by 3600 to get the separation \`sep\` in arcseconds.

Sixteen of the 79 SDSS objects have a Gaia counterpart. This is normal: most SDSS objects of this field are galaxies, or stars too faint for Gaia. The typical separation between the two positions is 0.18 arcseconds.

One last thing to keep in mind: **stars move**. The SDSS observed this field in 1999, and the Gaia positions refer to 2017. In eighteen years, a star with a proper motion of 30 mas/yr moves by half an arcsecond. For most stars this is small, but for nearby, fast stars a careless match may pick the wrong star, or miss the right one. The solution is to move the Gaia positions back to the date of the other catalogue, using the proper motions, before comparing them; ADQL has a function for this, \`EPOCH_PROP_POS\`. In this field, it reduces the typical separation from 0.18 to 0.04 arcseconds. Our companion book shows how to do it.
`;export{e as default};
