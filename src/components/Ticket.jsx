import "./Ticket.css";

export default function Ticket() {
  return (
    <article className="admission-ticket" aria-label="TEDxLNMIIT admission pass, early bird price 499 rupees, reduced from 599 rupees">
      <noscript><style>{`.admission-price-values .admission-old-price{left:0!important;top:0!important;font-size:23px!important;font-weight:600!important;transform:none!important}.admission-price-values .admission-old-price > span{font-size:inherit!important}.admission-price-values .admission-old-price::after{transform:rotate(-8deg) scaleX(1)!important}.admission-price-values .admission-new-price{opacity:1!important;transform:none!important}`}</style></noscript>
      <div className="admission-main">
        <div className="admission-topline"><span>TEDxLNMIIT / ADMISSION</span><span>10 JAN 2027</span></div>
        <h3>IDEAS WORTH<br />SHOWING UP FOR.</h3>
        <div className="admission-meta">
          <div><span>VENUE</span><p>LNMIIT, Jaipur</p></div>
          <div><span>YOUR PASS</span><p>All talks. Full day.</p></div>
        </div>
        <span className="admission-serial" aria-hidden="true">TEDx / IDEAS WORTH SPREADING</span>
      </div>
      <div className="admission-stub">
        <div className="admission-price"><span>ONE PASS. ALL THE IDEAS.</span><div className="admission-offer">EARLY BIRD</div><div className="admission-price-values" aria-hidden="true"><del className="admission-old-price"><span>₹</span>599</del><span className="admission-new-price"><span>₹</span>499</span></div><span>PER PERSON</span></div>
        <div className="admission-actions">
          <p>Choose your registration</p>
          <button type="button" data-registration-native="lnmiit" aria-controls="ticket-registration" aria-expanded="false">LNMIIT students &amp; staff</button>
          <button type="button" data-registration-native="general" aria-controls="ticket-registration" aria-expanded="false">General audience</button>
        </div>
      </div>
    </article>
  );
}
