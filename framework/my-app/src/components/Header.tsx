import { useState, type CSSProperties, type ReactNode } from "react";

const SNOWFLAKE_IMAGE = "snowflake.png";
const SNOWFLAKE_COUNT = 30;

export const Header = ({ children }: { children?: ReactNode }) => {
  const [snowflakes, setSnowflakes] = useState<CSSProperties[]>([]);

  return (
    <header
      className="header"
      onClick={() => {
        if (snowflakes.length) return;

        const flakes: CSSProperties[] = [];
        for (let count = 0; count < SNOWFLAKE_COUNT; count++) {
          flakes.push({
            left: `${Math.random() * 100}vw`,
            top: `${-32 - Math.random() * 32}px`,
            animationDuration: `${5 + Math.random() * 5}s`,
          });
        }
        setSnowflakes(flakes);
      }}
    >
      {children}
      {snowflakes.map((snowflake, index) => (
        <img
          key={index}
          className="flake"
          src={SNOWFLAKE_IMAGE}
          alt=""
          aria-hidden="true"
          style={snowflake}
        />
      ))}
    </header>
  );
};
