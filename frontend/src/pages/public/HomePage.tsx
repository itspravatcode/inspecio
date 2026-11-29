import { Button, Skeleton } from "antd";
import { Link } from "react-router";
import { usePricing } from "../../api/hooks";
import { useAuth } from "../../auth/AuthContext";
import { formatMoney } from "../../lib/format";
import "./public.css";

type Cond = "good" | "fair" | "poor";
type Outcome = "same" | "worse" | "better" | "new";

/** An excerpt in the exact shape of a real comparison report. */
const sample: { item: string; before?: [Cond, string]; after: [Cond, string]; verdict: string; outcome: Outcome }[] = [
  { item: "Living room walls", before: ["good", "Freshly painted"], after: ["fair", "Scuff marks near the sofa"], verdict: "Worn", outcome: "worse" },
  { item: "Kitchen tap", before: ["fair", "Slow drip when closed"], after: ["fair", "Still drips slightly"], verdict: "Unchanged", outcome: "same" },
  { item: "Bedroom window", before: ["poor", "Latch broken"], after: ["good", "Latch replaced"], verdict: "Repaired", outcome: "better" },
  { item: "Bathroom mirror", after: ["poor", "Crack in the lower corner"], verdict: "New finding", outcome: "new" },
];

const label: Record<Cond, string> = { good: "Good", fair: "Fair", poor: "Poor" };

const steps = {
  clients: [
    ["Book a visit", "Choose a package, add the address and a preferred date, and pay once for both visits."],
    ["Agree a time", "An approved inspector accepts the job and confirms the move-in visit, or suggests another time."],
    ["Get the move-in record", "Every item is logged with its condition and a photo. You can read it as soon as it's submitted."],
    ["Get the comparison", "At move-out the same items are checked again. The report shows what changed, item by item."],
  ],
  inspectors: [
    ["Get approved", "Create an account and we review it before you can take jobs."],
    ["Pick up jobs", "The job board shows open requests with the address, package and fee."],
    ["Record on site", "Add items from your phone with a condition, notes and a photo."],
    ["Re-check and submit", "At move-out, record a reading for each item. The report is generated for you."],
  ],
};

const faq = [
  [
    "Who is the report for?",
    "Both sides of a tenancy. Landlords and tenants each get the same record, so a deposit discussion starts from facts rather than memory.",
  ],
  [
    "How are items compared?",
    "Every move-out reading is linked to the move-in item it re-checks. Conditions are rated good, fair or poor, and the change between them gives the verdict: maintained, worn, damaged, repaired and so on. Anything that wasn't there at move-in is listed as a new finding.",
  ],
  [
    "What does Premium add?",
    "You choose the exact places to inspect, such as a balcony, a garden or a specific bathroom. Each place adds a small charge to the base price.",
  ],
  [
    "Can I share the report?",
    "Yes. You can create a read-only link for anyone without an account, and switch it off at any time. It never shows contact or payment details.",
  ],
  [
    "Who are the inspectors?",
    "Independent professionals we approve before they can take jobs. Clients rate them after every job, and ratings are shown on their profile.",
  ],
];

export default function HomePage() {
  const { user } = useAuth();
  const pricing = usePricing();
  const bookTo = user ? (user.role === "CLIENT" ? "/app/jobs/new" : "/app") : "/register";

  return (
    <>
      <section className="pub-container lp-hero">
        <p className="lp-eyebrow">Move-in and move-out inspections</p>
        <h1 className="lp-display">A clear record of the property, before and after.</h1>
        <p className="lp-lede">
          An independent inspector documents each item at move-in and checks the same items at move-out. You get one
          report that shows what changed, with photos for every entry.
        </p>
        <div className="lp-actions">
          <Link to={bookTo}>
            <Button type="primary" size="large">
              Book an inspection
            </Button>
          </Link>
          <Link to={user ? "/app" : "/register?role=INSPECTOR"} className="lp-arrow-link">
            I'm an inspector →
          </Link>
        </div>
        <ul className="lp-facts">
          <li>Two visits, one price</li>
          <li>A photo for every item</li>
          <li>Report as a PDF or a private link</li>
        </ul>
      </section>

      <section className="pub-container" aria-label="Sample comparison report">
        <div className="lp-sample">
          <div className="lp-sample-head">
            <span>
              <strong>Comparison report</strong> · Flat 12A, Whitefield
            </span>
            <span>Sample · 4 of 18 items</span>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Move-in</th>
                  <th scope="col">Move-out</th>
                  <th scope="col">Verdict</th>
                </tr>
              </thead>
              <tbody>
                {sample.map((row) => (
                  <tr key={row.item}>
                    <td>
                      {row.item}
                      <span className="lp-verdict lp-verdict-inline" data-o={row.outcome}>{row.verdict}</span>
                    </td>
                    <td data-label="Move-in">
                      {row.before ? (
                        <>
                          <span className="lp-cond" data-c={row.before[0]}>{label[row.before[0]]}</span>
                          <span className="lp-note">{row.before[1]}</span>
                        </>
                      ) : (
                        <span className="lp-note">Not present</span>
                      )}
                    </td>
                    <td data-label="Move-out">
                      <span className="lp-cond" data-c={row.after[0]}>{label[row.after[0]]}</span>
                      <span className="lp-note">{row.after[1]}</span>
                    </td>
                    <td>
                      <span className="lp-verdict" data-o={row.outcome}>{row.verdict}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="pub-container lp-section">
        <div className="lp-section-head">
          <p className="lp-eyebrow">How it works</p>
          <h2 className="lp-h2">Two visits, recorded the same way.</h2>
        </div>
        <div className="lp-two-col">
          {(
            [
              ["For landlords and tenants", steps.clients],
              ["For inspectors", steps.inspectors],
            ] as const
          ).map(([title, list]) => (
            <div key={title}>
              <h3 className="lp-col-title">{title}</h3>
              <ol className="lp-steps">
                {list.map(([t, d], i) => (
                  <li key={t}>
                    <span className="lp-step-n">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <div className="lp-step-title">{t}</div>
                      <div className="lp-step-text">{d}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section className="pub-container lp-section">
        <div className="lp-section-head">
          <p className="lp-eyebrow">Why it holds up</p>
          <h2 className="lp-h2">Built for the conversation about the deposit.</h2>
        </div>
        <div className="lp-rows">
          <div className="lp-row">
            <div>
              <h3 className="lp-h3">Every item, on the record</h3>
              <p className="lp-body">
                Inspectors log each item separately with a rating, a description, remarks and a photo. Nothing is
                summarised away, and the move-in record is locked once it's submitted.
              </p>
            </div>
            <ul className="lp-detail-list lp-row-detail" aria-label="What each entry contains">
              <li><span>Condition</span><span>Good · Fair · Poor</span></li>
              <li><span>Description</span><span>What the inspector saw</span></li>
              <li><span>Remark</span><span>Follow-ups, if any</span></li>
              <li><span>Photo</span><span>Attached to the entry</span></li>
            </ul>
          </div>
          <div className="lp-row">
            <div>
              <h3 className="lp-h3">Compared like for like</h3>
              <p className="lp-body">
                Each move-out reading is tied to the move-in item it re-checks, so the report never compares the wrong
                things. The move-out check can't be submitted until every item has been looked at again.
              </p>
            </div>
            <ul className="lp-detail-list lp-row-detail" aria-label="Verdicts">
              <li><span>Good → Good</span><span>Maintained</span></li>
              <li><span>Good → Fair</span><span>Worn</span></li>
              <li><span>Fair → Poor</span><span>Deteriorated</span></li>
              <li><span>Poor → Good</span><span>Repaired</span></li>
              <li><span>Not there before</span><span>New finding</span></li>
            </ul>
          </div>
          <div className="lp-row">
            <div>
              <h3 className="lp-h3">Independent inspectors</h3>
              <p className="lp-body">
                Inspectors are approved before they can take jobs and have no stake in the deposit. Contact details are
                shared only once a job is accepted, and clients rate the inspector afterwards.
              </p>
            </div>
            <ul className="lp-detail-list lp-row-detail" aria-label="Safeguards">
              <li><span>Before the first job</span><span>Approval by our team</span></li>
              <li><span>After each job</span><span>Rating and review</span></li>
              <li><span>Your details</span><span>Shared on acceptance</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section id="pricing" className="pub-container lp-section">
        <div className="lp-section-head">
          <p className="lp-eyebrow">Pricing</p>
          <h2 className="lp-h2">One price covers both visits and the report.</h2>
        </div>
        <div className="lp-pricing">
          {pricing.isLoading &&
            [0, 1, 2].map((i) => (
              <div className="lp-plan" key={i}>
                <Skeleton active paragraph={{ rows: 1 }} />
              </div>
            ))}
          {pricing.data?.map((p) => (
            <div className="lp-plan" key={p.code}>
              <div>
                <div className="lp-plan-name">
                  {p.name}
                  {p.code === "STANDARD" && <span className="lp-plan-tag">Recommended</span>}
                </div>
                <div className="lp-plan-desc">{p.description}</div>
              </div>
              <ul className="lp-plan-features">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <div className="lp-plan-price">
                {formatMoney(p.basePrice)}
                <small>{p.customPlaces ? `+ ${formatMoney(p.pricePerPlace)} per place` : "both visits"}</small>
              </div>
              <Link to={user ? "/app/jobs/new" : "/register"}>
                <Button type={p.code === "STANDARD" ? "primary" : "default"}>Choose {p.name}</Button>
              </Link>
            </div>
          ))}
        </div>
        <p className="lp-pricing-note">Cancel any time before an inspector accepts the job for a full refund.</p>
      </section>

      <section id="faq" className="pub-container lp-section">
        <div className="lp-faq">
          <div>
            <p className="lp-eyebrow">Questions</p>
            <h2 className="lp-h2">Before you book.</h2>
          </div>
          <div>
            {faq.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pub-container">
        <div className="lp-close">
          <div>
            <h2 className="lp-h2">Moving in soon?</h2>
            <p className="lp-body">Book the move-in inspection now and agree the time with your inspector.</p>
          </div>
          <Link to={bookTo}>
            <Button type="primary" size="large">
              Book an inspection
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}
