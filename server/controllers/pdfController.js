import PDFDocument from "pdfkit";

export const pdfDownload = async (req, res) => {
  try {
    const { result: payload } = req.body;
    const result = payload?.content || payload;

    if (!result) {
      return res.status(400).json({
        error: "No content provided",
      });
    }

    const doc = new PDFDocument({ margin: 50, size: "A4" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="ExamNotesAI.pdf"'
    );

    doc.pipe(res);

    // Header
    doc.fontSize(22).text("ExamNotes AI", { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(12).fillColor("gray").text(
      `Generated on: ${new Date().toLocaleString()}`,
      { align: "center" }
    );
    doc.fillColor("black");
    doc.moveDown(1.5);

    if (result.topic) {
      doc.fontSize(18).text(result.topic, { underline: true });
      doc.moveDown(0.5);
    }

    if (result.classLevel || result.examType || result.importance) {
      const summary = [];
      if (result.classLevel) summary.push(result.classLevel);
      if (result.examType) summary.push(result.examType);
      if (result.importance) summary.push(`Importance: ${result.importance}`);

      doc.fontSize(12).text(summary.join(" • "));
      doc.moveDown(1);
    }

    // Important Topics / Stars
    if (result.subTopics && typeof result.subTopics === "object") {
      doc.fontSize(16).text("Important Topics", { underline: true });
      doc.moveDown(0.5);

      Object.entries(result.subTopics).forEach(([star, topics]) => {
        const title = star.toString().trim() ? `${star} Topics:` : "Topics:";
        doc.fontSize(13).text(title);

        if (Array.isArray(topics) && topics.length) {
          topics.forEach((topic) => {
            doc.fontSize(12).text(`• ${topic}`);
          });
        } else if (typeof topics === "string" && topics.trim()) {
          doc.fontSize(12).text(`• ${topics}`);
        } else {
          doc.fontSize(12).text("• No topics available.");
        }

        doc.moveDown(0.3);
      });

      doc.moveDown(0.8);
    }

    // Notes
    if (result.notes) {
      doc.fontSize(16).text("Notes", { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12).text(result.notes.replace(/[#*]/g, ""), {
        align: "justify",
      });
      doc.moveDown(1);
    }

    // Revision Points
    if (Array.isArray(result.revisionPoints) && result.revisionPoints.length) {
      doc.fontSize(16).text("Revision Points", { underline: true });
      doc.moveDown(0.5);
      result.revisionPoints.forEach((point) => {
        doc.fontSize(12).text(`• ${point}`);
      });
      doc.moveDown(1);
    }

    // Diagram / ASCII art
    const diagramText = result.diagram?.data || result.diagram;
    if (diagramText) {
      doc.fontSize(16).text("Diagram", { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(10).text(diagramText, {
        width: 500,
        align: "left",
      });
      doc.moveDown(1);
    }

    // Charts Summary
    if (Array.isArray(result.charts) && result.charts.length) {
      doc.fontSize(16).text("Charts Summary", { underline: true });
      doc.moveDown(0.5);

      result.charts.forEach((chart, index) => {
        const title = chart.title || `Chart ${index + 1}`;
        const type = chart.type ? `Type: ${chart.type}` : "";

        doc.fontSize(14).text(title);
        if (type) {
          doc.fontSize(12).fillColor("gray").text(type);
          doc.fillColor("black");
        }

        const chartData = Array.isArray(chart.data) ? chart.data : [];
        if (chartData.length) {
          chartData.forEach((entry) => {
            const name = entry.name || entry.label || "Item";
            const value = entry.value ?? entry.y ?? entry.count ?? "";
            doc.fontSize(12).text(`• ${name}: ${value}`);
          });
        } else if (typeof chart.data === "string" && chart.data.trim()) {
          doc.fontSize(12).text(chart.data);
        } else {
          doc.fontSize(12).text("No chart data available.");
        }

        doc.moveDown(0.8);
      });
    }

    // Questions
    if (result.questions) {
      const shortQuestions = Array.isArray(result.questions.short)
        ? result.questions.short
        : [];
      const longQuestions = Array.isArray(result.questions.long)
        ? result.questions.long
        : [];
      const diagramQuestion = result.questions.diagram || result.questions.diagramQuestion;

      if (shortQuestions.length || longQuestions.length || diagramQuestion) {
        doc.fontSize(16).text("Important Questions", { underline: true });
        doc.moveDown(0.5);
      }

      if (shortQuestions.length) {
        doc.fontSize(14).text("Short Questions:");
        shortQuestions.forEach((question) => {
          doc.fontSize(12).text(`• ${question}`);
        });
        doc.moveDown(0.5);
      }

      if (longQuestions.length) {
        doc.fontSize(14).text("Long Questions:");
        longQuestions.forEach((question) => {
          doc.fontSize(12).text(`• ${question}`);
        });
        doc.moveDown(0.5);
      }

      if (diagramQuestion) {
        doc.fontSize(14).text("Diagram Question:");
        doc.fontSize(12).text(diagramQuestion);
        doc.moveDown(0.5);
      }
    }

    doc.end();
  } catch (error) {
    console.error("PDF Download Error:", error);

    return res.status(500).json({
      error: "Failed to generate PDF",
    });
  }
};