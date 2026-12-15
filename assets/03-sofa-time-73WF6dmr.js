const e=`---
title: Time scale and calendar tools
summary: Julian dates, leap seconds and the seven time scales.
---

Time is the first thing you need in almost every astronomical calculation, and it is also one of the easiest things to get wrong. Astronomers use several different *time scales*, and the difference between them can be tens of seconds. Using the wrong one can move a planet by many arcseconds in the sky. This chapter explains the time scales supported by SOFA and shows how to convert between them with \`pyerfa\`. (The \`Time\` class of [astropy](/astronomy/tutorial/time) does the same job and uses these same functions behind the scenes. Here we work with them directly, so that you can see what happens at each step.)

The SOFA time and date functions can be grouped like this:

-   **Calendar and Julian date:** \`cal2jd\`, \`jd2cal\`, \`jdcalf\`, \`dtf2d\`, \`d2dtf\`
-   **Hours, minutes, seconds:** \`tf2d\`, \`d2tf\`
-   **Epochs:** \`epb\`, \`epb2jd\`, \`epj\`, \`epj2jd\`
-   **Time scale conversions:** \`utctai\`, \`taiutc\`, \`utcut1\`, \`ut1utc\`, \`taiut1\`, \`ut1tai\`, \`ttut1\`, \`ut1tt\`, \`taitt\`, \`tttai\`, \`tttcg\`, \`tcgtt\`, \`tttdb\`, \`tdbtt\`, \`tdbtcb\`, \`tcbtdb\`
-   **Supporting functions:** \`dat\` (leap seconds) and \`dtdb\` (the difference TDB−TT)

## A first example: UTC to TT

The most common job is to take a time written in one scale and express it in another. It always takes three steps:

1.  Encode the date and time into SOFA's internal format with \`dtf2d\`.
2.  Call the conversion functions that lead from the first scale to the second one.
3.  Decode the result back into a readable date with \`d2dtf\`.

Let us convert 2010 July 24, 11:18:07.318 UTC to Terrestrial Time (TT). There is no direct UTC→TT function: we go through TAI.

\`\`\`python
import numpy as np
import erfa

# step 1: encode (the scale name tells SOFA how to treat leap seconds)
utc1, utc2 = erfa.dtf2d("UTC", 2010, 7, 24, 11, 18, 7.318)

# step 2: UTC -> TAI -> TT
tai1, tai2 = erfa.utctai(utc1, utc2)
tt1, tt2 = erfa.taitt(tai1, tai2)

# step 3: decode, rounding to 3 decimals of a second
iy, im, id, hmsf = erfa.d2dtf("TT", 3, tt1, tt2)
print(f"{iy}/{im:02d}/{id:02d} {hmsf['h']}:{hmsf['m']:02d}:{hmsf['s']:02d}.{hmsf['f']:03d}")
\`\`\`

\`\`\`text
2010/07/24 11:19:13.502
\`\`\`

The TT is 1 minute and 6.184 seconds ahead of UTC on that date: 34 seconds of leap seconds (the difference TAI−UTC) plus the fixed 32.184 seconds between TT and TAI.

Since we will format many times in this chapter, let us define a small helper function. It converts a two-part Julian date into text, for any time scale:

\`\`\`python
def show(scale, d1, d2, ndp=3):
    """Format a two-part Julian date as 'YYYY/MM/DD hh:mm:ss.fff'."""
    y, m, d, t = erfa.d2dtf(scale, ndp, d1, d2)
    return f"{y:04d}/{m:02d}/{d:02d} {t['h']:02d}:{t['m']:02d}:{t['s']:02d}.{t['f']:0{ndp}d}"

print(show("TT", tt1, tt2))
\`\`\`

\`\`\`text
2010/07/24 11:19:13.502
\`\`\`

**Important:** SOFA recognizes UTC only when the scale name is written in capital letters, \`"UTC"\`. Any other name (even \`"utc"\`) is handled like a smooth time scale without leap seconds, which gives wrong results near a leap second. To be safe, write all scale names in capitals.

## Hours, minutes and seconds

A time of day can be written as \`hh:mm:ss\` or as a fraction of a day. The function \`tf2d\` converts the first form to the second and \`d2tf\` does the opposite. Here we convert 23:05:11.630799 to a fraction of a day, subtract six hours (a quarter of a day), and write the result back in hours, minutes and seconds with a resolution of one millisecond:

\`\`\`python
f = erfa.tf2d("+", 23, 5, 11.630799)
print(f"{f:.12f}")

f = f - 0.25            # six hours earlier
sign, t = erfa.d2tf(3, f)
print(f"{t['h']:02d}:{t['m']:02d}:{t['s']:02d}.{t['f']:03d}")
\`\`\`

\`\`\`text
0.961940171285
17:05:11.631
\`\`\`

## Calendar dates and Julian dates

The familiar *Gregorian calendar* is built to follow the tropical year (the cycle of the seasons), which lasts about 365.2422 days. It adds a leap day every four years, except in century years that are not divisible by 400. So 2000 was a leap year, but 2100 will not be. Its predecessor, the *Julian calendar*, simply added a leap day every four years, giving an average year of 365.25 days. Astronomers still use this value: a *Julian year* has exactly 365.25 days and a *Julian century* has 36525 days.

A calendar date is inconvenient for calculations, because months have different lengths. What we want is a continuous count of days. The *Julian Date* (JD) is exactly that: the number of days (with a decimal fraction) since noon on 1 January 4713 BC. For example, JD 2449443.5 is midnight at the start of 1994 April 1. Because JD numbers are long, people often use the *Modified Julian Date*:

$$
MJD = JD - 2400000.5
$$

so that 1994 April 1 begins at MJD 49443.0.

### Why SOFA uses two numbers

A double-precision number has about 16 significant digits. A JD such as 2459293.9008217594 already uses 7 digits for the day count, so only 9 are left for the fraction of the day, which is about 0.1 milliseconds. To keep full precision, SOFA always stores a Julian Date as **two numbers whose sum is the JD**. You choose how to split it. If precision is not critical, you can put everything in one number and set the other to zero. A good split is \`2400000.5\` and the MJD, because then the second number is small and keeps all its precision. The SOFA functions are careful never to add the two parts together early.

The function \`cal2jd\` gives the (two-part) JD of the start of a Gregorian date, \`jd2cal\` breaks a JD into year, month, day and a fraction of the day, and \`jdcalf\` does the same but rounds to a chosen number of decimals and returns the fraction as an integer, ready to print. Let us try a date and time that is close to the end of a month, which is a good test for rounding:

\`\`\`python
iy, im, id = 2008, 2, 29
ihour, imin, sec = 23, 59, 59.9
print(f"{iy}/{im:02d}/{id:02d} {ihour}:{imin}:{sec}")

# two-part JD: the date at midnight, plus the fraction of the day
d1, d2 = erfa.cal2jd(iy, im, id)
d2 += erfa.tf2d("+", ihour, imin, sec)
print(f"{d1:.1f} + {d2:.6f} = {d1 + d2:.6f}")

# back to a calendar date plus a fraction of the day
y, m, d, fd = erfa.jd2cal(d1, d2)
print(f"{y}/{m:02d}/{d + fd:09.6f}")

# rounded to 0.001 day
y, m, d, f = erfa.jdcalf(3, d1, d2)
print(f"{y}/{m:02d}/{d:02d}.{f:03d}")
\`\`\`

\`\`\`text
2008/02/29 23:59:59.9
2400000.5 + 54525.999999 = 2454526.499999
2008/02/29.999999
2008/03/01.000
\`\`\`

The last line shows the value of \`jdcalf\`: rounding 29.999999 to three decimals correctly moves the date to March 1st.

## Besselian and Julian epochs

Sometimes a date is written as a fractional year such as "2009.93". This is called an *epoch*. There are two kinds. The old *Besselian epoch* uses the tropical year as its unit and was used for catalogs before 1984, for example B1950.0. The modern *Julian epoch* uses the Julian year of exactly 365.25 days. Julian epoch J2000.0 is defined as 2000 January 1.5, which is JD 2451545.0 (MJD 51544.5). Without a letter, an epoch before 1984.0 is understood to be Besselian and later epochs are Julian. The four functions \`epb\`, \`epb2jd\`, \`epj\` and \`epj2jd\` convert between JD and epochs:

\`\`\`python
jd = 2457073.05631
print(f"JD            {jd:.5f}")

eb = erfa.epb(0.0, jd)                  # JD (two parts) -> Besselian epoch
print(f"Besselian     B{eb:.10f}")
b1, b2 = erfa.epb2jd(eb)                # and back
print(f"back to JD    {b1 + b2:.9f}")

ej = erfa.epj(0.0, jd)                  # JD -> Julian epoch
print(f"Julian        J{ej:.10f}")
j1, j2 = erfa.epj2jd(ej)
print(f"back to JD    {j1 + j2:.9f}")
\`\`\`

\`\`\`text
JD            2457073.05631
Besselian     B2015.1365941021
back to JD    2457073.056310000
Julian        J2015.1349933196
back to JD    2457073.056310000
\`\`\`

## The time scales

Why do astronomers need so many time scales? There are three reasons. First, they must still study the phenomena behind old time scales, mainly the rotation of the Earth and the motion of the planets. Second, every time a new scale was introduced it was made continuous with the old one, so the old offsets are still there. Third, the place of the clock matters: a clock on the Earth's surface, one at the Earth's centre and one far from the Sun do not run at the same rate, according to general relativity.

SOFA supports seven time scales:

| Scale | Name | What it is used for |
| --- | --- | --- |
| TAI | International Atomic Time | The basic time standard. It counts SI seconds continuously from a network of atomic clocks. It has no leap seconds. |
| UTC | Coordinated Universal Time | Civil time. It runs at the same rate as TAI but is kept close to the Earth's rotation by inserting leap seconds. Good for record keeping, almost never for calculation. |
| UT1 | Universal Time | Measures the rotation angle of the Earth. Needed whenever you point a telescope or compute where a star is in the local sky. |
| TT | Terrestrial Time | A smooth time for the Earth's surface (the successor of Ephemeris Time). Used to look up planet positions and in precession and nutation. |
| TCG | Geocentric Coordinate Time | Coordinate time for calculations centered on the Earth (theoretical work). |
| TCB | Barycentric Coordinate Time | Coordinate time for calculations in the whole solar system (theoretical work). |
| TDB | Barycentric Dynamical Time | A rescaled version of TCB that stays close to TT. Used for precise ephemerides and pulsar timing. |

Some names you may meet are not in this list. *GMT* is obsolete (it can mean UTC or UT1), *ET* and *TDT* are old names that were replaced by TT or TDB, and *GPS time* is simply TAI minus 19 seconds. *Sidereal time* is an angle rather than a time, and we will meet it in the next chapter.

**A very common mistake** is to think that there is only one precise time, UTC, which fits everything. In fact telescope pointing needs UT1, the position of a planet needs TT or TDB, and UTC is almost never the right choice for a calculation.

### TAI: atomic time

The SI second is defined by the radiation of the caesium 133 atom (9,192,631,770 periods). It was chosen to match the length of the solar day in the 19th century. TAI is produced by averaging more than 400 atomic clocks all over the world. It is continuous: it never jumps. This is why it is the best choice for any computation that must work across a leap second, such as the interval between two events.

### UT1 and UTC: solar time

UT1 is the modern version of "mean solar time". It is really an *angle* (the rotation angle of the Earth), not a time in the physics sense. The Earth's rotation is irregular and is slowing down, so a UT1 second is not exactly an SI second. UTC is a compromise: it ticks like TAI but is adjusted from time to time to keep within 0.9 seconds of UT1. Since 1972 the adjustment is done by inserting a whole second, called a *leap second*, usually at the end of June or December.

The difference **UT1−UTC** cannot be predicted well. It comes from observations (mainly VLBI) and is published by the IERS; it changes by 1 to 2 milliseconds per day. To get UT1 from UTC you must look the value up and add it. (See also the page about [Earth Orientation Parameters](/astronomy/tutorial/eop).)

### Leap seconds

Look at what happened at the end of 2008. The UTC clock showed a 61st second, 23:59:60, and TAI went on without any problem:

\`\`\`python
leap = [(2008, 12, 31, 23, 59, 58.0),
        (2008, 12, 31, 23, 59, 59.0),
        (2008, 12, 31, 23, 59, 60.0),     # the leap second
        (2009,  1,  1,  0,  0,  0.0),
        (2009,  1,  1,  0,  0,  1.0)]

for t in leap:
    u1, u2 = erfa.dtf2d("UTC", *t)
    a1, a2 = erfa.utctai(u1, u2)
    print("UTC", show("UTC", u1, u2, 0), "  TAI", show("TAI", a1, a2, 0))
\`\`\`

\`\`\`text
UTC 2008/12/31 23:59:58.0   TAI 2009/01/01 00:00:31.0
UTC 2008/12/31 23:59:59.0   TAI 2009/01/01 00:00:32.0
UTC 2008/12/31 23:59:60.0   TAI 2009/01/01 00:00:33.0
UTC 2009/01/01 00:00:00.0   TAI 2009/01/01 00:00:34.0
UTC 2009/01/01 00:00:01.0   TAI 2009/01/01 00:00:35.0
\`\`\`

The UTC column repeats a minute with 61 seconds, while TAI counts 31, 32, 33, 34, 35 without a break. Before the leap second TAI−UTC was 33 s and after it, 34 s.

Because of leap seconds, **UTC must never be stored as an ordinary Julian date**. On the day with the leap second, the same JD range would belong to two different seconds, and the difference between two JDs would no longer be the real time interval. SOFA solves this by a trick: for UTC, \`dtf2d\` and \`d2dtf\` treat a day that ends with a leap second as 86401 seconds long. The pair of numbers you get for UTC is therefore *not* a real JD. Look:

\`\`\`python
# the leap second at the end of 1994 June 30, and the first second of July 1
for t in [(1994, 6, 30, 23, 59, 60.0), (1994, 7, 1, 0, 0, 0.0)]:
    d1, d2 = erfa.dtf2d("UTC", *t)
    print(f"{d1:.1f} + {d2:.8f}")
\`\`\`

\`\`\`text
2449533.5 + 0.99998843
2449534.5 + 0.00000000
\`\`\`

The fraction of the leap second is 86400/86401, so they are different numbers, as they should be. The rule is: always use \`dtf2d\` and \`d2dtf\` to encode and decode UTC, and do not use these numbers for anything else.

### TT and the "Delta T"

Terrestrial Time is tied to TAI by a fixed offset:

$$
TT = TAI + 32.184\\ \\mathrm{s}
$$

The strange number 32.184 s preserves continuity with the old Ephemeris Time. To get TT from UTC you need the leap seconds too:

$$
TT - UTC = 32.184\\ \\mathrm{s} + (TAI - UTC)
$$

The difference between TT and UT1 is called $\\Delta T$:

$$
\\Delta T = TT - UT1 = 32.184\\ \\mathrm{s} + (TAI - UTC) - (UT1 - UTC)
$$

It measures how far the Earth's rotation is behind an ideal clock. It is large for ancient dates (the Earth was spinning faster) and it is needed to interpret historical eclipse observations. SOFA does not include a model for the past, but it can convert between UT1 and TT if you give it a value of $\\Delta T$.

### TCG, TCB and TDB

TCG and TCB are *coordinate times* that come from general relativity. TCG is the time coordinate of the Geocentric Celestial Reference System, and TCB is the time coordinate of the Barycentric one. A clock at the Earth's surface runs slower than a clock far from the Earth's gravity and motion, so TCG runs faster than TT by a tiny constant factor:

$$
TCG = TT + L_G\\,(JD_{TT} - 2443144.5003725),\\qquad L_G = 6.969290134\\times10^{-10}
$$

This amounts to about 2.2 seconds per century. TCB runs even faster, because it also ignores the gravity and the orbital speed of the Earth around the Sun: it gains on TT by nearly half a second per year.

TDB is a TCB that has been linearly rescaled to stop its drift, so that it stays within about 2 ms of TT forever. The remaining difference TDB−TT is a small, almost periodic term. Its main part is a yearly oscillation of amplitude 1.7 ms, caused by the Earth's orbit. For many applications we can ignore it and use TT instead of TDB. For millisecond pulsar timing, we cannot.

**Warning:** when you need a planet position from a solar system ephemeris, use TT (or TDB), not UTC. With UTC the time is wrong by more than a minute, and the planet is misplaced accordingly.

## The conversion functions

Every SOFA function links two *neighbouring* time scales. To go from one scale to a far one, you chain the functions. The following table lists all sixteen. Some conversions need an extra number that SOFA cannot know by itself:

| From → To | Function | Extra input |
| --- | --- | --- |
| UTC → TAI | \`utctai(utc1, utc2)\` | (none; uses leap seconds) |
| TAI → UTC | \`taiutc(tai1, tai2)\` | (none) |
| UTC → UT1 | \`utcut1(utc1, utc2, dut1)\` | \`dut1\` = UT1−UTC in seconds, from IERS |
| UT1 → UTC | \`ut1utc(ut11, ut12, dut1)\` | \`dut1\` |
| TAI → UT1 | \`taiut1(tai1, tai2, dta)\` | \`dta\` = UT1−TAI in seconds |
| UT1 → TAI | \`ut1tai(ut11, ut12, dta)\` | \`dta\` |
| TT → UT1 | \`ttut1(tt1, tt2, dt)\` | \`dt\` = TT−UT1 (ΔT) in seconds |
| UT1 → TT | \`ut1tt(ut11, ut12, dt)\` | \`dt\` |
| TAI → TT | \`taitt(tai1, tai2)\` | (none; fixed 32.184 s) |
| TT → TAI | \`tttai(tt1, tt2)\` | (none) |
| TT → TCG | \`tttcg(tt1, tt2)\` | (none; linear) |
| TCG → TT | \`tcgtt(tcg1, tcg2)\` | (none) |
| TT → TDB | \`tttdb(tt1, tt2, dtr)\` | \`dtr\` = TDB−TT in seconds (use \`dtdb\`) |
| TDB → TT | \`tdbtt(tdb1, tdb2, dtr)\` | \`dtr\` |
| TDB → TCB | \`tdbtcb(tdb1, tdb2)\` | (none; linear) |
| TCB → TDB | \`tcbtdb(tcb1, tcb2)\` | (none) |

The scales form a chain like this, and the route from one to another follows the arrows (for example UTC → TAI → TT → TDB):

\`\`\`text
UT1 <--> UTC <--> TAI <--> TT <--> TCG
 ^                     ^
 |                     +--> TDB <--> TCB
 +---------------------+  (UT1 also connects directly to TAI and TT)
\`\`\`

Why is there no single function that converts any time scale to any other? Because the extra quantities (UT1−UTC, ΔT, TDB−TT) come from observations or models, and a general function would force you to supply all of them every time, even when they are not needed. By chaining the small functions you supply only what the route needs, and you also get all the intermediate results.

### Example: TAI to UTC in the middle of a leap second

The next example takes 33.7 s after the start of 2009 January 1 in TAI and converts it to UTC. That moment is 33.7 seconds after midnight in TAI, and since TAI is 33 seconds ahead of UTC until the leap second ends, the answer falls inside the leap second:

\`\`\`python
a1, a2 = erfa.dtf2d("TAI", 2009, 1, 1, 0, 0, 33.7)
print("TAI", show("TAI", a1, a2))

u1, u2 = erfa.taiutc(a1, a2)
print("UTC", show("UTC", u1, u2))
\`\`\`

\`\`\`text
TAI 2009/01/01 00:00:33.700
UTC 2008/12/31 23:59:60.700
\`\`\`

### The function dat: leap seconds

The leap second table is hidden inside the function \`dat\`, which returns TAI−UTC in seconds for a given UTC date (year, month, day and fraction of the day):

\`\`\`python
print(erfa.dat(2009, 2, 13, 0.0))
print(erfa.dat(2008, 12, 31, 0.5), erfa.dat(2009, 1, 1, 0.5))
\`\`\`

\`\`\`text
34.0
33.0 34.0
\`\`\`

Keep in mind that a leap second table is never complete: the future announcements are not yet known. The table is part of the compiled C library, so a library that was built before the latest leap second does not know it. For dates in the future, or before 1960 (when UTC did not exist), \`dat\` gives a warning: the value is probably not right. In \`pyerfa\` this arrives as an \`ErfaWarning\` and you can catch it. For serious operational systems it is better to maintain your own table (this is what astropy does, by downloading data from the IERS).

\`\`\`python
import warnings

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    value = erfa.dat(2045, 1, 1, 0.0)
print(value)
print(caught[0].message)
\`\`\`

\`\`\`text
37.0
ERFA function "dat" yielded 1 of "dubious year (Note 1)"
\`\`\`

## The extra quantities

### UT1−UTC

You must read it from an IERS table (the file *EOP C04* or the Bulletin A/B) for the date you need. In the cookbook, the value for 2006 January 15 is +0.3341 s. Thanks to the leap seconds, the value is always kept within ±0.9 seconds.

### UT1−TAI and TT−UT1

You can obtain them from UT1−UTC and the leap seconds:

$$
UT1 - TAI = (UT1 - UTC) - (TAI - UTC)
$$

$$
\\Delta T = TT - UT1 = 32.184\\ \\mathrm{s} + (TAI - UTC) - (UT1 - UTC)
$$

 For dates in the past, a value of $\\Delta T$ has to come from a table, such as the one in the Astronomical Almanac, or from an empirical model.

### TDB−TT

This depends on the planetary ephemeris, so the user has to choose the way to compute it. The function \`dtdb\` evaluates a detailed series (almost 800 terms) which is accurate to a few nanoseconds. Its inputs are the time (TT will do), the fraction of the day in UT1, and the observer's position: east longitude, and two distances (in km) from the Earth's rotation axis and from the equatorial plane. If an error of 2 microseconds is acceptable, you can use zeros for the last three arguments to get the value for an observer at the Earth's centre.

If 50 microseconds are enough and the year is between 1980 and 2100, you can use this simple formula, where $g$ is approximately the mean anomaly of the Earth in radians:

$$
TDB \\approx TT + 0.001657\\ \\sin g,\\qquad g = 6.24 + 0.017202\\,(JD_{TT} - 2451545)
$$

## A complete example

An observer is at latitude +19° 28' 52.5" and longitude 155° 55' 59.6" west, at sea level. On 2006 January 15 at 21:24:37.5 UTC she wants to know the time in all the supported time scales. We have to do several things:

1.  Compute the observer's position in the form that \`dtdb\` needs (distances from the rotation axis and the equatorial plane). For this we convert the geodetic coordinates to geocentric Cartesian ones with \`gd2gc\`; the first argument \`1\` chooses the WGS84 ellipsoid.
2.  Encode the UTC and convert it to UT1 (with UT1−UTC = 0.3341 s), TAI, TT and TCG.
3.  Compute TDB−TT with \`dtdb\`, and obtain TDB and TCB.

\`\`\`python
# --- observer (WGS84) --------------------------------------------------
elon = erfa.af2a("-", 155, 55, 59.6)       # east longitude is negative here (west)
phi  = erfa.af2a("+", 19, 28, 52.5)        # latitude
hm   = 0.0                                 # height above the ellipsoid (m)

xyz = erfa.gd2gc(1, elon, phi, hm)         # geocentric position in meters
u = np.hypot(xyz[0], xyz[1])               # distance from the rotation axis (m)
v = xyz[2]                                 # distance from the equatorial plane (m)

# --- times ---------------------------------------------------------------
utc1, utc2 = erfa.dtf2d("UTC", 2006, 1, 15, 21, 24, 37.5)

dut = 0.3341                               # UT1-UTC in seconds (from IERS)
ut11, ut12 = erfa.utcut1(utc1, utc2, dut)

# fraction of the day (0..1) in UT1, needed by dtdb
ut = (np.fmod(ut11, 1.0) + np.fmod(ut12, 1.0)) % 1.0 + 0.5

tai1, tai2 = erfa.utctai(utc1, utc2)
tt1, tt2   = erfa.taitt(tai1, tai2)
tcg1, tcg2 = erfa.tttcg(tt1, tt2)

# TDB-TT (TT is used instead of TDB as the argument, which makes no real difference)
dtr = erfa.dtdb(tt1, tt2, ut, elon, u / 1e3, v / 1e3)    # distances in km
tdb1, tdb2 = erfa.tttdb(tt1, tt2, dtr)
tcb1, tcb2 = erfa.tdbtcb(tdb1, tdb2)

# --- report --------------------------------------------------------------
for name, (a, b) in [("UTC", (utc1, utc2)), ("UT1", (ut11, ut12)), ("TAI", (tai1, tai2)),
                     ("TT",  (tt1, tt2)),   ("TCG", (tcg1, tcg2)), ("TDB", (tdb1, tdb2)),
                     ("TCB", (tcb1, tcb2))]:
    print(f"{name:3s}", show(name, a, b, 6))
\`\`\`

\`\`\`text
UTC 2006/01/15 21:24:37.500000
UT1 2006/01/15 21:24:37.834100
TAI 2006/01/15 21:25:10.500000
TT  2006/01/15 21:25:42.684000
TCG 2006/01/15 21:25:43.322690
TDB 2006/01/15 21:25:42.684373
TCB 2006/01/15 21:25:56.893952
\`\`\`

Each of these answers has its own purpose:

-   **UT1** is the one for pointing a telescope.
-   **TT** is for looking up a planet's position in an ephemeris.
-   **TDB** is for interpreting pulsar observations.
-   **TAI** is for measuring long intervals between events, and makes a program safe against leap seconds.
-   **TCG** and **TCB** are for specialized relativistic work.
-   **UTC** is just for logging and conversion to local time.

Let us also see how large the quantity TDB−TT really is, and how well the simple formula works for this date:

\`\`\`python
g = 6.24 + 0.017202 * ((tt1 - 2451545.0) + tt2)
print(f"dtdb:      {dtr * 1000:.4f} ms")
print(f"simple:    {0.001657 * np.sin(g) * 1000:.4f} ms")
print(f"Delta T:   {32.184 + erfa.dat(2006, 1, 15, 0.0) - dut:.4f} s")
\`\`\`

\`\`\`text
dtdb:      0.3728 ms
simple:    0.3488 ms
Delta T:   64.8499 s
\`\`\`

The difference between the two formulas is about 25 microseconds, within the stated limit of 50 μs. The last line is the value of ΔT (TT−UT1) for that date, around 64.85 seconds.

## Summary

-   Always encode times with \`dtf2d\` and decode with \`d2dtf\`, especially for UTC.
-   SOFA stores a Julian date as two numbers to keep full precision.
-   Choose the right time scale: UT1 for the orientation of the Earth, TT (or TDB) for ephemerides, TAI for continuous intervals, UTC only for civil use.
-   Scales are connected by small functions that you chain. The ones that need an extra number (UT1−UTC, ΔT, TDB−TT) tell you so in their arguments.
-   The leap second table has to be kept up to date.
`;export{e as default};
