/* ============================================================
   SITE CONFIG — the one place to change the domain and profile.
   1. Replace SITE_URL with the real domain (no trailing slash).
   2. Also replace https://iamhussainsaeed.github.io/hussain-saeed-portfolio in index.html (canonical,
      Open Graph, JSON-LD), sitemap.xml and robots.txt — search engines
      read those files directly, so they cannot be set from JS alone.
   UPWORK_URL below is applied at runtime to every [data-upwork] link;
   the same URL is hard-coded in the HTML so links work without JS.
   ============================================================ */
window.SITE_CONFIG = {
  SITE_URL: "https://iamhussainsaeed.github.io/hussain-saeed-portfolio",
  UPWORK_URL: "https://www.upwork.com/freelancers/~01780378b1d362cf9e",
  SITE_NAME: "Hussain Saeed",
  PHONE: "+923494748627", // same number for calls and WhatsApp (wa.me/923494748627)
  LANG: "en" // a French version can key off the data-i18n attributes; see README.md
};
