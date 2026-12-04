const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
const isValidGaId = Boolean(GA_ID && /^G-[A-Z0-9]+$/i.test(GA_ID));

/**
 * Google Analytics (gtag.js) — native tags in <head> so the snippet is present
 * in the initial HTML (View Source / Tag Assistant / GA install checks).
 */
export default function GoogleAnalytics() {
  if (!isValidGaId) return null;

  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
      <script
        id="google-analytics"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`,
        }}
      />
    </>
  );
}
