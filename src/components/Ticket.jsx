import "./Ticket.css";

export default function Ticket() {
  return (
    <article className="admission-ticket" aria-label="TEDxLNMIIT student admission pass, early bird price 499 rupees, reduced from 599 rupees">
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
        <div className="admission-price"><span>ONE PASS. ALL THE IDEAS.</span><div className="admission-offer">EARLY BIRD</div><div className="admission-price-values" aria-hidden="true"><del className="admission-old-price"><span>₹</span>599</del><div className="admission-new-price"><span>₹</span><span>4</span><span>9</span><span>9</span></div></div><span>LNMIIT STUDENTS</span></div>
        <div className="admission-actions">
          <p>Choose your registration</p>
          <button type="button" data-registration-native="lnmiit" aria-controls="ticket-registration" aria-expanded="false">LNMIIT students</button>
          <button type="button" data-registration-native="general" aria-controls="ticket-registration" aria-expanded="false">General audience</button>
        </div>
      </div>
    </article>
  );
}
