export default function WorksheetPreview({ worksheet }) {
  return (
    <div className="worksheet-preview" aria-label={`${worksheet.title} preview`}>
      <div className="preview-top">
        <strong>{worksheet.title}</strong>
        <span>{worksheet.classLevel}</span>
      </div>
      <p>{worksheet.description}</p>
      <ol>
        {worksheet.sampleQuestions.slice(0, 6).map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ol>
      <div className="answer-line">Name: ____________ Date: ____________</div>
    </div>
  )
}
