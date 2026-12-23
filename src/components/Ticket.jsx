import "./Ticket.css";

export default function Ticket() {
  return (
    <article className="admission-ticket" aria-label="TEDxLNMIIT admission pass, 499 rupees">
      <img className="admission-artwork" src="/images/ticket-2027.svg" alt="TEDxLNMIIT admission ticket. Ideas worth showing up for. One pass for ₹499." />
      <div className="admission-main" aria-hidden="true" />
      <div className="admission-stub">
        <button className="admission-choice admission-choice-lnmiit" type="button" data-registration-native="" aria-controls="ticket-registration" aria-expanded="false" aria-label="Register as LNMIIT student or staff" />
        <button className="admission-choice admission-choice-general" type="button" data-registration-src="https://docs.google.com/forms/d/e/1FAIpQLScY12g68K73uFWW3GMK5ktGyCNj3vjCnvEmCjtgIiOoU3eXAQ/viewform?embedded=true" aria-controls="ticket-registration" aria-expanded="false" aria-label="Register as general audience" />
      </div>
    </article>
  );
}
