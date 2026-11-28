import { useEffect, useState } from "react";
import { ArrowRight, Check, RotateCcw, Sparkles, X } from "lucide-react";
import { difficultyMixForExam, selectQuestions, subjectsForExam } from "../lib/data";
import type { PracticeQuestion } from "../lib/types";

type PracticeViewProps = {
  examSlug: string;
  onComplete: () => void;
};

export function PracticeView({ examSlug, onComplete }: PracticeViewProps) {
  const subjects = subjectsForExam(examSlug);
  const [subject, setSubject] = useState(subjects[0] ?? "General");
  const [questions, setQuestions] = useState<PracticeQuestion[]>(() => selectQuestions(subjects[0] ?? "General", examSlug, 5));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const mix = difficultyMixForExam(examSlug);
  const question = questions[index];

  useEffect(() => {
    setQuestions(selectQuestions(subject, examSlug, 5));
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }, [examSlug, subject]);

  const choose = (optionIndex: number) => {
    if (selected !== null) return;
    setSelected(optionIndex);
    if (optionIndex === question.answer) setScore((previous) => previous + 1);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      onComplete();
      return;
    }
    setIndex((previous) => previous + 1);
    setSelected(null);
  };

  const restart = () => {
    setQuestions(selectQuestions(subject, examSlug, 5));
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="view-stack">
      <header className="view-heading">
        <div>
          <p className="eyebrow">Practice · original PYQ-style</p>
          <h1>Five questions, one clear step.</h1>
          <p className="subtle">Single-correct MCQs. Labelled as practice, never presented as actual previous-year papers.</p>
        </div>
        <div className="mix-pill">
          Mix · {mix.easy}% easy / {mix.medium}% medium / {mix.hard}% hard
        </div>
      </header>

      <div className="chip-row subject-row">
        {subjects.map((item) => (
          <button
            type="button"
            key={item}
            className={`chip ${item === subject ? "chip-selected" : ""}`}
            onClick={() => setSubject(item)}
            aria-pressed={item === subject}
          >
            {item}
          </button>
        ))}
      </div>

      {finished ? (
        <section className="practice-result">
          <div className="result-icon"><Sparkles size={26} /></div>
          <p className="eyebrow">Set complete</p>
          <h2>{score}/{questions.length} correct</h2>
          <p className="subtle">Every question reviewed is progress. No rank, no comparison — just the next set whenever you're ready.</p>
          <button type="button" className="primary-button" onClick={restart}>
            Another set <RotateCcw size={16} />
          </button>
        </section>
      ) : question ? (
        <section className="practice-card">
          <div className="practice-top">
            <span>Question {index + 1} of {questions.length}</span>
            <span className={`difficulty difficulty-${question.difficulty}`}>{question.difficulty}</span>
          </div>
          <p className="eyebrow">{question.subject} · {question.topic}</p>
          <h2>{question.prompt}</h2>
          <div className="answer-grid">
            {question.options.map((option, optionIndex) => {
              const isCorrect = optionIndex === question.answer;
              const isChosen = optionIndex === selected;
              const state = selected === null ? "" : isCorrect ? "answer-correct" : isChosen ? "answer-wrong" : "answer-dim";
              return (
                <button
                  type="button"
                  key={option}
                  className={`answer-option ${state}`}
                  onClick={() => choose(optionIndex)}
                  disabled={selected !== null}
                >
                  <span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                  <span>{option}</span>
                  {selected !== null && isCorrect ? <Check size={16} /> : null}
                  {selected !== null && isChosen && !isCorrect ? <X size={16} /> : null}
                </button>
              );
            })}
          </div>
          <div className="practice-feedback" aria-live="polite">
            {selected === null ? (
              <p className="subtle">Choose one answer. Feedback appears immediately.</p>
            ) : (
              <>
                <p className={selected === question.answer ? "feedback-good" : "feedback-fix"}>
                  {selected === question.answer ? "Clean hit. " : "Good try — here's the fix. "}{question.explanation}
                </p>
                <button type="button" className="primary-button" onClick={next}>
                  {index + 1 >= questions.length ? "Finish set" : "Next question"} <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>
        </section>
      ) : (
        <section className="empty-state">
          <h2>No questions here yet</h2>
          <p className="subtle">Choose another subject or rebuild the plan.</p>
        </section>
      )}
    </div>
  );
}
