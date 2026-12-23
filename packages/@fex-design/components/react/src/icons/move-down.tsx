import type { SVGProps } from "react";

export function MoveDownIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="2"
  strokeLinecap="round"
  strokeLinejoin="round" className={className} {...props}>
  <path d="m8 18 4 4 4-4" />
  <path d="M12 2v20" />
</svg>
  );
}
