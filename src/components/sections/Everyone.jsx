const ACC_ITEMS = [
  {
    step: '1',
    art: 'payments',
    num: '001',
    title: 'For Owners/Presidents',
    winLabel: 'FOR OWNERS/PRESIDENTS',
    text: 'See how your portfolio is performing across leasing, rent collection, and expenses. Stay on top of approvals and review monthly owner reports before they go out.',
  },
  {
    step: '2',
    art: 'records',
    num: '002',
    title: 'For Property Managers',
    winLabel: 'FOR PROPERTY MANAGERS',
    text: 'Keep track of leads, tours, units, and tenant requests in one place. Assign work orders and see which requests still need a response.',
  },
  {
    step: '3',
    art: 'maintenance',
    num: '003',
    title: 'Property Maintenance Teams',
    winLabel: 'PROPERTY MAINTENANCE TEAMS',
    text: 'See your assigned work orders, update job progress, and send completed work for sign-off.',
  },
]

export default function Everyone() {
  return (
    <section id="everyone" className="everyone-section">
      <div className="container">
        <div className="section-head">
          <h2 className="reveal">Built for everyone</h2>
          <p className="reveal delay-1">From portfolio oversight to daily property management and repairs, Simplr gives each team a clear view of the work they manage.</p>
        </div>

        <div className="acc-list reveal" id="accList">
          {ACC_ITEMS.map((item) => (
            <div className="acc-item" data-acc={item.step} key={item.step}>
              <button className="acc-header" type="button">
                <span className="acc-num">{item.num}</span>
                <h3>{item.title}</h3>
                <span className="acc-plus"><svg viewBox="0 0 24 24"><use href="#ic-plus"/></svg></span>
              </button>
              <div className="acc-panel">
                <div className="acc-panel-inner">
                  <div className="acc-window">
                    <div className="acc-window-bar">
                      <span className="traffic"><span></span><span></span><span></span></span>
                      <span className="win-label">{item.winLabel}</span>
                    </div>
                    <div className="acc-window-body">
                      <span className="acc-window-num">{item.num}</span>
                      <div className="acc-window-icon"><img src={`/story/${item.art}.webp`} loading="lazy" alt="" /></div>
                      <div className="acc-window-text">
                        <h4>{item.title}</h4>
                        <p>{item.text}</p>
                      </div>
                      <button className="acc-window-close" type="button" aria-label={`Close ${item.title}`}><svg viewBox="0 0 24 24"><use href="#ic-plus"/></svg></button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
