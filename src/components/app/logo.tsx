export function Logo(props: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M99,20C99,9.5,82,0,50,0S1,9.5,1,20s17,20,49,20S99,30.5,99,20z M1,20H99" />
    </svg>
  );
}
