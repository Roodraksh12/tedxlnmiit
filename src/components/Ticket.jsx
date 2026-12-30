import { LockKeyhole } from "lucide-react";
import "./Ticket.css";

export default function Ticket() {
  return (
    <article className="admission-ticket" aria-label="TEDxLNMIIT admission pass, price confidential">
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
        <div className="admission-price"><span className="price-hint" aria-hidden="true">₹ <b>???</b></span><strong className="price-stamp"><LockKeyhole size={24} aria-hidden="true" />CONFIDENTIAL</strong></div>
        <div className="admission-actions">
          <p>Choose your registration</p>
          <button type="button" data-registration-native="lnmiit" aria-controls="ticket-registration" aria-expanded="false">LNMIIT students &amp; staff</button>
          <button type="button" data-registration-native="general" aria-controls="ticket-registration" aria-expanded="false">General audience</button>
        </div>
      </div>
    </article>
  );
}
