const e=`---
title: Epoch data and spectra
summary: How Gaia observes, epoch photometry and astrometry, and BP/RP spectra.
---

Every number in \`gaia_source\` is a summary of many measurements. Gaia observed each star a few tens to a few hundred times over five and a half years, and the catalogue gives, for example, the *mean* brightness of the star over all these observations. For many purposes, that is all we need. But some questions need the individual measurements: does the brightness of the star change? Does it move as a single star should? What does its spectrum look like? Gaia DR4 publishes these individual measurements, called **epoch data**, and the spectra of the stars. In this section we learn how to download them, and we look at three examples: a light curve, the individual positions of a star, and a spectrum.

## How Gaia observes, in brief

Gaia does not point at its targets. The spacecraft spins slowly, one turn every 6 hours, and its two telescopes sweep the sky like the beam of a lighthouse. The direction of the spin axis changes slowly, so that, over the years, every part of the sky is swept many times, in different directions. Each passage of a star in front of the telescopes is called a **transit**.

![The astrometric and photometric part of Gaia's focal plane (schematic). Star images enter on the left and move to the right.](figures/focal_plane.svg)

During a transit, the image of the star crosses the camera of Gaia, a mosaic of detectors (CCDs) shown in the figure, from left to right, in about a minute. The first CCD (SM) detects the star; nine CCDs (AF1 to AF9) measure its position and its brightness in the G band; then the BP and RP detectors record its blue and red spectra. So each transit gives a brightness, a set of positions, and spectra: these are the epoch data.

The times of the measurements are given in a special time scale, TCB, used for precise astronomy; astropy knows it and converts it to ordinary dates, as we will see.

## Downloading epoch data

Epoch data are not in the tables: they are files, which you download for one star or a list of stars with \`Gaia.load_data()\`. Here we download the light curve of the eclipsing binary Gaia DR4 5821630777344691584, the star whose variability we checked in the first section, and save it to a file:

\`\`\`python
from astroquery.gaia import Gaia

source_id = 5821630777344691584

dl = Gaia.load_data(ids=[source_id], data_release='Gaia DR4',
                    retrieval_type='EPOCH_PHOTOMETRY',
                    data_structure='DATAMODEL_GAIA',
                    format='ecsv', valid_data=True)

table = dl[next(iter(dl))][0]
table.write(f'epoch_photometry_{source_id}.ecsv', format='ascii.ecsv',
            overwrite=True)
\`\`\`

The arguments of \`load_data()\` say what we want:

- \`ids\`: the list of \`source_id\` values of the stars;
- \`data_release='Gaia DR4'\`: the release (always give it);
- \`retrieval_type\`: the kind of data. \`EPOCH_PHOTOMETRY\` is the brightness at each transit; other types are \`EPOCH_ASTROMETRY\` (the positions), \`MEAN_SPECTRUM_XP\` (the BP/RP spectrum), \`EPOCH_IMAGE\` (the images), and a few more. Ask for one type at a time;
- \`data_structure='DATAMODEL_GAIA'\`: one table for all the stars, the most convenient layout;
- \`format='ecsv'\`: the files are read directly as astropy tables;
- \`valid_data=True\`: only the good measurements.

\`load_data()\` returns a Python dictionary, which can contain several files. With one star and one type of data, there is only one: \`next(iter(dl))\` gives its name, and \`dl[...][0]\` the table it contains. As always, we save the table to a file at once, and work on the file.

## A light curve: the eclipsing binary

Our star is an *eclipsing binary*: two stars orbit each other, and our line of sight is almost in the plane of their orbit, so they pass in front of each other once per orbit, and the total brightness drops during each eclipse. Let's read the file we saved, and see when the measurements were made:

\`\`\`python
from astropy.table import Table
from astropy.time import Time

ep = Table.read('epoch_photometry_5821630777344691584.ecsv',
                format='ascii.ecsv')
t = Time(ep['g_obs_time'] + 2455197.5, format='jd', scale='tcb')
print(t.utc.iso[[0, -1]])
\`\`\`

Output:

\`\`\`
['2014-09-01 16:40:21.631' '2019-12-22 13:29:39.147']
\`\`\`

The table has one row per transit (237 of them), with the time of the measurement (\`g_obs_time\`) and the magnitude in the G band (\`g_mag\`), and the same for BP and RP. The times are given in days since the beginning of 2010; adding 2455197.5, the Julian date of 1 January 2010, gives an ordinary Julian date, which astropy's \`Time\` converts into a calendar date (\`t.utc.iso\`). We printed the first and last ones: the measurements cover more than five years.

If we plot the magnitudes against time, we see only an irregular scatter of points: Gaia observed the star at irregular moments, and the eclipses, which last a few hours, are hidden among the other measurements. The trick is to **fold** the light curve. If the binary has an orbital period $P$, its light curve repeats every $P$ days. So for each measurement we compute its *phase*: the fraction of the orbit that had passed at that moment, a number between 0 and 1. Plotting the magnitudes against the phase stacks all the orbits on top of each other.

We need the period. The table \`vari_eclipsing_binary\` gives it, as a frequency (orbits per day), together with a reference time, the moment from which the phase is counted:

\`\`\`python
query = """
SELECT frequency, 1/frequency AS period, reference_time
FROM gaiadr4.vari_eclipsing_binary
WHERE source_id = 5821630777344691584
"""
eb = Gaia.launch_job_async(query).get_results()
for col in eb.colnames:
    print(f'{col:16s} {eb[col][0]!s}')
\`\`\`

Output:

\`\`\`
INFO: Query finished. [astroquery.utils.tap.core]
frequency        1.3912801742935068
period           0.7187624883016829
reference_time   2995.3954074060334
\`\`\`

The period is 0.7188 days: the two stars complete an orbit in about 17 hours. Now we fold:

\`\`\`python
import matplotlib.pyplot as plt

frequency = eb['frequency'][0]            # orbits per day
reference_time = eb['reference_time'][0]  # days

phase = ((ep['g_obs_time'] - reference_time) * frequency) % 1.0

fig, ax = plt.subplots(figsize=(10, 4.5))
ax.scatter(phase, ep['g_mag'], s=10, color='tab:green')
ax.scatter(phase + 1, ep['g_mag'], s=10, color='tab:green', alpha=0.35)
ax.invert_yaxis()
ax.set_xlim(0, 2)
ax.set_xlabel('Phase')
ax.set_ylabel('G (mag)')
ax.grid(alpha=0.3)
plt.show()
\`\`\`

![The G-band light curve folded with the period of 0.718762 days. Two cycles are shown.](figures/epoch_phot_folded.png)

The key line is the one that computes \`phase\`. The time elapsed since the reference time, multiplied by the frequency, is the number of orbits completed since then, for example 1234.56; the operator \`% 1.0\` keeps only the fractional part, 0.56, which is the phase. We plot each point twice, at its phase and at its phase plus one, so that we see two full orbits side by side; and we invert the vertical axis, because a fainter star has a larger magnitude.

The result is striking: the 237 measurements, spread over five years, now draw a smooth curve. The deep dip, at phase 0.74, is the main eclipse, when the brighter star is hidden; the smaller dip, half an orbit later, is the second eclipse. Between the eclipses, the brightness still changes slowly: the two stars are so close that they are stretched by each other's gravity, and we see them sometimes from the side, sometimes end-on.

## The individual positions of a star

The parallax and the proper motion of a star in \`gaia_source\` come from a fit: a model of how a single star moves on the sky (a steady drift, plus a small yearly ellipse due to the parallax) is adjusted to the hundreds of positions measured at each transit. These positions are published too, in the **epoch astrometry**. Here we download them for two stars: a single star, Gaia DR4 5592257426113535104, and a binary, Gaia DR4 1041396979345990656, a star that orbits a massive, invisible companion:

\`\`\`python
for source_id in [5592257426113535104, 1041396979345990656]:
    dl = Gaia.load_data(ids=[source_id], data_release='Gaia DR4',
                        retrieval_type='EPOCH_ASTROMETRY',
                        data_structure='DATAMODEL_GAIA')
    ea = dl[next(iter(dl))][0].to_table()
    print(source_id, len(ea), 'transits')
    ea.write(f'epoch_astrometry_{source_id}.ecsv', format='ascii.ecsv',
             overwrite=True)
\`\`\`

Output:

\`\`\`
5592257426113535104 113 transits
1041396979345990656 102 transits
\`\`\`

This is the same download as before, with the retrieval type \`EPOCH_ASTROMETRY\`; without \`format='ecsv'\`, the files arrive in another format (VOTable), and \`.to_table()\` turns them into astropy tables. Each row is a transit, with the position of the star measured on each of the CCDs it crossed.

With these positions, and an ESA package called \`gaiasupdate\`, you can redo the fit yourself. For the single star, the fit gives exactly the parallax and proper motion of \`gaia_source\`. More interesting is what is left after the fit: the *residuals*, the differences between the measured positions and the positions predicted by the single-star model. Here they are, for both stars:

![Along-scan residuals of the single-star model, for a single star (top) and for the binary Gaia DR4 1041396979345990656 (bottom).](figures/epoch_astro_residuals.png)

For the single star (top), the residuals are small and random: the model explains the measurements, and what remains is just measurement noise. For the binary (bottom), they are three times larger and not random at all: groups of transits are shifted together, by more than a milliarcsecond. This is the star wobbling around the centre of mass of its system, a motion that the single-star model ignores. You are seeing, in the raw measurements, the pull of an invisible companion. Our companion book shows how to make the fit and this figure.

## A spectrum

The BP and RP detectors record low-resolution spectra of almost every star, from about 330 to 1050 nm. The spectra are not published as fluxes but in a compressed form, as a list of coefficients, and an ESA package, **GaiaXPy**, converts them into fluxes at given wavelengths. Let's download the spectrum of the young star Gaia DR4 5401795662560500352 and convert it:

\`\`\`python
from gaiaxpy import calibrate

source_id = 5401795662560500352
dl = Gaia.load_data(ids=[source_id], data_release='Gaia DR4',
                    retrieval_type='MEAN_SPECTRUM_XP',
                    data_structure='DATAMODEL_GAIA')
xp = dl[next(iter(dl))][0].to_table()
xp.write(f'xp_mean_{source_id}.ecsv', format='ascii.ecsv', overwrite=True)

xp = Table.read(f'xp_mean_{source_id}.ecsv', format='ascii.ecsv')
spectra, sampling = calibrate(xp.to_pandas(), release='dr4', save_file=False)
print(spectra.columns.tolist())
print(len(sampling), sampling[0], sampling[-1])
\`\`\`

Output:

\`\`\`
['source_id', 'flux', 'flux_error']
685 336.0 1020.0
\`\`\`

As usual, we save the downloaded table to a file and read it back from the file. \`calibrate()\` takes the table converted to a pandas DataFrame with \`to_pandas()\`. \`release='dr4'\` says which release the coefficients come from, and \`save_file=False\` that we don't want the result written to a file. It returns two things:

- \`spectra\`: a table with one row per star, whose \`flux\` and \`flux_error\` cells contain the spectrum and its uncertainty;
- \`sampling\`: the wavelengths, in nanometres: 685 values, from 336 to 1020 nm, every nanometre.

Now we can plot the spectrum, with its uncertainty as a shaded band:

\`\`\`python
flux = spectra['flux'].iloc[0]
flux_error = spectra['flux_error'].iloc[0]

fig, ax = plt.subplots(figsize=(10, 4.5))
ax.plot(sampling, flux, lw=1.5)
ax.fill_between(sampling, flux - flux_error, flux + flux_error, alpha=0.3)
ax.set_xlabel('Wavelength (nm)')
ax.set_ylabel('Flux (W nm$^{-1}$ m$^{-2}$)')
ax.grid(alpha=0.3)
plt.show()
\`\`\`

![The calibrated mean BP/RP spectrum of Gaia DR4 5401795662560500352.](figures/xp_mean_spectrum.png)

\`spectra['flux'].iloc[0]\` takes the flux of the first (and only) star of the table. The striking peak at 656 nm is the **Hα line** of hydrogen. In a normal star, this line appears as a dip, because hydrogen in the atmosphere absorbs light at this wavelength. Here, it is a strong peak: hot hydrogen gas around the star *emits* light at this wavelength. This is the signature of a young star, still surrounded by a disk of gas that falls onto it.

Be careful with the small regular wiggles elsewhere in the spectrum: they are not real. They come from the compressed form in which the spectra are published, which cannot follow fine details exactly. Trust the broad shape of a Gaia spectrum and its strongest features, not its small details.

## Going further

In this chapter we have used Gaia DR4 in the way most projects do: select stars with an ADQL query, check their properties in the catalogue, combine them with other tables or catalogues, and download the individual measurements of the most interesting ones. Our companion book on Gaia DR4 goes much further, with many more tables, data products and examples: how Gaia observes the sky, the physical parameters of stars, variable stars, binary stars and asteroids, the images taken by Gaia, and how to refit the motion of a star yourself. The documentation of the release, on the Gaia Archive, describes every table and column.
`;export{e as default};
