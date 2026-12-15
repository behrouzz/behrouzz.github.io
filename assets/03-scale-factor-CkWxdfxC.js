const e=`---
title: How to calculate the scale factor
summary: Theory and implementation.
---

## What is the scale factor?

One of the most important characteristics of a universe is its scale factor. Scale factor is a dimensionless function of time. Imagine the current distance between two points to be $L$. If the universe is expanding, this value will be increased in the future. At a given moment in the future, for example, the distance between these two points will be $1.5 \\times L$. We can say that the scale factor at this moment is 1.5, which means that these points have gone away from each other 1.5 time relative to our epoch. Similarly, if their distance at given moment in the past was $0.7 \\times L$, it means that the scale factor at that moment was 0.7, and so on. The scale factor at our epoch is 1.

The scale factor is a function of time and it is essential to know how to calculate it. To do most of the calculations in cosmology, we need scale factor. For example, to find the *proper distance* of a galaxy, you have to know the scale factor. We will use these kinds of calculations in others posts, but for now, we are going to show how to calculate the scale factor.

## Theoretical background

The [Friedmann equation](https://en.wikipedia.org/wiki/Friedmann_equations) for a universe consisting of radiation, matter and dark energy can be written in the following form:

$$
\\frac{H^2}{H_{0}^2}=\\frac{\\Omega _{r,0}}{a^{4}}+\\frac{\\Omega _{m,0}}{a^{3}}+\\Omega _{\\Lambda,0}+\\frac{1-\\Omega _{0}}{a^{2}}
$$

In this equation, $a$ is the scale factor as a function of time; $H$ is the Hubble parameter which is a function of time, and $H_{0}$ is the Hubble constant - the Hubble parameter in our time. The relation between Hubble parameter and scale factor is simply $H=\\dot{a}/a$.

At the right side of the equation, $\\Omega _{r,0}$, $\\Omega _{m,0}$ and $\\Omega _{\\Lambda,0}$ are density parameters of radiation, matter and dark energy in our epoch. The total density parameter $\\Omega _{0}$ is defined as:

$$
\\Omega _{0} = \\Omega _{r,0} + \\Omega _{m,0} + \\Omega _{\\Lambda,0}
$$

For a flat universe $\\Omega _{0}=1$. Rearranging the equation, we find time $t$ as a function of scale factor $a$ as follow:

$$
\\int_{0}^{a}\\frac{\\mathrm{d} a}{\\sqrt{\\frac{\\Omega _{r,0}}{a^{2}}+\\frac{\\Omega _{m,0}}{a}+a^{2}\\Omega _{\\Lambda,0}}}=H_{0}t
$$

This equation gives us $t$ in terms of $a$. But we need $a$ as a function of $t$. Unfortunately, this integral can not be solved mathematically. Here, we are going to solve it numerically.

Befor solving the equation, we need to know the values of $\\Omega _{r,0}$, $\\Omega _{m,0}$ and $\\Omega _{\\Lambda,0}$. According to [Planck Mission final results](https://en.wikipedia.org/wiki/Planck_\\(spacecraft\\)#2018_final_data_release), released in 2018, we know:

$$
H_{0} = 67.66 : \\frac{km/s}{Mpc}
$$

$$
\\Omega _{photon,0} = 5.40202 \\times 10^{-5}
$$

$$
\\Omega _{neutrino,0} = 0.00144
$$

$$
\\Omega _{baryon,0} = 0.04897
$$

$$
\\Omega _{non-baryon,0} = 0.26069
$$

$$
\\Omega _{\\Lambda,0} = 0.68885
$$

Density parameter of radiation is the sum of density parameters of photos and neutrinos:

$$
\\Omega _{r,0} = \\Omega _{photon,0} + \\Omega _{neutrino,0}
$$

$$
= 5.40202 \\times 10^{-5} + 0.00144
$$

$$
= 0.00149
$$

Density parameter of matter is the sum of density parameters of baryonic matter and non-baryonic (dark) matter:

$$
\\Omega _{m,0} = \\Omega _{baryon,0} + \\Omega _{non-baryon,0}
$$

$$
= 0.04897 + 0.26069
$$

$$
= 0.30966
$$

By adding up density parameters of radiation, matter and dark energy, we can find the total density parameter:

$$
\\Omega _{0} = \\Omega _{r,0} + \\Omega _{m,0} + \\Omega _{\\Lambda,0}
$$

$$
= 0.00149 + 0.30966 + 0.68885 = 1
$$

Since $\\Omega_{0}=1$ we can say that our universe is flat.

## How to implement?

Now that we know the necessary data and formula, we're going to use them to calculate scale factor as function of time. We divide the process of calculation in five steps:

**step 1:** First, we have to import necessary libraries and define the input values.

**step 2:** Then, we take a range of evenly spaced numbers to represent $a$. In order to do this, we use the \`np.linspace\` function which defines a range of numbers. Let's say we want to define 5000 numbers between 0 to 3, as the scale factor. Instead of 0, we'll use a number close to zero, such as $10^{-10}$, to prevent the *division by zero* error.

**step 3:** In order to calculate $t$, we should first calculate the expression in the integral. Since it is a function of $a$, we have to define a function. Let's call it \`expr\`. Then we'll use \`integrate\` from *scipy* to calculate $t$.

**step 4:** Now, we have a range of points for $a$ and the corresponding points for $t$. But we need the relation between $a$ and $t$ as a function, not as ranges of points. To find $a$ as function of $t$, a good method would be to use polynomial fit. We use \`np.polyfit\` and \`np.poly1d\` functions from *numpy* for this reason. We should pass our desired *degree of the fitting polynomial* to \`np.polyfit\`. Let's give it 9. You can increase this number, but you'll have to wait more! After calculating polynomial coefficients, we pass them to \`np.poly1d\` to create a *one-dimensional polynomial class*, which behaves like a function. We have now $a$ as a *one-dimensional polynomial class* which is our final function. We can print it easily with \`print\` to see the full expression, or we can pass it a time (in billion years since the Big Bang) to find the corresponding scale factor. For instance, if you pass it the current age of the universe (13.8) you should get 1.

**step 5**: Using \`np.linspace\` we define a new range to represent the time, between 0 and 30, in billion years from the Big Bang. Then we use our calculated polynomial instance to find the corresponding scale factors for each point in the time range. one advantage of using \`np.poly1d\` class is that we can simply use its \`deriv\` method to calculate the derivative of this polynomial. It is important to have the derivative of the scale factor.

\`\`\`python
# ===== STEP 1 =====

import numpy as np
import scipy.integrate as integrate

# Hubbble contant ((km/s) / Mpc)
H0 = 67.66

# Hubbble contant convert to (1 / Gyr)
H0 = H0 * 0.00102271

# Density parameter of radiation
Or0 = 0.0014936944554559174

# Density parameter of matter
Om0 = 0.30966

# Density parameter of dark energy
Ode0 = 0.6888463055445441

# ===== STEP 2 =====

# scale factor as range of numbers from 0 to 3
a = np.linspace(1e-10, 3, 5000)

# ===== STEP 3 =====

# Calculate the term in the integral
expr = lambda a: 1 / np.sqrt(Or0/a**2 + Om0/a + Ode0*a**2)

# Calculate t
t = np.array([integrate.quad(expr, 0, i)[0]/H0 for i in a])

# ===== STEP 4 =====

# Polynomial coefficients
coefs = np.polyfit(t, a, 9)

# scale_factor as one-dimensional polynomial class
scale_factor = np.poly1d(coefs)

# print scale_factor polynomial
print(scale_factor)

# ===== STEP 5 =====

# Define time range
t = np.linspace(1e-10, 30)

# Calculate scale factor
a = scale_factor(t)
\`\`\`

The scale factor $a$ calculated in the above code, is the following polynomial expression:

$$
a = 7.209 \\times 10^{-12} t^{9} - 1.113\\times 10^{-9} t^{8} + 7.29\\times 10^{-8} t^{7}
$$

$$
- 2.64\\times 10^{-6} t^{6} + 5.776\\times 10^{-5} t^{5} - 0.0007852 t^{4}
$$

$$
+ 0.006647 t^{3} - 0.03411 t^{2} + 0.1594 t + 0.02016
$$

I have already implemented these calculations in the \`cosmology\` module of [hypatie](https://pypi.org/project/hypatie/) python package. You can use the \`CosModel\` class of this module to create your own model of the universe, or you can use the \`Planck18\` class to create a model based on values from the Planck 2018 data release. Once you have created your cosmological model, you can simply use \`scale_factor()\` method to create the scale factor function.

The following script does exactly the same calculations as above, using [hypatie](https://pypi.org/project/hypatie/) python package. Then, it plots the scale factor and its first derivative.

\`\`\`python
from hypatie import Planck18
import matplotlib.pyplot as plt
import numpy as np

# Create the cosmological model
cosmo = Planck18()

# Scale factor function
sf = cosmo.scale_factor()

# Range of time
t = np.linspace(1e-10, 30)

# Plotting
fig, ax = plt.subplots(2,1, figsize=(8,12))

ax[0].plot(t, sf(t))
ax[1].plot(t, sf.deriv(1)(t))

ax[0].set_xlabel('Time since Big Bang (Billion Years)')
ax[0].set_ylabel('Scale Factor')
ax[0].grid()

ax[1].set_xlabel('Time since Big Bang (Billion Years)')
ax[1].set_ylabel('Derivative of scale factor')
ax[1].grid()

plt.show()
\`\`\`

By looking at both charts, we can see that the scale factor has always been increasing since the Big Bang and it will continue to increase.

Although the derivative of scale factor has always been positive, but it decreased rapidly when the universe was very young. Then, a few billion years after that, the slope of the derivative (second derivative of scale factor) approaches to zero. At a moment about eight billion years after the Big Bang, the derivative of scale factor begins to increase. So, we can distinguish three stages in the expanding life of the universe.

In the early stage of the universe, the energy density of *radiation* was significant. Then, energy density of *matter* dominates gradually and the decrease in the derivative chart approaches to zero. After this moment, energy density of the *dark energy* starts to dominate over the other components. Since then, the expansion rate is increasing and as you can see in the second chart, the second derivative of scale factor will continue to increase infinitely.
`;export{e as default};
