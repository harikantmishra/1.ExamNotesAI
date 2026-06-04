import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useState } from "react";
import { downloadPdf } from "../services/api";

const CHART_COLORS = ["#4f46e5", "#06b6d4", "#22c55e", "#f59e0b", "#ef4444"];

function FinalResult({ result }) {
  const content = result?.content;
  const [isDownloading, setIsDownloading] = useState(false);

  if (!content || typeof content !== "object") {
    return (
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 text-sm text-gray-600">
        Notes content is not available yet.
      </div>
    );
  }

  const revisionPoints = Array.isArray(content.revisionPoints)
    ? content.revisionPoints
    : [];
  const shortQuestions = Array.isArray(content.questions?.short)
    ? content.questions.short
    : [];
  const longQuestions = Array.isArray(content.questions?.long)
    ? content.questions.long
    : [];
  const charts = Array.isArray(content.charts) ? content.charts : [];
  const diagram = content.diagram?.data?.trim();
  const isRevisionMode = revisionPoints.length > 0;

  const handleDownloadPdf = async () => {
    try {
      setIsDownloading(true);
      await downloadPdf(result);
    } catch (error) {
      console.log(error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-slate-50 to-white p-6 shadow-sm md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
            Generated Notes
          </p>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">{result.topic}</h2>
          <p className="mt-2 text-sm text-gray-500">
            {result.classLevel || "General level"} | {result.examType || "General exam"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={`rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition ${
              isRevisionMode
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            Quick Revision (5 min)
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(37,99,235,0.25)] transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isDownloading ? "Downloading..." : "Download PDF"}
          </button>
        </div>
      </section>

      {content.notes ? (
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900">Notes</h3>
          <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-700">
            {content.notes}
          </div>
        </section>
      ) : null}

      {revisionPoints.length ? (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <h3 className="text-lg font-semibold text-emerald-900">Revision Points</h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-emerald-950">
            {revisionPoints.map((point, index) => (
              <li key={`${point}-${index}`}>{point}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {diagram ? (
        <section className="rounded-2xl border border-sky-200 bg-sky-50 p-6">
          <h3 className="text-lg font-semibold text-sky-900">Diagram</h3>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-sky-100">
            <code>{diagram}</code>
          </pre>
        </section>
      ) : null}

      {charts.length ? (
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Charts</h3>
          {charts.map((chart, index) => (
            <div
              key={`${chart.title || "chart"}-${index}`}
              className="rounded-2xl border border-gray-200 bg-white p-6"
            >
              <h4 className="text-base font-semibold text-gray-800">
                {chart.title || `Chart ${index + 1}`}
              </h4>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <ChartRenderer chart={chart} />
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {shortQuestions.length || longQuestions.length ? (
        <section className="grid gap-6 lg:grid-cols-2">
          <QuestionCard title="Short Questions" questions={shortQuestions} />
          <QuestionCard title="Long Questions" questions={longQuestions} />
        </section>
      ) : null}
    </div>
  );
}

function QuestionCard({ title, questions }) {
  if (!questions.length) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-gray-700">
        {questions.map((question, index) => (
          <li key={`${question}-${index}`}>{question}</li>
        ))}
      </ul>
    </div>
  );
}

function ChartRenderer({ chart }) {
  const data = Array.isArray(chart?.data) ? chart.data : [];
  const type = chart?.type;

  if (!data.length) {
    return <EmptyChart />;
  }

  if (type === "line") {
    return (
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={3} />
      </LineChart>
    );
  }

  if (type === "pie") {
    return (
      <PieChart>
        <Tooltip />
        <Legend />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
        >
          {data.map((entry, index) => (
            <Cell
              key={`${entry.name}-${index}`}
              fill={CHART_COLORS[index % CHART_COLORS.length]}
            />
          ))}
        </Pie>
      </PieChart>
    );
  }

  return (
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="value" fill="#06b6d4" radius={[8, 8, 0, 0]} />
    </BarChart>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-full items-center justify-center rounded-xl bg-gray-50 text-sm text-gray-500">
      Chart data is unavailable.
    </div>
  );
}

export default FinalResult;
