import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "../../lib/supabaseClient";

export default function ResultsPage() {
  const router = useRouter();
  const { id } = router.query; // attempt id

  const [attempt, setAttempt] = useState(null);
  const [quizTitle, setQuizTitle] = useState("");

  useEffect(() => {
    if (!router.isReady || !id) return;

    const fetchData = async () => {
      // 1) attempt
      const { data: a, error: aErr } = await supabase
        .from("attempts")
        .select("id, quiz_id, score, total, student_name, created_at, finished_at")
        .eq("id", id)
        .single();

      if (aErr || !a) {
        console.error("attempt fetch error:", aErr?.message);
        setAttempt(null);
        return;
      }
      setAttempt(a);

      // 2) quiz title (simple second query)
      const { data: q, error: qErr } = await supabase
        .from("quizzes")
        .select("title")
        .eq("id", a.quiz_id)
        .single();

      if (!qErr && q) setQuizTitle(q.title);
    };

    fetchData();
  }, [router.isReady, id]);

  if (!router.isReady) return <p>Loading result…</p>;
  if (!attempt) return <p>No result found.</p>;

  const when =
    attempt.finished_at || attempt.created_at
      ? new Date(attempt.finished_at || attempt.created_at)
      : null;

  const pass = Number(attempt.score) >= Number(attempt.total) / 2;

  return (
    <div style={{ margin: "40px" }}>
      <h1>🎓 Quiz Results</h1>

      <p>
        <strong>Attempt ID:</strong> {attempt.id}
      </p>
      {attempt.student_name ? (
        <p>
          <strong>Student:</strong> {attempt.student_name}
        </p>
      ) : null}
      {quizTitle ? (
        <p>
          <strong>Quiz:</strong> {quizTitle}
        </p>
      ) : null}
      <p>
        <strong>Date:</strong>{" "}
        {when ? when.toLocaleString() : "—"}
      </p>
      <h2>
        Score: {attempt.score} / {attempt.total}
      </h2>

      {pass ? (
        <h3 style={{ color: "green" }}>🎉 Congratulations, you passed!</h3>
      ) : (
        <h3 style={{ color: "crimson" }}>❌ Sorry, you did not pass.</h3>
      )}

      <button onClick={() => router.push("/student")} style={{ marginTop: 20 }}>
        Back to Dashboard
      </button>
    </div>
  );
}
