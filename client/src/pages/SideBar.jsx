function Sidebar({ result }) {
  if (
    !result ||
    !result.subTopics ||
    !result.questions ||
    !result.questions.short ||
    !result.questions.long
  ) {
    return null;
  }

  return (
    <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="text-xl">Overview</span>
        <h3 className="text-lg font-semibold text-indigo-600">Quick Exam View</h3>
      </div>

      <section>
        <p className="mb-3 text-sm font-semibold text-gray-700">
          Sub Topics (Priority Wise)
        </p>

        {Object.entries(result.subTopics).map(([star, topics]) => (
          <div
            key={star}
            className="mb-3 rounded-lg border border-gray-200 bg-gray-50 p-3"
          >
            <p className="mb-1 text-sm font-semibold text-yellow-600">
              {star} Priority
            </p>

            <ul className="ml-4 list-disc space-y-1 text-sm text-gray-700">
              {topics.map((topic, index) => (
                <li key={index}>{topic}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="rounded-lg border border-yellow-200 bg-yellow-50 p-3">
        <p className="mb-1 text-sm font-semibold text-gray-700">Exam Importance</p>
        <span className="text-sm font-bold text-yellow-700">{result.importance}</span>
      </section>

      <section>
        <p className="mb-3 mt-2 text-sm font-semibold text-gray-700">
          Important Questions
        </p>

        <div className="mb-4 rounded-lg border border-purple-200 bg-purple-50 p-3">
          <p className="mb-2 text-sm font-medium text-purple-700">Short Questions</p>
          <ul className="ml-4 list-disc space-y-1 text-sm text-gray-700">
            {result.questions.short.map((question, index) => (
              <li key={index}>{question}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3">
          <p className="mb-2 text-sm font-medium text-indigo-700">Long Questions</p>
          <ul className="ml-4 list-disc space-y-1 text-sm text-gray-700">
            {result.questions.long.map((question, index) => (
              <li key={index}>{question}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default Sidebar;
