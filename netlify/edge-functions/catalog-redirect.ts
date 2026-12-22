/**
 * Trajno preusmerava stare filtere kataloga (?q=aparati, ?q=vode) na nove stranice kategorija.
 * Edge funkcija, a ne pravilo u netlify.toml, jer Netlify serverske funkcije izvršava pre redirect pravila.
 */
const targets: Record<string, string> = {
  aparati: "/katalog/aparati/",
  vode: "/katalog/vode/",
};

export default (request: Request) => {
  const url = new URL(request.url);
  const target = targets[url.searchParams.get("q") ?? ""];
  if (!target) return;

  url.searchParams.delete("q");
  url.pathname = target;
  return new Response(null, { status: 301, headers: { Location: url.href } });
};

export const config = { path: ["/katalog", "/katalog/"] };
