import { useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import TopicForm from "../components/TopicForm";
import Sidebar from "./SideBar.jsx";
import FinalResult from "./FinalResult.jsx";

function Notes() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.12),transparent_35%)] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-slate-100 px-6 py-8">
      <Navbar />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-10 overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/95 p-8 shadow-[0_30px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
                Notes Studio
              </p>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-white">
                Create beautiful, exam-ready notes instantly.
              </h1>
              <p className="mt-4 text-base leading-7 text-slate-300">
                Generate structured study notes, diagrams, revision points, and printable PDFs with one click.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/history")}
              className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-violet-400/30 sm:w-auto"
            >
              View Your Notes
            </button>
          </div>
        </motion.div>

        <motion.div className="mb-12 rounded-[2rem] bg-slate-950/95 p-8 shadow-[0_30px_60px_rgba(0,0,0,0.3)] border border-slate-700">
          <TopicForm
            loading={loading}
            setResult={setResult}
            setLoading={setLoading}
            setError={setError}
          />

          {error ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {error}
            </div>
          ) : null}
        </motion.div>

        {result ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid gap-6 lg:grid-cols-4"
          >
            <div className="lg:col-span-1">
              <Sidebar result={result.content || result} />
            </div>

            <div className="lg:col-span-3 space-y-6">
              <div className="rounded-[2rem] bg-slate-950/95 p-6 shadow-[0_15px_40px_rgba(0,0,0,0.2)] border border-slate-700">
                <FinalResult result={result} />
              </div>
            </div>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}

export default Notes;
