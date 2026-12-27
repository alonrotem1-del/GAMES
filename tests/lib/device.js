/* A phone or a tablet as a real one, for browser.newContext: a touch screen on a mobile browser, so the page's own viewport line counts. Without
   isMobile the line is ignored, and a tablet's screens were measured at a size no tablet shows them in (core.js fitScreen lays a tablet out
   about 600 px wide and lets the browser enlarge it).
   vp: the size the page gets; vp.screen: the whole screen, when the browser's bars take a part of it (an iPad in Safari) */
const touch = (vp, more) => ({ viewport:{ width:vp.width, height:vp.height }, screen:vp.screen || { width:vp.width, height:vp.height }, deviceScaleFactor:1, isMobile:true, hasTouch:true, ...more });
const IPAD = { width:820, height:1086, screen:{ width:820, height:1180 } };           // an iPad upright, in Safari with its bars
const IPAD_SMALL = { width:810, height:1010, screen:{ width:810, height:1080 } };     // a 10.2-inch one, with Safari's tab row too
const IPAD_SIDE = { width:1180, height:726, screen:{ width:1180, height:820 } };      // sideways: a landscape page, not enlarged
module.exports = { touch, IPAD, IPAD_SMALL, IPAD_SIDE };
