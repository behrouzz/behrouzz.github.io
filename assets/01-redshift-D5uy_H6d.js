const e=`---
title: What is redshift?
summary: Black-body radiation, spectral lines, redshift, scale factor and distance.
---

Before the twentieth century, scientists didn’t know that our universe is expanding. The expansion of the universe has been discovered in 1920s and redshift played a key in this great discovery. I show you in this post what exactly redshift is by giving an example. But before explaining redshift, we should two fundamental concepts: *black body radiation* and *spectral lines*.

## Black body radiation

A *black body* is defined as an idealized object which absorbs all incident radiation. The radiation of the object depends only on its temperature. In a given temperature, the amount of electromagnetic radiation emitted by the body, is not equal in different wavelength. The amount of electromagnetic radiation emitted by a black body at temperature $T$ can be found with Planck’s law:

$$
B(\\lambda, T) = {2hc^2 \\over \\lambda^5} {1 \\over e^{hc/\\lambda k T}-1}
$$

 where, $B$ is spectral radiance, $h$ is Planck constant, $c$ is speed of light, $k$ is Boltzmann constant, $\\lambda$ is wavelength of the electromagnetic radiation, and $T$ is absolute temperature of the black body.

![Black body radiation](https://raw.githubusercontent.com/behrouzz/astrodatascience/main/img/back_body.png)

The above chart shows radiation for a black bodies as three different temperatures: 3000K, 4000K and 5000K. You can find [here](https://github.com/behrouzz/astrodatascience/blob/main/codes/black_body.py) the python code used to create the above chart. There are two important things to note in this picture. First, the amount of radiation emitted by an object in higher temperature is more than the amount of radiation emitted by an object in lower temperature.Second, the peak of the radiation for an object in higher temperature occurs in shorter wavelengths, as compared with an object in lower temperature.

## Spectral lines

Stars can be considered as black bodies. We can record the electromagnetic radiation emitted by a star using a spectroscope. The resulting diagram is called *spectrum*, which shows the amount of emitted radiation in different wavelengths. If you are not familiar with spectroscopy, I recommend [these collection of articles](https://webbtelescope.org/resource-gallery/articles/pagecontent/filter-articles/spectroscopy-101--introduction) on spectroscopy provided by the website of James Webb Space Telescope.

The following picture taken from [SDSS SkyServer](http://skyserver.sdss.org/dr16/en/proj/basic/spectraltypes/stellarspectra.aspx) shows the spectrum of a typical star. You can see two types of deviation from the ideal black body spectrum. First, the noise which can be ignored. Second, there are absorption/emission lines which follow specific patterns and we should not ignore them because there are extremely useful pieces of information in them.

![spectrum of a typical star](https://raw.githubusercontent.com/behrouzz/astrodatascience/main/img/sdss_spectrum_example.jpg)

Imagine a star who has a lot of hydrogen atoms in its photosphere. The star emits photons in full range of wavelengths, but the cold hydrogen atoms in the photosphere of star will absorb some of these photos. Photons whose wavelengths equal exactly with energy level difference in the hydrogen atom will be absorbed. So, in the spectrum, we will receive lower amount of light in these wavelengths compared with the nearby wavelengths. The result is appearing of *absorption lines* which are narrow downward lines in the spectrum. Each line corresponds to a specific energy levels of an atom. If an exited material, such as hydrogen or helium, returns to a lower energy state, it emits photos which will be appeared as *emission lines* in the spectrum. The emission lines are very common in the spectra of galaxies and quasars.

## Redshift

The spectral lines are finger prints that tell us which material, element or molecule, exist in the object. Since we know the exact wavelength of each line, by analyzing the spectrum of a celestial object we can find which materials are there in that object. But that is not all the story. In cosmology, we use the spectra to calculate an interesting quantity, called *red shift*. Let's show this with an example.

We want to analyze the spectrum of a galaxy to show you what exactly redshift means. The ID of the galaxy in the SDSS catalog is 320932083365079040. We can simply use [sdss python package](https://pypi.org/project/sdss/) with the following code to view the spectrum.

\`\`\`python
import sdss

sp = sdss.SpecObj(320932083365079040)

sp.show_spec()
\`\`\`

![](https://raw.githubusercontent.com/behrouzz/astrodatascience/main/img/sp_320932083365079040.gif)

In the middle right of the spectrum, you can see a strong upward emission line which is called $H_{\\alpha}$ line. This line appears when electron in hydrogen atom transits from the third to the second energy level. The difference between these two energy levels is 1.89 eV which corresponds to a wavelength of 6564.614 Angstrom. But as you see in the picture, the $H_{\\alpha}$ line is not there. It is at 7187.401 Angstrom. For a better analysis, I have created the same spectrum in the following picture to concentrate our attention only on the $H_{\\alpha}$ line. You can find the source code used to creating the spectrum [here](https://github.com/behrouzz/astrodatascience/blob/main/codes/redshift_h_alpha.py).

![](https://raw.githubusercontent.com/behrouzz/astrodatascience/main/img/redshift_h_alpha.png)

The blue dashed line in the above picture, labeled as *emitted*, shows the original wavelength of $H_{\\alpha}$. If you analyse the spectrum of a material in a laboratory on Earth, the $H_{\\alpha}$ line should be there. But in the sky everything can be different! Since the galaxy is moving away from us, the light that we receive from it, is subjected to *Doppler effect*. According to Doppler effect, if an object is moving away from us, we will receive its light in longer wavelengths. This is why the $H_{\\alpha}$ has shifted from 6564.614 Angstrom to 7187.401 Angstrom. The first number is the observed wavelength often denoted as $\\lambda_{obs}$ and shown in the picture with the vertical blue dashed line. The second number is the emitted wavelength often denoted as $\\lambda_{emit}$ and shown in the picture with the vertical red dashed line. Redshift, denoted by the letter $z$, is defined as follow:

$$
z = \\frac{\\lambda_{obs} - \\lambda_{emit}}{\\lambda_{emit}}
$$

Applying this formula to our example, we can find the redshift:

$$
z = \\frac{7187.401 - 6564.614}{6564.614} = 0.095
$$

For an object which is moving away from us, the redshift is positive and for an object which is approaching us, the redshift is negative. The velocity of the object relative to us, can be easily found by multiplying its redshift by the speed of light:

$$
v = c \\times z
$$

Applying the formula to the galaxy of our example:

$$
v = 299792458 \\times 0.095 = 28480283.51
$$

So, this galaxy is moving away from us with a speed about 28480 km/s.

## Redshift and Scale Factor

When we look at the sky, we are looking at the past. Cosmologists usually use redshift to indicate a moment in the cosmological time, or a distance in the space. When we say $z=0.095$, we are indicating a moment at which, an object with this redshift has emitted the light that we are receiving now. At the same time, we are indicating its position relative to use, caused by the expansion of the universe.

There is a closely related concept that appears in the cosmological model, called *scale factor*. Let me explain it with an example. If we consider our distance to a galaxy to be 1 unit at the present time, at a certain moment in the future, our distance will be 1.5 unit because of the expansion of the universe. Similarly, the was a moment in the past, when our distance wan 0.5 unit. In the first case, the scale factor is 1.5 and in the second case it is 0.5. The scale factor at the present time is 1.

The relation between redshift and scale factor is given by the following formula:

$$
1+z = \\frac{1}{a}
$$

Applying to our example:

$$
a = \\frac{1}{1+0.095} = 0.913
$$

It means the the light we've received from the galaxy, has been emitted by the galaxy at a moment when the scale factor of the universe was 0.913.

## Redshift and Distance

According to *Hubble's law*, there is a linear relation between the recessional velocity of an object, caused by the expansion of the universe, and its distance. In other words, galaxies are moving away from each other at a speed proportional to their distances.

$$
v = H_{0}D
$$

In the above formula, $v$ is the recessional velocity, $D$ is the proper distance, and $H_{0}$ is *Hubble's constant*. According to [Planck Mission final results](https://en.wikipedia.org/wiki/Planck_\\(spacecraft\\)#2018_final_data_release), released in 2018, the value of Hubble's constant is 67.66 $km/s/Mpc$. It means that if a galaxy is at 1 $Mpc$ away from us, it is moving away from us at speed of 67.66 $km/s$. Replacing $v$ in the above formula with $cz$, as we've seen before, we will find the relationship between redshift and proper distance:

$$
c z = H_{0}D
$$

Applying to the galaxy of our example, we can find it's distance:

$$
D = \\frac{c \\times 0.095}{H_{0}} = 420.932 Mpc
$$

Cool! Let's review what we've done. First, we calculated the redshift with comparing the observed wavelength of $H_{\\alpha}$ line with it's rest wavelength as we knew before. We found that the redshift of the galaxy is 0.095. Then, we calculated its recessional velocity to be 28480 $km/s$, meaning that it is moving away from us at this speed. Finally, by calculating it's proper distance, we found that it is at 420.932 $Mpc$, or 1.373 giga light years, away from us.
`;export{e as default};
