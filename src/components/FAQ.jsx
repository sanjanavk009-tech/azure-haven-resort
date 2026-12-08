const questions = [
  {
    question: 'Does submitting an enquiry confirm my reservation?',
    answer: 'No. Your request is sent to the resort team, who will contact you to confirm availability and pricing. A submitted enquiry does not reserve a room.'
  },
  {
    question: 'How do I find out the price for a stay?',
    answer: 'Rates depend on your dates and preferred accommodation. Share your details in the enquiry form and the team will reply with current pricing.'
  },
  {
    question: 'Can I ask about a day visit or an event?',
    answer: 'Yes. Choose the relevant enquiry option and include your date and group details. The resort lists a party hall and convention venue; arrangements should be confirmed directly.'
  },
  {
    question: 'How can I reach the resort?',
    answer: 'Call, email, or use the WhatsApp link on this page. The location link opens the resort’s existing map listing.'
  }
]

function FAQ() {
  return (
    <section className="faq-section" id="faq">
      <div className="faq-intro">
        <p className="eyebrow">A FEW USEFUL DETAILS</p>
        <h2>Before you <em>arrive.</em></h2>
        <p>Good plans start with clear answers. For anything more specific, our team is one message away.</p>
      </div>
      <div className="faq-list">
        {questions.map((item) => (
          <details className="faq-item" key={item.question}>
            <summary>{item.question}<span aria-hidden="true">+</span></summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default FAQ