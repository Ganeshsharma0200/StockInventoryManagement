export async function downloadWorksheetPdf(worksheet) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF()
  const margin = 16
  let y = 18

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(worksheet.title, margin, y)
  y += 9

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`${worksheet.classLevel} | ${worksheet.subject} | ${worksheet.topic}`, margin, y)
  y += 8
  doc.text('Name: ________________________    Date: ________________________', margin, y)
  y += 11

  doc.setFontSize(11)
  doc.text(doc.splitTextToSize(worksheet.description, 176), margin, y)
  y += 18

  doc.setFont('helvetica', 'bold')
  doc.text('Practice Questions', margin, y)
  y += 8
  doc.setFont('helvetica', 'normal')

  worksheet.sampleQuestions.forEach((question, index) => {
    if (y > 270) {
      doc.addPage()
      y = 18
    }
    doc.text(`${index + 1}. ${question}`, margin, y)
    y += 9
  })

  y += 6
  doc.setFont('helvetica', 'bold')
  doc.text('How to use', margin, y)
  y += 7
  doc.setFont('helvetica', 'normal')
  doc.text(doc.splitTextToSize(worksheet.howToUse.join(' '), 176), margin, y)

  doc.save(`${worksheet.slug}.pdf`)
}
