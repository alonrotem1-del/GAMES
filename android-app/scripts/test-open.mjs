// The closed test on Google Play: while it runs, the store builds (the app, build-www.mjs --store, and the store web version
// /play/, build-web.mjs) open the whole game for every tester. Their store-flag.js then also sets window.ROBI_OPEN, and the game
// (robi/core.js, testOpen) treats the store build as the full game: nothing is saved for it, and Google Play Billing is never called.
// The family builds never get it.
// SET THIS TO false BEFORE THE PAID PUBLIC RELEASE: the free part, the locks and the purchase in the parents' zone come back as before.
export const TEST_OPEN = true;
