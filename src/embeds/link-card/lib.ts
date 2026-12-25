import { makeSafeGetter } from "@astro-community/astro-embed-utils";
import { selectAll, selectOne } from "css-select";
import type { AnyNode, Document, Element } from "domhandler";
import { getAttributeValue, textContent } from "domutils";
import { parseDocument } from "htmlparser2";

const safeGetHTML = makeSafeGetter<Document>(async (res) => parseDocument(await res.text()));
/** Helper to filter out insecure or non-absolute URLs. */
const urlOrNull = (url: string | null | undefined) =>
  url?.slice(0, 8) === "https://" ? url : null;

/**
 * Loads and parses an HTML page to return Open Graph metadata.
 * @param pageUrl URL to parse
 */
export async function parseOpenGraph(pageUrl: string) {
  const doc = await safeGetHTML(pageUrl);
  if (!doc) return;

  /** Get an attribute of the first element matching the selector. */
  const getAttr = (selector: string, attr: string) => {
    const el = selectOne<AnyNode, Element>(selector, doc);
    return (el && getAttributeValue(el, attr)) ?? null;
  };
  const getMetaProperty = (prop: string) =>
    getAttr(`meta[property=${JSON.stringify(prop)}]`, "content");
  const getMetaName = (name: string) => getAttr(`meta[name=${JSON.stringify(name)}]`, "content");

  const title = getMetaProperty("og:title") || textContent(selectAll("title", doc)) || null;
  const description = getMetaProperty("og:description") || getMetaName("description");
  const image = urlOrNull(
    getMetaProperty("og:image:secure_url") ||
      getMetaProperty("og:image:url") ||
      getMetaProperty("og:image"),
  );
  const imageAlt = getMetaProperty("og:image:alt");
  const video = urlOrNull(
    getMetaProperty("og:video:secure_url") ||
      getMetaProperty("og:video:url") ||
      getMetaProperty("og:video"),
  );
  const videoType = getMetaProperty("og:video:type");
  const url =
    urlOrNull(getMetaProperty("og:url") || getAttr("link[rel='canonical']", "href") || null) ||
    pageUrl;

  return { title, description, image, imageAlt, url, video, videoType };
}
