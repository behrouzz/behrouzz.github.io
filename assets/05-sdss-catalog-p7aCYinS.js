const e=`---
title: SDSS
summary: SDSS terminology, TAP, cone search, images, cutouts and spectra.
---

The Sloan Digital Sky Survey (SDSS) is one of the greatest deep-sky surveys ever made. It has been launched by *Apache Point Observatory* in New Mexico, United States.

Explan here....

The most basic types of data collected by the SDSS are *photometric* and *spectroscopic* data. The photometric data have been collected by a special type of [camera](https://airandspace.si.edu/collection-objects/camera-imaging-digital-sloan-digital-sky-survey-ccd-array/nasm_A20130052000) that is equipped with 30 CCDs arranged in six columns and five rows. Each row of the camera uses a different filter, from ultraviolet to infrared. These bands are *u*, *g*, *r*, *i* and *z*.

![](https://www.sdss.org/wp-content/uploads/2014/11/faceplat2.jpg)

<table class="center" style="width:50%"><tbody><tr><th>NAME</th><td><b>u</b></td><td><b>g</b></td><td><b>r</b></td><td><b>i</b></td><td><b>z</b></td></tr><tr><th>COLOR</th><td>Ultraviolet</td><td>Green</td><td>Red</td><td>Near-Infrared</td><td>Infrared</td></tr><tr><th>WAVELENGTH</th><td>3543</td><td>4770</td><td>6231</td><td>7625</td><td>9134</td></tr></tbody></table>

The process of scanning the sky occurs with very slow movement of the camera along its columns. Therefore, the CCDs in each column capture the same image but in five different filters.

### SDSS terminology

A **strip** is a scan along a line of constant survey latitude. The fraction of a strip observed at one time is a **run**. A **camcol** (camera column) is the output of one camera column of CCDs as part of a Run. A **field** is a part of a camcol that is processed by the *Photo pipeline* at one time. Fields are 2048 × 1489 pixels; a field consists of the frames in the 5 filters for the same part of the sky. For a brief description see [here](http://skyserver.sdss.org/dr16/en/tools/getimg/getimghome.aspx) and for a more technical description see [here](https://www.sdss.org/dr18/help/glossary/).

If you have *run*, *camcol* and *field* of an image, you can see it via a tool called [Get Fields](http://skyserver.sdss.org/dr16/en/tools/getimg/fields.aspx). But we may not always know these parameters.

The SDSS team has assigned a unique ID to each object scanned in the sky called **ObjID**. If you know already the *ObjID* of an object, you can find some of the parameters mentioned above by the underlying SDSS ObjID Encoding that has been implemented in \`decode_objid\` function of \`sdss\` python package. It can be installed as follows:

\`\`\`
pip install sdss
\`\`\`

For example, we want to find the parameters of an object whose *ObjID* is 1237648720693755918:

\`\`\`python
import sdss
dc = sdss.decode_objid(1237648720693755918)
print(dc)
\`\`\`

Output:

\`\`\`text
{'version': 2,
 'rerun': 301,
 'run': 756,
 'camcol': 2,
 'first_field': 0,
 'field': 427,
 'id_within_field': 14}
\`\`\`

## TAP Queries

The most advanced way of retriving tabular data from SDSS server is using SQL queries. We will cover non-tabluar data, such as images and spectra, later in this chapter. To retrieve tabular data, you can write SQL queries directly in the [SQL Search](https://skyserver.sdss.org/dr18/SearchTools/sql) page directly, or if you prefer astroquery, you can use \`query_sql\` or \`query_sql_async\` functions from the *astroquery.sdss* subpackage. Anyway, you should use the [Schema Browser](https://skyserver.sdss.org/dr18/MoreTools/browser) to find tables from which you want to retrieve data and their columns. There are a lot of tables, views and functions defined in the database. We will only explain a few of them.

The photometric objects are stored in *PhotoObjAll* table and *PhotoObj* view. In most cases, you should prefer *PhotoObj* because it is the same as *PhotoObjAll* except that it excludes duplicates. Views are precomputed tables and are usualy more user-friendly. So, we recommend using *PhotoObj* view when you need photometric objects. Each object in this table is identified by *objID* column.

Each object has been photographed in an image that can be identified by four numbers: *run*, *rerun*, *camcol* and *field*. These are available as columns of *PhotoObj* table. Other important columns of this table are: coordinates columns, such as *ra* and *dec*, time of observation as *mjd*, magnitudes in the five bands as *u*, *g*, *r*, *i*, *z*. If the object has spectrum, the column *specObjID* will show a pointer to the spectrum of the object, otherwise it is zero.

\`\`\`python
from astroquery.sdss import SDSS

query = """
SELECT TOP 5 objID, ra, dec, g, r, i
FROM PhotoObj
"""

table = SDSS.query_sql(query)
table.pprint()
\`\`\`

Output:

\`\`\`text
       objID               ra                 dec          ...    r        i
------------------- ---------------- --------------------- ... -------- --------
1237651758284999323 269.998611639511   0.00196215120961481 ... 20.44656 20.08639
1237651758284999326 269.997628832911  0.000513699107726668 ... 21.50781 21.13094
1237651758284999348  270.00269749521 -0.000544961535222983 ... 22.38482 22.10662
1237651758284999319  270.00047971351   0.00299723797180513 ... 18.85716 18.52543
1237651758284999325  270.00223779521   0.00303442912755565 ... 21.47168 21.19672
\`\`\`

The spectro objects are stored in *specObjAll* table and *SpecObj* view. In most cases, we prefer using *SpecObj* because it only contains spectro objects that have clean spectra and excludes duplicates. Each object these tables is identified by *specObjID* column. There is one column in this table that helps you join it to *PhotoObj* table: *bestObjID*. This is the identifier of this object in *PhotoObj* table.

An spectro object can be identified by three numbers: *plate*, *mjd* and *fiberID*. These are available as columns of *SpecObj* table. Other important columns of this table are: coordinates columns, such as *ra* and *dec*, redshift as *z*, spectroscopic class as *class* (GALAXY, QSO, STAR) and spectroscopic subclass as *subClass*. The spectrum can also be retrived from the *img* column as binary string.

\`\`\`python
from astroquery.sdss import SDSS

query = """
SELECT TOP 5 specObjID, bestObjID, ra, dec, z, class, subClass
FROM SpecObj
"""

table = SDSS.query_sql(query)
table.pprint()
\`\`\`

Output:

\`\`\`text
     specObjID           bestObjID          ra    ...     z     class  subClass
------------------- ------------------- --------- ... --------- ------ --------
7220532273447458816 1237667429030887990  167.0121 ... 0.4727115 GALAXY       --
7220532548325365760                   0 167.06209 ... 0.5114256    QSO       --
7220532823203272704 1237667322176143863 166.89219 ... 0.4360132 GALAXY       --
7220533098081179648 1237667322176143497 166.83881 ... 0.3131516 GALAXY       --
7220533372959086592 1237667429030953133  167.1208 ... 0.3454448 GALAXY       --
\`\`\`

If you want some data from *PhotoObj* and *SpecObj* at the same time, you can join them. As a simple example, let's say we want the magnitude in *g* band and redshif *z* for all objects with magnitudes between 0 and 9.5. You can use this SQL query:

\`\`\`sql
SELECT ph.objID, sp.specObjID, ph.g, sp.z
FROM PhotoObj as ph
JOIN SpecObj AS sp
ON ph.objID = sp.bestObjID
WHERE ph.g BETWEEN 0 AND 9.5
\`\`\`

It works, but there is a better solution which is more efficient and more rapid. There is another useful view named *SpecPhoto*. This is the table of joined Spectro and Photo objects that have the clean spectra. So, instead of the above query, we can use this one:

\`\`\`python
from astroquery.sdss import SDSS

query = """
SELECT objID, specObjID, modelMag_g, z
FROM SpecPhoto
WHERE modelMag_g BETWEEN 0 AND 9.5
"""

table = SDSS.query_sql(query)
table.pprint()
\`\`\`

Output:

\`\`\`text
       objID             specObjID      modelMag_g       z
------------------- ------------------- ---------- -------------
1237657401872285773 3633448406262849536   7.466997           0.0
1237662307810279473 3383460693507416064   9.300097 -0.0001653606
1237662619725267128 3383476361548111872   9.449155  0.0001059492
\`\`\`

Finally, there's some differences between SDSS TAP queries those we have seen before, such as SIMBAD and Gaia. SDSS SQL does not suuport functions such as CONTAINS and DISTANCE that we have used before. Instead, SDSS database has its own defined functions that can be found in the [Schema Browser](https://skyserver.sdss.org/dr18/MoreTools/browser). For example, if you want to do a cone search query, you should use the function *fGetNearbyObjAllEq*. This function accepts *ra* and *dec* of a point and *radius* in arcmins and returns a table of all objects within that region. The example below show how to retrive all objects in a region defined by a point and radius of 1 arcmin.

\`\`\`python
from astroquery.sdss import SDSS

query = """
SELECT objID, distance
FROM dbo.fGetNearbyObjAllEq(229.53, 42.75, 1)
"""

table = SDSS.query_sql(query)
table.pprint(max_lines=5)
\`\`\`

Output:

\`\`\`text
       objID             distance
------------------- -----------------
1237662301903192128 0.708324055798664
1237662301903192124 0.491018598667692
                ...               ...
1237662301903192733 0.779932868741668
1237662301903192715 0.773543282548773
Length = 49 rows
\`\`\`

If all you want is to retrieve all objects in a region, it is better to use \`query_region\` funtion. We explain it a few lines after. But there cases where you want to do a cone search in a more complicated query. This is where you should use SDSS functions.

## Cone search

One common search is retriving data from a region in the sky. Suppose that we want to get all photometric objects in a region with radius 1 arcmin:

\`\`\`python
>>> from astropy.coordinates import SkyCoord
>>> import astropy.units as u
>>> c = SkyCoord(ra=229.53, dec=42.75, unit='deg')
\`\`\`

Now we can use the \`query_region\` funtion to retrive all photometric objects in a region with radius 1 arcmin. Lets define the region and retrive all objects in it:

\`\`\`python
>>> from astroquery.sdss import SDSS
>>> tbl_phot = SDSS.query_region(c, radius=1*u.arcmin)
>>> tbl_phot.pprint(max_lines=5)
       ra              dec               objid        run  rerun camcol field
---------------- ---------------- ------------------- ---- ----- ------ -----
229.546314172273 42.7547652454625 1237662301903192715 3918   301      3   213
229.547673607444 42.7492671154806 1237662301903192733 3918   301      3   213
             ...              ...                 ...  ...   ...    ...   ...
229.523899007084 42.7431517493969 1237662301903192124 3918   301      3   213
229.519821465398 42.7408625117935 1237662301903192128 3918   301      3   213
Length = 49 rows
\`\`\`

There are 49 photometric objects in that region. In means that the fluxes of these objects have been measured in bands *u*, *g*, *r*, *i* and *z*. For some of these objects, SDSS team has measured spectra. These bjects are called *spectral* objects. The \`query_region\` funtion has an argument \`spectro\`, if we set it to *True*, the function will return only objects that have spectra. Now, this time, let's just retrieve the spectral objects:

\`\`\`python
>>> tbl_spec = SDSS.query_region(c, radius=1*u.arcmin, spectro=True)
>>> tbl_spec.pprint(max_lines=5)
       ra              dec        ...      specobjid       run2d
---------------- ---------------- ... ------------------- -------
229.526534777622  42.744066569489 ... 5814320393805387776 v5_13_2
229.525575753922 42.7458537608544 ... 1889376924388583424      26
\`\`\`

Now, you can see that there are only two spectral objects in the region.

### Downloading images

The \`SDSS\` class provides the function \`get_images\` to download images. When we say *image*, we mean the smallest cadre that has been photographed. It is a *filed* and as explanied earlier, is identified by three parameters: *run*, *camcol* and *field* numbers. So you can pass these numbers to the the function \`get_images\` to get the image as a list of \`HDUList\` objects. For example, to get the image that contains the first object in the \`tbl_phot\` table of the example above, we can do as follows:

\`\`\`python
>>> images = SDSS.get_images(run=3918, camcol=3, field=213)
>>> len(images)
1
>>> type(images[0])
<class 'astropy.io.fits.hdu.hdulist.HDUList'>
\`\`\`

Since we provided all of the three parameters that identify an image, the function \`get_images\` return a list that has only one \`HDUList\` object. If we omit one of these parameters, the function will return all possible images. You can provide the \`band\` argument to specify that you want the image in which band. If you dont specify it, as we did not in this example, the image for the \`'g'\` band will be downloaded.

Now, let's look at the \`HDUList\` object.

\`\`\`python
>>> hdul = images[0]
>>> hdul.info()
Filename: (No file associated with this HDUList)
No.    Name      Ver    Type      Cards   Dimensions   Format
  0  PRIMARY       1 PrimaryHDU      96   (2048, 1489)   float32
  1                1 ImageHDU         6   (2048,)   float32
  2                1 BinTableHDU     27   1R x 3C   [49152E, 2048E, 1489E]
  3                1 BinTableHDU     79   1R x 31C   [J, 3A, J, A, D, D, 2J, J, D, ... D, D, D, D, E, E]
\`\`\`

The image is in the *PrimaryHDU*. So, we can access it using \`.data\` attribute:

\`\`\`python
>>> img = hdul[0].data
>>> img.shape
(1489, 2048)
\`\`\`

We can simply save the image as a FITS file as follows:

\`\`\`python
hdul.writeto('my_sdss_image.fits')
\`\`\`

We have already explained how to plot images in FITS files. Here, you can see another application of what you have learned before:

\`\`\`python
from astropy.io import fits
from astropy.wcs import WCS
import astropy.visualization as vis
import astropy.units as u
import matplotlib.pyplot as plt

hdul = fits.open('my_sdss_image.fits')
img = hdul[0].data
wcs = WCS(hdul[0].header)
hdul.close()

ax = plt.subplot(projection=wcs)

ax.coords['ra'].set_major_formatter('dd:mm:ss')
ax.coords['dec'].set_major_formatter('dd:mm')
ax.coords['ra'].set_ticks(spacing=3*u.arcmin)
ax.coords['dec'].set_ticks(spacing=3*u.arcmin)

# normalize the image
interval = vis.PercentileInterval(99.9)
vmin, vmax = interval.get_limits(img)
norm = vis.ImageNormalize(vmin=vmin, vmax=vmax)

plt.imshow(img, cmap='gray', norm=norm, origin='lower')

plt.grid(color='lightblue', ls='dotted')
plt.xlabel('RA')
plt.ylabel('Dec')
plt.show()
\`\`\`

Output:

![SDSS image of a filed example](https://raw.githubusercontent.com/behrouzz/astrodatascience/main/img/sdss_image.png)

The last thing about the function \`get_images\` is that there's a simple of using it if you use it with the \`query_region\` function. You can simply pass the table returned from \`query_region\` to \`get_images\`. For example, we got tables \`tbl_phot\` and \`tbl_spec\` in the examples above. We can pass any of these tableq to \`query_region\` as follows:

\`\`\`python
from astropy.coordinates import SkyCoord
import astropy.units as u
from astroquery.sdss import SDSS

c = SkyCoord(ra=229.53, dec=42.75, unit='deg')
table = SDSS.query_region(c, radius=1*u.arcmin, spectro=True)
table.pprint(max_lines=5)
images = SDSS.get_images(matches=table, band='g')
print(len(images))
\`\`\`

Output:

\`\`\`text
       ra              dec        ...      specobjid       run2d
---------------- ---------------- ... ------------------- -------
229.526534777622  42.744066569489 ... 5814320393805387776 v5_13_2
229.525575753922 42.7458537608544 ... 1889376924388583424      26
2
\`\`\`

You can see that two images have been retrieved.

### Image cutouts

So far, we have seen how to download a images. Note that an image is a single field that contains many objects. Sometimes you need exactly the photo of an object, not the entire filed it belongs to. What we want here, is to obtain a picture centered on our desired coordinates with our desired fields of view (fov). SDSS has provided an API to retrieve image coutouts. I have already implemented it in the \`sdss\` python package. For this reason you can create an instance of the \`Region\` class by passing the coordinates, your desired width and length in pixels and your desired field of view in degrees.

\`\`\`python
from sdss import Region

reg = Region(ra=229.52569, dec=42.74472, width=300, height=300, fov=0.033, opt='')

reg.show()
\`\`\`

Output:

![SDSS image cutout example](https://raw.githubusercontent.com/behrouzz/astrodatascience/main/img/sdss_image_cut.png)

I passed an empty string to the \`opt\` argument because I did not want any extra marks on the image cutout. Refer to SDSS API help for all possible values.

Using the image cutout API is a good idea for simple tasks. If you want to obtain image cutouts of many object in a field, a better idea is to first download that filed as a FITS file (as we did before), then find each object in that image. There is one important question here: Even in a FITS file, the images is given as a numpy array. How can we find the location of an object in the numpy array.

When an image is represented by a numpy array, any point is represented by a pixel. So, the coordinates of the point is in terms of row and column. But, here, we only know the celestail coordinates, as RA and DEC, not pixel row and column. This is where the subpackage \`wcs\` from astropy can help us. We have seen before that we can create an instance of \`WCS\` class by passing the header of the primary HDU of the FITS file. This instance of \`WCS\` is a powerful object that helps us to convert the celectial coordinates to pixel coordinates, using \`world_to_pixel\` method. To use this mthod, simply give it he celectial coordinates and it will return its pixel equivalent in that image.

\`\`\`python
from astropy.io import fits
from astropy.wcs import WCS
from astropy.coordinates import SkyCoord

hdul = fits.open('my_sdss_image.fits')
img = hdul[0].data
wcs = WCS(hdul[0].header)
hdul.close()

c = SkyCoord(ra=229.52869, dec=42.73472, unit='deg')

x, y = wcs.world_to_pixel(c)
x, y = round(float(x)), round(float(y))
d = 150

cutimg = img[x-d:x+d, y-d:y+d]
\`\`\`

In the above example, \`x\` and \`y\` are row and column of the pixel that corresponds \`c\`. Now that we found the pixel location of our point, we can simply slice the image as we wish.

### Downloading spectra

SDSS collects two major types of spectra: one-dimensional and two-dimensional. Here, I'm going to talk about the 1D spectra.

The spectrum of an object can be identified with three numbers: *Plate*, *MJD* and *FiberID*. The reason behind these numbers is that the SDSS records spectra using aluminum plates placed at focal plane of the telescope. Each plate has a unique \`plate\` number and it is connected to the spectroscope via 1000 optical fibers. Each optical fiber transmits the light of one object to the spectroscope and is identified by a unique \`fiber_id\`. The date at which the spectrum has been recorded is identified with \`mjd\`, which is the [Modified Julian Date](https://scienceworld.wolfram.com/astronomy/ModifiedJulianDate.html).

Another way that SDSS identifies the spectrum of an object is by an identifier number, called **SpecObjID**. If you know *SpecObjID* of an object, you can find the above mentioned parameters using \`decode_specid\` function of [sdss python library](https://pypi.org/project/sdss/):

\`\`\`python
import sdss
dc = sdss.decode_specid(320932083365079040)
print(dc)
\`\`\`

Output:

\`\`\`text
{'plate': 285,
 'fiber_id': 184,
 'mjd': 51930,
 'run2d': 26}
\`\`\`

Note that *SpecObjID* is different from *ObjID*. We should use *ObjID* when we need the photometric data of an object, and *SpecObjID* for spectrometric data. In fact, the number of photometric objects are much higher than spectrometric objects. It means that for most of the objects, there is no spectrometric data.

In astroquery, the \`SDSS\` class provides the function \`get_spectra\` to download spectrum. This function accepts multiple arguments and you have three ways to use it:

-   pass values to \`plate\`, \`mjd\` and \`fiberID\` arguments
-   pass values to \`coordinates\` and \`radius\` arguments
-   pass returned table resulted from calling \`query_region\` to \`matches\` argument

Note that in the first method, only one spectrum will be retrieved, but the second and third methods may retrieve spectra for several objects. In any case, the function \`get_spectra\` will return a list of \`HDUList\` objects. Let's try the first method and retrieve a single spectrum. We will take a look at it and save the retrived object as a FITS file.

\`\`\`python
from astroquery.sdss import SDSS

sp = SDSS.get_spectra(plate=285, mjd=51930, fiberID=184)

hdul = sp[0]
hdul.info()

hdul.writeto('my_sdss_spec.fits')
\`\`\`

Output:

\`\`\`text
Filename: (No file associated with this HDUList)
No.    Name      Ver    Type      Cards   Dimensions   Format
  0  PRIMARY       1 PrimaryHDU     142   ()
  1  COADD         1 BinTableHDU     26   3839R x 8C   [E, E, E, J, J, E, E, E]
  2  SPECOBJ       1 BinTableHDU    262   1R x 126C   [6A, 4A, 16A, 23A, 16A, 8A, E, E, E ... E, J, J, 1A, 5E, 5E]
  3  SPZLINE       1 BinTableHDU     48   29R x 19C   [J, J, J, 13A, D, E, E, E, E, E, E, E, E, E, E, J, J, E, E]
...
\`\`\`

There have been many extension in the object but we ommited it to only show the most important extensions.

For the rest of this section, we will explain these extensions. Let's first import nessesaary packages and open the FITS file.

\`\`\`python
>>> from astropy.io import fits
>>> from astropy.table import Table
>>> import astropy.units as u
>>> import matplotlib.pyplot as plt
>>>
>>> hdul = fits.open('my_sdss_spec.fits')
\`\`\`

### First exension

The SDSS team saves the spectrum in the fist extension, i.e. the second HDU, named *COADD*. It is a *BinTableHDU*. Let's take a look at this table.

\`\`\`python
>>> t1 = Table(hdul[1].data)
>>> t1.pprint(max_lines=10)
   flux   loglam     ivar    and_mask  or_mask    wdisp       sky      model
--------- ------ ----------- -------- --------- ---------- --------- ---------
 4.972567 3.5799   0.0214625 67108864 201326592  1.3625549  5.207638   7.54909
11.401632   3.58 0.028057458        0  67108864  1.3622649  5.351308 7.5063486
 4.585463 3.5801 0.035078116        0   1048576  1.3619561 5.2523303  7.429691
      ...    ...         ...      ...       ...        ...       ...       ...
10.810025 3.9635   0.8123945        0         0  0.6128264 3.9820085 11.473688
12.317144 3.9636  0.75782454        0         0 0.61259586  4.031868 11.527207
12.532938 3.9637   0.7648859        0         0 0.61236584  4.074711 11.608632
Length = 3839 rows
\`\`\`

You can see that the table contains eight columns. The wavelengths are stored in the *loglam* column in logarithmic scale. The *flux* column is the raw flux data as recorded by the spectrometer, and the *model* column is the result of the best fitted model on the flux. In many cases we prefer to use *model* instead of *flux*.

The *loglam* column is in logarithmic scale, so, to extract the wavelengths in *Angstrom (AA)* we should raise ten to power of these numbers. The unit of flux as used is SDSS spectra is in:

$$
10^{-17}\\cdot erg\\cdot cm^{-2}\\cdot s^{-1}\\cdot AA^{-1}
$$

Let's recreate these variables with their appropriate units:

\`\`\`python
>>> t1['wavelength'] = 10 ** t1['loglam'] * u.Unit('AA')
>>> t1['model'] = t1['model'] * 10**-17 * u.Unit('erg cm-2 s-1 AA-1')
>>> t1[['wavelength', 'model']].pprint(max_lines=10)
wavelength         model
 Angstrom  erg / (Angstrom s cm2)
---------- ----------------------
 3801.0188            7.54909e-17
 3801.8933          7.5063484e-17
       ...                    ...
  9193.905          1.1473687e-16
 9196.0205          1.1527207e-16
  9198.141          1.1608632e-16
Length = 3839 rows
\`\`\`

Now, we plot *model* on y-axis and *wavelength* on x-axis.

\`\`\`python
>>> plt.plot(t1['wavelength'], t1['model'])
>>> plt.xlabel('Wavelength')
>>> plt.ylabel('Fitted flux (model)')
>>> plt.show()
\`\`\`

Output:

![SDSS spectrum example](https://raw.githubusercontent.com/behrouzz/astrodatascience/main/img/sdss_spec_plot.png)

### Second and third extensions

The second extension, named *SPECOBJ*, gives us some information about the object, such as coordinates, class of object, redshift, etc. Most of these could be requested by SQL scripts directly from the SDSS servers, however, it is possible to get these information from the FITS file. You can use the \`.columns\` attribute to see all of the columns available in the table of this HDU. Let's find class, subclass and redshift of the object:

\`\`\`python
>>> print(hdul[2].data.field('CLASS'))
['GALAXY']
>>> print(hdul[2].data.field('SUBCLASS'))
['STARFORMING']
>>> print(hdul[2].data.field('Z'))
[0.09484052]
\`\`\`

The object we are analysing is a starforming galaxy whose redshift is 0.09484052. This is the final redshift calculated by SDSS pipeline.

The third extension, named *SPZLINE*, gives us information about emission lines. The table of this extension has many columns, but here, we are interested in four of them. The column *LINENAME* is the name of the emission lines; *LINEWAVE* is the wavelength of the lines at rest, i.e. the emitted wavelength; *LINEZ* is the redshift calculated for each line; and *LINEAREA* is the calculated area of lines, which shows how strong is each line.

\`\`\`python
>>> t3 = Table(hdul[3].data)
>>> t3 = t3[['LINENAME', 'LINEWAVE', 'LINEZ', 'LINEAREA']]
>>> t3.pprint(max_lines=20)
   LINENAME        LINEWAVE         LINEZ     LINEAREA
------------- ------------------ ----------- ----------
Ly_alpha                 1215.67         0.0        0.0
N_V 1240                 1240.81         0.0        0.0
C_IV 1549                1549.48         0.0        0.0
He_II 1640               1640.42         0.0        0.0
C_III] 1908             1908.734         0.0        0.0
Mg_II 2799    2800.3151836549728         0.0        0.0
[O_II] 3725    3727.091726797987  0.09487071   30.99683
[O_II] 3727    3729.875447997208  0.09487071  24.527514
          ...                ...         ...        ...
[S_III] 6312   6313.805532906624 0.094870396 0.44267502
[O_I] 6363     6365.535419574267  0.09487107   4.292485
[N_II] 6548    6549.858929253789  0.09487106  15.137597
H_alpha        6564.613894333284  0.09487044  83.739006
[N_II] 6583   6585.2684452471885  0.09486971  54.291546
[S_II] 6716     6718.29420811581  0.09487086  23.901695
[S_II] 6730    6732.678076327587  0.09487128   12.85966
[Ar_III] 7135  7137.757103334721 0.094871484 -1.5719963
Length = 29 rows
\`\`\`

Note that the area of some lines is zero. It means that these line do not appear on the spectrum. You may want to draw the lines on the plot of spectrum. For this reason, we should calculate the *observed* lines. According to the definition of redshift:

$$
\\lambda_{obs} = \\lambda_{rest}(1+z)
$$

Using this formula, we can calculate the observed wavelength of the lines easily. But first let's get rid of the lines with zero area:

\`\`\`python
>>> t3 = t3[t3['LINEAREA']!=0.0]
>>> t3['obs'] = t3['LINEWAVE'] * (1 + t3['LINEZ'])
\`\`\`

Finally, to finish this section and as a review, let's draw the plot of the spectrum with the emmision lines. To better see the lines, we limit the plot for wavelengths between 7100 to 7500 Angstrom. By deleting \`plt.xlim\`, you can draw the full plot or by changing the limit you can zoom on any part of the spectrum.

\`\`\`python
from astropy.io import fits
from astropy.table import Table
import astropy.units as u
import matplotlib.pyplot as plt

hdul = fits.open('my_sdss_spec.fits')

t1 = Table(hdul[1].data)
t1['wavelength'] = 10 ** t1['loglam'] * u.Unit('AA')
t1['model'] = t1['model'] * 10**-17 * u.Unit('erg cm-2 s-1 AA-1')
t1[['wavelength', 'model']].pprint(max_lines=10)

t3 = Table(hdul[3].data)
t3 = t3[['LINENAME', 'LINEWAVE', 'LINEZ', 'LINEAREA']]
t3 = t3[t3['LINEAREA']!=0.0]
t3['obs'] = t3['LINEWAVE'] * (1 + t3['LINEZ'])

fig, ax = plt.subplots(figsize=(8,5))

ax.plot(t1['wavelength'], t1['model'], linewidth=1)

for i in range(len(t3)):
    ax.axvline(x=t3['obs'].value[i],
               color='r',
               alpha=0.3,
               label=t3['LINENAME'].value[i],
               ls='--',
               lw=0.7)

    ax.text(x=t3['obs'].value[i] ,
            y=t1['model'].min()*1.1,
            s=t3['LINENAME'].value[i],
            fontsize='small',
            rotation=90)

plt.xlim(7100, 7500)
plt.xlabel('Wavelength')
plt.ylabel('Fitted flux (model)')
plt.show()
\`\`\`

Output:

![SDSS spectrum emission lines](https://raw.githubusercontent.com/behrouzz/astrodatascience/main/img/sdss_spec_lines.png)

\`\`\`text
https://www.sdss.org/dr18/tutorials/
https://skyserver.sdss.org/dr18/
\`\`\`
`;export{e as default};
