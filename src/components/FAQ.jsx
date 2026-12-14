import { useLanguage } from '../i18n'

const questions = [
  {
    questionKey: 'faq.q1',
    answerKey: 'faq.a1'
  },
  {
    questionKey: 'faq.q2',
    answerKey: 'faq.a2'
  },
  {
    questionKey: 'faq.q3',
    answerKey: 'faq.a3'
  },
  {
    questionKey: 'faq.q4',
    answerKey: 'faq.a4'
  }
]

function FAQ() {
  const { t } = useLanguage()

  return (
    <section className="faq-section" id="faq">
      <div className="faq-intro">
        <p className="eyebrow">{t('faq.eyebrow')}</p>
        <h2>{t('faq.title')}</h2>
        <p>{t('faq.intro')}</p>
      </div>
      <div className="faq-list">
        {questions.map((item) => (
          <details className="faq-item" key={item.questionKey}>
            <summary>{t(item.questionKey)}<span aria-hidden="true">+</span></summary>
            <p>{t(item.answerKey)}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default FAQ