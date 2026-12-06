import { Link } from 'react-router-dom';

export default function Logo({ dark = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#087A50] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L19.5 6.8V15.2L12 21.5L4.5 15.2V6.8L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 12.2L11 14.7L15.8 9.6"
            stroke="#C6A66B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-lg font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-[#064B36]'
          }`}
        >
          SAHULAT
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${
            dark ? 'text-[#C6A66B]' : 'text-[#52605A]'
          }`}
        >
          Pakistan
        </span>
      </span>
    </Link>
  );
}
