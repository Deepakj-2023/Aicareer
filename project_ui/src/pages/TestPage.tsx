import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, Calendar } from 'lucide-react';

interface Question {
  question: string;
  options: string[];
  answer: string; // correct answer from baAckend
}

const TestPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<string[]>([]); // user-selected answers
  const [result, setResult] = useState<{ score: number; status: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchTest = async () => {
      if (!id) return;
      try {
        const res = await fetch(`http://127.0.0.1:8000/generate-test/${id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ testId: id }),
        });

        if (!res.ok) throw new Error('Failed to generate test');
        const data = await res.json();

        if (!data.questions || data.questions.length === 0) {
          setError('No questions found for this test.');
        } else {
          setQuestions(data.questions);
          setAnswers(Array(data.questions.length).fill('')); // initialize empty answers
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    fetchTest();
  }, [id]);

 const handleSelectOption = (qIndex: number, optionIndex: number) => {
  const newAnswers = [...answers];
  newAnswers[qIndex] = String.fromCharCode(65 + optionIndex); // 0 -> "A", 1 -> "B", etc.
  setAnswers(newAnswers);
};




  const handleSubmit = async () => {
    if (!id) return;
    setSubmitting(true);

    try {
      const res = await fetch(`http://127.0.0.1:8000/submit-test/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });

      if (!res.ok) throw new Error('Failed to submit test');
      const data = await res.json();
      setResult({ score: data.score, status: data.status });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-white text-center py-20">Loading test...</div>;
  if (error) return <div className="text-red-400 text-center py-20">{error}</div>;

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Test Questions</h1>

        {questions.map((q, idx) => (
          <div key={idx} className="bg-white/10 rounded-xl p-4 mb-4 text-white">
            <p className="font-semibold">{idx + 1}. {q.question}</p>
            <ul className="list-none mt-2 space-y-2">
              {q.options.map((opt, i) => (
  <li key={i}>
    <button
      className={`w-full text-left p-2 rounded-lg border 
        ${answers[idx] === String.fromCharCode(65 + i) ? 'bg-blue-600 text-white' : 'bg-white/10 text-gray-300'}
        hover:bg-blue-500 hover:text-white transition-all`}
      onClick={() => handleSelectOption(idx, i)} // pass index instead of full text
    >
      {opt}
    </button>
  </li>
))}

            </ul>
          </div>
        ))}

        {!result ? (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="mt-4 w-full py-3 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-500 transition-all"
          >
            {submitting ? 'Submitting...' : 'Submit Test'}
          </button>
        ) : (
          <div className="mt-6 bg-white/10 p-4 rounded-xl text-white">
            <p className="text-xl font-semibold">Test Completed!</p>
            <p>Score: {result.score}%</p>
            <p>Status: {result.status}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestPage;
