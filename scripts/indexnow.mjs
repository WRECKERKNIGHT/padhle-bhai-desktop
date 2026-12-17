const site = (process.env.SITE_URL || process.argv[2] || "https://padhle-bhai-three.vercel.app").replace(/\/$/, "");
const key = "1495af6f0d3844858cba00e36d48ec5a";
const endpoint = process.env.INDEXNOW_ENDPOINT || "https://api.indexnow.org/indexnow";
const origin = new URL(site).origin;
const host = new URL(site).host;
const sitemapUrl = `${origin}/sitemap.xml`;
const keyLocation = `${origin}/${key}.txt`;

const sitemapResponse = await fetch(sitemapUrl, {
  headers: { "user-agent": "PadhleMittarIndexNow/1.0" },
});

if (!sitemapResponse.ok) {
  throw new Error(`Sitemap request failed: ${sitemapResponse.status} ${sitemapUrl}`);
}

const sitemap = await sitemapResponse.text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => match[1].replaceAll("&amp;", "&"))
  .filter((url) => new URL(url).host === host);

const urlList = [...new Set(urls)].slice(0, 10000);

if (urlList.length === 0) {
  throw new Error(`No same-host URLs found in ${sitemapUrl}`);
}

const response = await fetch(endpoint, {
  method: "POST",
  headers: {
    "content-type": "application/json; charset=utf-8",
    "user-agent": "PadhleMittarIndexNow/1.0",
  },
  body: JSON.stringify({ host, key, keyLocation, urlList }),
});

console.log(
  JSON.stringify(
    {
      endpoint,
      host,
      keyLocation,
      submitted: urlList.length,
      status: response.status,
      ok: response.status === 200 || response.status === 202,
    },
    null,
    2,
  ),
);

if (response.status !== 200 && response.status !== 202) {
  console.error(await response.text());
  process.exitCode = 1;
}
