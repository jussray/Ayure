import { publicDiscoverySources } from "../lib/ayure/source-policy";

export default function DiscoveryDirectory() {
  return (
    <section className="discovery-directory" id="resources" aria-labelledby="discovery-title">
      <div className="discovery-intro">
        <p className="eyebrow">RESEARCH · PROPERTIES · HOTELS &amp; STAYS</p>
        <h2 id="discovery-title">Start with the source.</h2>
        <p>Explore independent official resources. AYURE provides educational links only; no live inventory, availability, booking, fees or commissions are offered through this directory.</p>
      </div>
      <div className="discovery-grid">
        {publicDiscoverySources.map(source => (
          <article className="discovery-card" key={source.href}>
            <span className="proof proof-example">{source.category}</span>
            <h3>{source.name}</h3>
            <p className="discovery-publisher">{source.publisher}</p>
            <p>{source.description}</p>
            <a className="text-link" href={source.href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Visit official source ↗</a>
            <small>Directory link · checked {source.checkedOn}</small>
          </article>
        ))}
      </div>
      <div className="discovery-faq">
        <h3>Frequently asked questions</h3>
        <details><summary>Are AYURE properties live listings?</summary><p>No. The in-app property examples demonstrate the search and proof labels. Official resources in this directory are maintained externally.</p></details>
        <details><summary>Can I find or book hotels here?</summary><p>Use the official tourism links for independent lodging research. AYURE does not check hotel vacancy, accept reservations or process payments through this directory.</p></details>
        <details><summary>Can owners or professionals join?</summary><p>Yes. <a className="text-link" href="/join">Apply to the founding network</a>. An application is for review and does not publish a profile or listing.</p></details>
        <details><summary>Does AYURE provide live market or investment advice?</summary><p>No. Search currently matches illustrative examples, not live market inventory. Verify details with the original source and consult appropriately licensed professionals when needed.</p></details>
      </div>
    </section>
  );
}
