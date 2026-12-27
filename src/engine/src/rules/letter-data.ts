/**
 * First guesses: a hired carrier asks `hiredPercent` of a season of service at the going rate for each season of road; a
 * traveller already going that way `sidePercent` of that; a letter waits `hireAfter` seasons for a traveller before the
 * spy hires one; a carrier takes it all on delivery from a court it trusts `trustOnDelivery` in a hundred or more.
 * A carrier takes every letter waiting there for the same court. With nobody to carry them for `selfAfter` seasons, the
 * spy carries them home himself.
 */
export const LetterData = { hiredPercent: 50, sidePercent: 20, hireAfter: 1, selfAfter: 2, trustOnDelivery: 60, payLoyalty: 30 } as const;
