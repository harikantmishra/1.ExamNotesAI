import axios from "axios";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App";
import Navbar from "../components/Navbar";
import { downloadPdf } from "../services/api";

function History() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setLoading(true);
        const res = await axios.post(
          serverUrl + "/api/notes/getnotes",
          {},
          { withCredentials: true }
        );

        const list = Array.isArray(res.data) ? res.data : [];
        setNotes(list);
        if (list.length > 0) {
          setSelectedNoteId(list[0]._id);
        }
      } catch (err) {
        setError("Failed to load notes history.");
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  useEffect(() => {
    if (!selectedNoteId) return;

    const fetchNoteDetail = async () => {
      try {
        setDetailLoading(true);
        const res = await axios.post(
          `${serverUrl}/api/notes/${selectedNoteId}`,
          {},
          { withCredentials: true }
        );

        setSelectedNote({ _id: selectedNoteId, ...res.data });
      } catch (err) {
        setError("Failed to load note details.");
        console.log(err);
      } finally {
        setDetailLoading(false);
      }
    };

    fetchNoteDetail();
  }, [selectedNoteId]);

  const handleDownload = async () => {
    if (!selectedNote) return;
    try {
      await downloadPdf(selectedNote);
    } catch (err) {
      console.log(err);
    }
  };

  const formatTextValue = (value) => {
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean") return String(value);
    if (value == null) return "";
    if (Array.isArray(value)) return value.join("\n\n");

    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  };

  const noteContent = selectedNote?.content;
  const rawNoteText = typeof noteContent === "string" ? noteContent : noteContent?.notes;
  const noteText = rawNoteText ? formatTextValue(rawNoteText) : "";
  const revisionPoints = Array.isArray(noteContent?.revisionPoints)
    ? noteContent.revisionPoints
    : [];
  const subTopics = noteContent?.subTopics;
  const diagram = noteContent?.diagram
    ? formatTextValue(noteContent.diagram.data ?? noteContent.diagram)
    : "";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),transparent_25%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.12),transparent_35%)] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-slate-100 px-6 py-8">
      <Navbar />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-10 rounded-[2rem] border border-white/10 bg-slate-900/95 p-8 shadow-[0_30px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
                Notes history
              </p>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-white">
                Review your saved note sessions.
              </h1>
              <p className="mt-4 text-base leading-7 text-slate-300">
                Select a session from the left panel to inspect the generated notes and download a polished PDF.
              </p>
              {error && (
                <p className="mt-3 text-sm text-orange-300">{error}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate("/notes")}
              className="inline-flex w-full items-center justify-center rounded-2xl bg-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-500 sm:w-auto"
            >
              New Notes
            </button>
          </div>
        </motion.div>

        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="rounded-[2rem] border border-white/10 bg-slate-950/95 p-6 shadow-[0_25px_55px_rgba(0,0,0,0.35)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Your Notes</h2>
                <p className="mt-1 text-sm text-slate-400">Saved sessions</p>
              </div>
              <span className="rounded-2xl bg-slate-900 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-300">
                {notes.length}
              </span>
            </div>

            <div className="mt-8 space-y-3">
              {loading ? (
                <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5 text-sm text-slate-400">
                  Loading history...
                </div>
              ) : notes.length ? (
                notes.map((note) => {
                  const isActive = note._id === selectedNoteId;
                  return (
                    <button
                      key={note._id}
                      onClick={() => setSelectedNoteId(note._id)}
                      className={`w-full rounded-3xl border p-4 text-left transition ${
                        isActive
                          ? "border-cyan-400 bg-cyan-500/10 shadow-[0_10px_25px_rgba(56,189,248,0.18)]"
                          : "border-white/10 bg-slate-950/90 hover:border-white/20 hover:bg-slate-900/95"
                      }`}
                    >
                      <p className="text-sm font-semibold text-white">{note.topic}</p>
                      <p className="mt-2 text-xs text-slate-400">
                        {note.classLevel || "General"}
                        {note.examType ? ` • ${note.examType}` : ""}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                        {note.includeDiagram && <span className="rounded-full bg-slate-800 px-2 py-1">Diagram</span>}
                        {note.includeChart && <span className="rounded-full bg-slate-800 px-2 py-1">Chart</span>}
                        <span className="rounded-full bg-slate-800 px-2 py-1">{note.revisionMode ? "Revision" : "Standard"}</span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5 text-sm text-slate-400">
                  No saved notes yet. Generate a new session to start.
                </div>
              )}
            </div>
          </aside>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_25px_55px_rgba(15,23,42,0.12)]">
            {detailLoading ? (
              <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-10 text-center text-slate-500">
                Loading note details...
              </div>
            ) : selectedNote ? (
              <div className="space-y-8 text-slate-950">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                      Generated Notes
                    </p>
                    <h2 className="mt-3 text-3xl font-bold text-slate-950">{selectedNote.topic}</h2>
                    <p className="mt-3 text-sm text-slate-600">
                      {selectedNote.classLevel || "General level"}
                      {selectedNote.examType ? ` • ${selectedNote.examType}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="rounded-2xl bg-cyan-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-500"
                    >
                      Quick Revision
                    </button>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="rounded-2xl bg-gradient-to-r from-slate-950 via-cyan-700 to-cyan-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:opacity-95"
                    >
                      Download PDF
                    </button>
                  </div>
                </div>

                <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
                  <div className="space-y-6">
                    {noteText ? (
                      <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-slate-950">
                        <h3 className="text-lg font-semibold text-slate-950">Notes</h3>
                        <div className="mt-4 prose prose-sm prose-slate max-w-none text-slate-700">
                          {noteText}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/95 p-6 text-slate-300">
                        <p className="text-sm text-slate-400">No detailed notes available for this session.</p>
                      </div>
                    )}

                    {revisionPoints.length > 0 && (
                      <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-6 text-slate-950">
                        <h3 className="text-lg font-semibold text-slate-950">Revision Points</h3>
                        <ul className="mt-4 space-y-2 text-sm text-slate-600">
                          {revisionPoints.map((point, index) => (
                            <li key={index} className="list-disc pl-5">
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="space-y-6">
                    {subTopics && (
                      <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-6 text-slate-950">
                        <h3 className="text-lg font-semibold text-slate-950">Sub Topics</h3>
                        <div className="mt-4 space-y-4 text-sm text-slate-600">
                          {Object.entries(subTopics).map(([key, topics]) => (
                            <div key={key}>
                              <p className="font-semibold text-slate-950">{key}</p>
                              <p>{Array.isArray(topics) ? topics.join(", ") : topics}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {diagram && (
                      <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-6 text-slate-950">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-lg font-semibold text-slate-950">Diagram</h3>
                          <span className="rounded-full bg-slate-200 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-600">
                            ASCII
                          </span>
                        </div>
                        <pre className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 text-xs leading-6 text-slate-700">
                          {diagram}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/85 p-10 text-center text-slate-400">
                <p className="text-lg font-semibold text-white">Select a note to view details.</p>
                <p className="mt-3 text-sm text-slate-400">Your saved sessions will appear here once loaded.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default History;
