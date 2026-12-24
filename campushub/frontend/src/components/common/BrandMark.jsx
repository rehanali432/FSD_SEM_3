export default function BrandMark({ subtitle = "Academic Desk", light = false }) {
  return (
    <div className="brand-mark">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="8"
          fill={light ? "#F7F5F0" : "#14534D"}
        />
        <path
          d="M9.5 10.5C9.5 9.67 10.17 9 11 9H17V26.5C15.4 25.4 13.1 25 10.5 25.4C9.9 25.5 9.5 25 9.5 24.4V10.5Z"
          fill={light ? "#14534D" : "#F7F5F0"}
        />
        <path
          d="M26.5 10.5C26.5 9.67 25.83 9 25 9H19V26.5C20.6 25.4 22.9 25 25.5 25.4C26.1 25.5 26.5 25 26.5 24.4V10.5Z"
          fill={light ? "#28726B" : "#DCEEEB"}
        />
        <path d="M22.5 9V16L20.75 14.7L19 16V9H22.5Z" fill="#D97706" />
      </svg>
      <div>
        <span
          className="brand-title"
          style={light ? { color: "#F7F5F0" } : undefined}
        >
          CampusHub
        </span>
        {subtitle && (
          <span
            className="brand-semester"
            style={light ? { color: "#CBE4E1" } : undefined}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
