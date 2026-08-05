import React from 'react';
interface LogoProps extends React.SVGProps<SVGSVGElement> {
  width?: number | string;
  height?: number | string;
}

export const Logo = ({ width = 200, height = 200, ...props }: LogoProps) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <defs>
        <mask id="swoosh-mask">
        <rect width="100%" height="100%" fill="white" />
        <path
            d="M 62 148 C 62 110, 85 105, 100 98 C 115 91, 138 85, 138 52 C 134 88, 110 97, 100 104 C 90 111, 66 118, 62 148 Z"
            fill="black"
        />
        </mask>
      </defs>

      <g mask="url(#swoosh-mask)">
        <path
          d="M 100 30 L 78 30 A 8 8 0 0 0 70 38 L 70 70 L 38 70 A 8 8 0 0 0 30 78 L 30 122 A 8 8 0 0 0 38 130 L 70 130 Q 70 175, 100 190 Z"
          fill="#126E46"
        />
        <path
          d="M 100 30 L 122 30 A 8 8 0 0 1 130 38 L 130 70 L 162 70 A 8 8 0 0 1 170 78 L 170 122 A 8 8 0 0 1 162 130 L 130 130 Q 130 175, 100 190 Z"
          fill="#9EF7C9"
        />
      </g>
    </svg>
  );
};

export default Logo;