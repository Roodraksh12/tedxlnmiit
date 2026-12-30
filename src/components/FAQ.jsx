import { useState } from "react";
import { ChevronDown } from "lucide-react";
import "./FAQ.css";

const faqs = [
  {
    question: "What is TEDx?",
    answer: "TEDx is a locally organized event that is licensed by TED, allowing communities to host live speakers who share their ideas, experiences, and viewpoints."
  },
  {
    question: "How can I attend a TEDx event?",
    answer: "To attend a TEDx event, visit the official TEDx website or the page dedicated to the specific event for information on registration, dates, and ticket availability."
  },
  {
    question: "Are TEDx talks available online?",
    answer: "Yes, the majority of TEDx talks are recorded and published on the TEDx YouTube channel and the TEDx website, enabling a worldwide audience to access this inspiring content."
  },
  {
    question: "What makes TEDx talks different from TED talks?",
    answer: "TEDx talks are organized and managed at the local level, whereas TED talks are curated by the main TED organization. While both platforms aim to share ideas, they function on different scales and have distinct structures."
  }
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="text-white flex flex-col items-center px-6 pt-12 pb-8 md:pt-16 md:pb-10">
   <h1
  className="
    text-center
    font-light
    tracking-tight
    leading-[1]
    max-w-[92vw]
    mx-auto
    py-8

    text-[clamp(2.4rem,7vw,4rem)]
  "
>
  <span className="text-white">Frequently asked</span>{" "}
  <span className="text-tedx">Questions</span>
</h1>

      {/* FAQ List */}
      <div className="w-full max-w-2xl space-y-4">
        {faqs.map((faq, index) => (
          <div key={index} className="faq-card" data-open={openIndex === index}>
            <h2>
              <button
                type="button"
                aria-expanded={openIndex === index}
                aria-controls={`faq-answer-${index}`}
                onClick={() => toggleFAQ(index)}
              >
                {faq.question}
                <ChevronDown aria-hidden="true" />
              </button>
            </h2>
            <div id={`faq-answer-${index}`} className="faq-answer" aria-hidden={openIndex !== index}>
              <div><p>{faq.answer}</p></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
