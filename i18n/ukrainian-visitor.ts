import { PUBLISHED_LOCALES } from "@/i18n/locales"
import { AUTO_LOCALE_PREFIX, LOCALE_COOKIE, UKRAINIAN_VISITOR_ATTRIBUTE } from "@/i18n/saved-locale"
import { TIMEZONE_MARKET_MAP } from "@/lib/timezone-markets"

/** The same table that picks the price country. The IP address is never used. */
export const UKRAINIAN_TIMEZONES = Object.keys(TIMEZONE_MARKET_MAP).filter(
  (timezone) => TIMEZONE_MARKET_MAP[timezone] === "UA",
)

/**
 * Runs in the document head, before the first paint. For a visitor in Ukraine
 * without a saved language it opens /uk instead of the entry page and marks
 * `<html>`, which reveals `UkrainianVersionLink` on inner pages.
 *
 * The entry page is `/`, or the page the server sent the visitor to from `/` by
 * browser language (the `auto-` mark). `/ru` opened directly has no mark, and `/`
 * reached through `/en` has a redirect behind it, so both stay. A click from the
 * site itself stays too: with cookies blocked it is the only trace of a choice.
 */
export const ukrainianVisitorInlineScript = `(function(){try{
var root=document.documentElement,match=/(?:^|;\\s*)${LOCALE_COOKIE}=([^;]*)/.exec(document.cookie),saved=match?match[1]:"";
var auto=saved.indexOf("${AUTO_LOCALE_PREFIX}")===0;
if(auto)document.cookie="${LOCALE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax";
if(${JSON.stringify(PUBLISHED_LOCALES)}.indexOf(saved)>=0)return;
if(${JSON.stringify(UKRAINIAN_TIMEZONES)}.indexOf(Intl.DateTimeFormat().resolvedOptions().timeZone)<0)return;
root.setAttribute("${UKRAINIAN_VISITOR_ATTRIBUTE}","");
var navigation=performance.getEntriesByType("navigation")[0],redirects=navigation?navigation.redirectCount:0;
var inside=(document.referrer+"/").indexOf(location.origin+"/")===0;
var entry=location.pathname==="/"?!inside&&redirects===0:auto&&redirects<2&&location.pathname==="/"+saved.slice(${AUTO_LOCALE_PREFIX.length});
if(!entry)return;
root.style.visibility="hidden";
setTimeout(function(){root.style.visibility=""},3000);
location.replace("/uk"+location.search+location.hash);
}catch(e){}})();`
