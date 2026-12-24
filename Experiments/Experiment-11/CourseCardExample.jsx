import { useEffect, useState } from "react";

// Reusable child component receiving props
function CourseSummaryRow({ code, title, credits, onSelect }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
      <div>
        <strong>{code}</strong> — {title} ({credits} credits)
      </div>
      <button type="button" onClick={() => onSelect(code)}>
        Select
      </button>
    </div>
  );
}

// Parent component managing state, filtering, and side effects
export default function CourseFilterExample({ initialCourses = [] }) {
  const [query, setQuery] = useState("");
  const [selectedCode, setSelectedCode] = useState("");

  useEffect(() => {
    if (selectedCode) {
      document.title = `Selected ${selectedCode}`;
    }
  }, [selectedCode]);

  const filtered = initialCourses.filter((course) =>
    `${course.code} ${course.title}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section>
      <h2>React Props &amp; Hooks Demo</h2>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter courses..."
      />

      {filtered.map((course) => (
        <CourseSummaryRow
          key={course.code}
          code={course.code}
          title={course.title}
          credits={course.credits}
          onSelect={setSelectedCode}
        />
      ))}
    </section>
  );
}
