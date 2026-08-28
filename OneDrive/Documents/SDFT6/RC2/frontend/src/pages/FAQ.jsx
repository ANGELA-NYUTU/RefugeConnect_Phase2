import FAQCard from "../components/FAQCard";
import { faqData } from "../data/faqData";

function FAQ() {
  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Frequently Asked Questions</h1>
        <p>Here you can find answers to common questions about our services.</p>
      </div>
      <div className="faq-list">
        {faqData.map((faq) => (
          <FAQCard key={faq.id} question={faq.question} answer={faq.answer} />
        ))}
      </div>
    </div>
  );
}

export default FAQ;
