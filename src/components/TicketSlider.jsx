import { useEffect, useRef } from "react";
import { X, ArrowUpRight, Check } from "lucide-react";
import { SPRINGS, stepSpring } from "./liquid-glass/engine";
import "./TicketSlider.css";

const clamp = value => Math.max(0, Math.min(1, value));
const settle = { omega: 22, zeta: .58 };

export default function TicketSlider() {
  const rootRef = useRef(null);
  const sliderRef = useRef(null);
  const linkRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const slider = sliderRef.current;
    const link = linkRef.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const position = { x: 0, v: 0 };
    const press = { x: 0, v: 0 };
    let phase = "rest";
    let pointer = null;
    let target = 0;
    let from = 0;
    let travel = 1;
    let height = 1;
    let width = 1;
    let frame = 0;
    let previous = 0;
    let ignoreClick = false;
    let confirmation = 0;
    let navigation = 0;
    let resetTimer = 0;

    function paint() {
      slider.style.setProperty("--slide-x", `${from + position.x}px`);
      slider.style.setProperty("--slide-open", String(clamp(press.x)));
    }

    function tick(now) {
      frame = 0;
      const dt = previous ? Math.min(.05, (now - previous) / 1000) : 1 / 60;
      previous = now;
      const travelActive = stepSpring(position, target, pointer?.moved ? SPRINGS.drag : settle, dt);
      const pressActive = stepSpring(press, pointer ? 1 : 0, SPRINGS.press, dt);
      paint();
      if (travelActive || pressActive) frame = requestAnimationFrame(tick);
      else previous = 0;
    }

    function schedule() {
      if (reduced.matches) {
        cancelAnimationFrame(frame);
        frame = previous = 0;
        position.x = target;
        position.v = press.x = press.v = 0;
        paint();
        return;
      }
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function setPhase(next) {
      phase = next;
      slider.dataset.phase = next;
    }

    function measure() {
      const bounds = slider.getBoundingClientRect();
      if (!bounds.height || !bounds.width) return;
      const previousTravel = travel;
      width = bounds.width;
      height = bounds.height;
      from = height / 2;
      travel = Math.max(1, width - height);
      position.x *= travel / previousTravel;
      target *= travel / previousTravel;
      paint();
    }

    function reset() {
      window.clearTimeout(confirmation);
      window.clearTimeout(navigation);
      window.clearTimeout(resetTimer);
      pointer = null;
      ignoreClick = false;
      target = 0;
      setPhase("rest");
      schedule();
    }

    function confirm() {
      if (phase === "settling" || phase === "confirmed") return;
      setPhase("settling");
      target = travel;
      schedule();
      confirmation = window.setTimeout(() => {
        setPhase("confirmed");
        navigation = window.setTimeout(() => {
          link.click();
          resetTimer = window.setTimeout(reset, 1000);
        }, reduced.matches ? 0 : 160);
      }, reduced.matches ? 0 : 520);
    }

    function onDown(event) {
      if (!event.isPrimary || event.button !== 0 || phase !== "rest") return;
      ignoreClick = false;
      pointer = { id: event.pointerId, x: event.clientX, start: position.x, moved: false };
      slider.setPointerCapture(event.pointerId);
      setPhase("pressing");
      schedule();
    }

    function onMove(event) {
      if (pointer?.id !== event.pointerId) return;
      const delta = event.clientX - pointer.x;
      if (!pointer.moved && Math.abs(delta) < 5) return;
      pointer.moved = true;
      target = clamp((pointer.start + delta) / travel) * travel;
      schedule();
    }

    function onRelease(event) {
      if (pointer?.id !== event.pointerId) return;
      const moved = pointer.moved;
      pointer = null;
      ignoreClick = moved;
      if (event.type === "pointerup" && moved && target >= travel * .76) {
        confirm();
      } else {
        target = 0;
        setPhase("rest");
        schedule();
      }
    }

    function onClick(event) {
      if (event.detail !== 0 && ignoreClick) return;
      confirm();
    }

    const events = new AbortController();
    const { signal } = events;
    slider.addEventListener("pointerdown", onDown, { signal });
    window.addEventListener("pointermove", onMove, { signal });
    window.addEventListener("pointerup", onRelease, { signal });
    window.addEventListener("pointercancel", onRelease, { signal });
    slider.addEventListener("click", onClick, { signal });
    slider.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) confirm();
    }, { signal });
    window.addEventListener("pageshow", event => { if (event.persisted) reset(); }, { signal });
    reduced.addEventListener("change", schedule, { signal });

    root.dataset.ticketSlideReady = "";
    const resize = new ResizeObserver(measure);
    resize.observe(slider);
    measure();

    return () => {
      events.abort();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(confirmation);
      window.clearTimeout(navigation);
      window.clearTimeout(resetTimer);
      delete root.dataset.ticketSlideReady;
    };
  }, []);

  return (
    <div className="ticket-slide" ref={rootRef} data-glass-skip="">
      <a className="ticket-slide-fallback" href="/#ticket-prices" data-ticket-jump ref={linkRef}>
        Get Tickets <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      <button className="ticket-slide-control" type="button" aria-label="Book tickets" ref={sliderRef}>
        <span className="ticket-slide-label" aria-hidden="true">Slide to book</span>
        <span className="ticket-slide-confirmed" aria-live="polite">Opening tickets</span>
        <span className="ticket-slide-thumb" aria-hidden="true" />
        <span className="ticket-slide-icon" aria-hidden="true">
          <X className="ticket-slide-arrow" size={20} strokeWidth={2.2} />
          <Check className="ticket-slide-check" size={21} strokeWidth={2.1} />
        </span>
      </button>
    </div>
  );
}
