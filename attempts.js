import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";

export default function StudentDashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [attemptsByQuiz, setAttemptsByQuiz] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      // quizzes
      const { data: qz } = await supabase
        .from("quizzes")
        .select("id, title, description, duration, created_at")
        .order("created_at", { ascending: false });
      setQuizzes(qz || []);

      // user id
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData?.user?.id || null;

      // latest attempts (for this user)
      if (uid) {
        const { data: atts } = await supabase
          .from("attempts")
          .select("id, quiz_id, score, total, created_at")
          .order("created_at", { ascending: false });
        const map = {};
        (atts || []).forEach((a) => {
          if (!map[a.quiz_id]) map[a.quiz_id] = a; // keep latest per quiz
        });
        setAttemptsByQuiz(map);
      }

      setLoading(false);
    };

    load();
  }, []);

  if (loading) return <p>Loading…</p>;

  return (
    <div style={{ margin: 20 }}>
      <h1>🎓 Student Dashboard</h1>
      <ul>
        {quizzes.map((q) => {
          const att = attemptsByQuiz[q.id];
          return (
            <li key={q.id} style={{ marginBottom: 16 }}>
              <strong>{q.title}</strong> — {q.description} — {q.duration} mins
              <br />
              {att ? (
                <>
                  Last attempt: {att.score}/{att.total} &nbsp;
                  <Link href={`/results/${att.id}`}>
                    <button>View Results</button>
                  </Link>
                </>
              ) : (
                <Link href={`/quiz/${q.id}`}>
                  <button>Start Quiz</button>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
