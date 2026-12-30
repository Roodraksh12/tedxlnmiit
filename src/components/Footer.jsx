import { Moon, Sun } from "lucide-react";
import React from "react";
import { FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="text-white py-10 relative overflow-hidden border-t border-white/10">

      {/* MAIN LAYOUT */}
      <div
        className="
          relative z-10 max-w-7xl mx-auto px-6
          grid grid-cols-1 md:grid-cols-3
          gap-10 md:gap-0
          items-start
        "
      >

        {/* ─── LEFT COLUMN ─── */}
        <div className="text-center md:text-left space-y-3">
          <img
  src="/images/logo-white.webp"
  alt="TEDx LNMIIT"
  className="h-10 object-contain mx-auto md:mx-0 md:-ml-4"
/>


          <p className="text-sm leading-snug">
            <span className="text-tedx">x = independently</span><br />
            organized TED event
          </p>

          <p className="text-sm text-gray-300 leading-snug">
            This independent TEDx event is operated<br />
            under license from TED.
          </p>

          <p className="pt-2 text-sm text-gray-400">
            2027 TEDxLNMIIT
          </p>
        </div>

        {/* ─── CENTER COLUMN — FIND US ─── */}
        <div className="text-center space-y-3">
          <h3 className="text-base font-semibold tracking-wide">
            FIND US
          </h3>

          <iframe
  className="w-full max-w-xs h-32 mx-auto rounded-md"
  src="https://www.google.com/maps?q=The+LNM+Institute+of+Information+Technology+Jaipur&output=embed"
  loading="lazy"
  referrerPolicy="no-referrer-when-downgrade"
  title="LNMIIT Location Map"
></iframe>


          <p className="text-sm leading-snug text-gray-300">
            Rupa ki Nangal, Post-Sumel,<br />
            Via Jamdoli, Jaipur,<br />
            Rajasthan, India-302031
          </p>
        </div>

        {/* ─── RIGHT COLUMN — LINKS + CONTACT ─── */}
        <div className="
          flex flex-col
          text-center md:text-right
          items-center md:items-end
          space-y-6
        ">

          <div>
            <h3 className="text-base font-semibold tracking-wide mb-2">
              USEFUL LINKS
            </h3>

            <ul className="text-sm text-gray-300 space-y-1">
              <li><a href="/#ticket-prices" data-ticket-jump className="hover:text-white">Tickets</a></li>
              <li><a href="/team" className="hover:text-white">Team</a></li>
              <li><a href="/speakers" className="hover:text-white">Speakers</a></li>
              <li><a href="/sponsors" className="hover:text-white">Sponsors</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-semibold tracking-wide mb-2">
              GET IN TOUCH
            </h3>

            <ul className="text-sm text-gray-300 space-y-1">
              <li>Pranav Vashisth — +91 84456 81853</li>
              <li>Samar Goyal — +91 73004 58010</li>
              <li>Praneel Dev — +91 89553 52024</li>
              <li>Vedha Sinkar — +91 95884 83298</li>
            </ul>

            <p className="text-sm text-gray-300 mt-3">
              tedxlnmiit@lnmiit.ac.in
            </p>
          </div>
        </div>
      </div>

      {/* ─── SOCIAL ICONS ─── */}
      <div
        className="
          relative z-10 max-w-7xl mx-auto px-6 mt-6
          flex justify-center md:justify-end gap-3
        "
      >
        <a
          href="https://www.linkedin.com/company/tedxlnmiit/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 flex items-center justify-center
          border border-white rounded-md hover:bg-white hover:text-black transition"
        >
          <FaLinkedinIn aria-hidden="true" />
        </a>

        <a
          href="https://www.instagram.com/tedxlnmiit"
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 flex items-center justify-center
          border border-white rounded-md hover:bg-white hover:text-black transition"
        >
          <FaInstagram aria-hidden="true" />
        </a>
        <a
          href="https://youtube.com/@tedxlnmiit?si=mx-meHE_h7gg4xUc"
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 flex items-center justify-center
          border border-white rounded-md hover:bg-white hover:text-black transition"
        >
          <FaYoutube aria-hidden="true" />
        </a>
      </div>
      <button className="appearance-switch" type="button" role="switch" aria-label="Light mode" aria-checked="false">
        <Sun aria-hidden="true" size={17} />
        <Moon aria-hidden="true" size={16} />
      </button>
    </footer>
  );
};

export default Footer;
