const FAQ_ITEMS = [
  {
    id: '1',
    open: true,
    question: 'What is Simplr?',
    answer:
      'Simplr is a workspace for residential property management teams. Its AI assistant answers rental inquiries, qualifies leads, and books tours, while your team manages properties, tenant records, work orders, rent payments, and owner reporting in one place.',
  },
  {
    id: '2',
    open: false,
    question: 'Are there any hidden setup or installation fees?',
    answer:
      'No. Setup pricing is a flat, one time fee agreed before we start, and monthly pricing is per unit. There are no surprise installation or integration charges added later.',
  },
  {
    id: '3',
    open: false,
    question: 'Is there a long term contract?',
    answer:
      'No long term contract is required to start. Most engagements begin as a short pilot on one package, so you see a working agent live in your dashboard before committing to anything further.',
  },
  {
    id: '4',
    open: false,
    question: 'How do I see what the AI is actually doing with my leads?',
    answer:
      'Every call, text, and inquiry shows up in your live dashboard as it happens, tracked from first contact through tour booked. You can see response times, conversation transcripts, and lead status at every stage without asking anyone for an update.',
  },
  {
    id: '5',
    open: false,
    question: 'How are rent payments handled?',
    answer:
      'Tenants can pay through Stripe or by direct bank transfer. Authorized staff check bank transfers against bank statements before marking the payments as verified in Simplr.',
  },
  {
    id: '6',
    open: false,
    question: 'Are owner reports sent automatically?',
    answer:
      'No. Simplr automatically prepares monthly reports using recorded rent and expenses. Your team can review and edit each report before manually sending it to the property owner.',
  },
]

function FaqItem({ item }) {
  return (
    <div className={`faq-item${item.open ? ' open' : ''}`} data-faq={item.id}>
      <button className="faq-header" type="button">
        {/* h3, not h4 (a11y fix, perf agent): the section heading above is an h2 ("Everything you
            need to know"), so FAQ questions at h4 skip a level (Lighthouse "heading-order"
            violation). Tag changed only; identical styling is restored via a mirrored
            `.faq-header h3` rule (base + 900px breakpoint) in globals.css since site.css's own
            `.faq-header h4` selectors are frozen — zero visual change. */}
        <h3>{item.question}</h3>
        <span className="faq-toggle">
          <svg viewBox="0 0 24 24">
            <use href="#ic-plus" />
          </svg>
        </span>
      </button>
      <div className="faq-panel">
        <div className="faq-panel-inner">
          <p>{item.answer}</p>
        </div>
      </div>
    </div>
  )
}

export default function Faq() {
  const col1 = FAQ_ITEMS.slice(0, 3)
  const col2 = FAQ_ITEMS.slice(3, 6)

  return (
    <section className="faq-section">
      <div className="container">
        <div className="section-head">
          <h2 className="reveal">Everything you need to know</h2>
          <p className="reveal delay-1">
            Common questions about getting started with Simplr and managing your portfolio.
          </p>
        </div>

        <div className="faq-grid reveal">
          <div className="faq-col">
            {col1.map((item) => (
              <FaqItem key={item.id} item={item} />
            ))}
          </div>

          <div className="faq-col">
            {col2.map((item) => (
              <FaqItem key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
