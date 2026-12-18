/**
 * The ONE Polaris web-components script this app loads.
 *
 * WHY IT EXISTS. From @shopify/shopify-app-react-router 4.0.0 the library's
 * default Polaris script is polaris-2.js, which restyles the whole admin UI.
 * This app is built against @shopify/polaris-types@1.0.1 and stays on 1.x, so
 * the URL is pinned here and every place that names a Polaris script uses it:
 * the `polarisUrl` option of `shopifyApp()` (the preload `Link` header on every
 * document response), the shell's AppProvider, and the bare script tags on the
 * error banner and the login page. The preload and the script tag must name
 * the same URL, or the browser fetches one file and runs another.
 * tests/polaris-pin.test.ts guards every home.
 *
 * WHY THIS MODULE IMPORTS NOTHING. Route components load it, so it ships into
 * the client bundle; a single import here would be inherited by every route
 * composing from it. Same split as `app/review-codes.ts`.
 */
export const POLARIS_URL = "https://cdn.shopify.com/shopifycloud/polaris-1.js";
