import Link from "next/link";

const feathers = [
  "           ####",
  "         ##bbww##",
  "       ##bllwwwww#",
  "      #bblwwwwwkw#",
  "      #blwwwwwwkw###",
  " #   #bllwwwwwwwwoyy#",
  " #b##bbllwwwwwppw###",
  "  #bblllbblwwwwww#",
  "  #nblwwlllbwwwww#",
  " #bnnbbbbbbbwwwws#",
  "#bn##nnnnnbwwwws#",
  "##  #bbsssssss##",
  "     ##ssss###",
  "       ####",
  "        o  o",
  "       oo ooo",
];
const palette: Record<string, string> = {
  "#": "#13365c",
  b: "#2777cd",
  l: "#7dd6ff",
  n: "#194a91",
  w: "#fffdf2",
  s: "#b8dcf9",
  k: "#111e34",
  o: "#ea8018",
  y: "#ffd454",
  p: "#ffbfa0",
};
export function Bird({
  width,
  height,
}: { width?: number; height?: number } = {}) {
  return (
    <svg
      className="bird"
      width={width}
      height={height}
      aria-hidden="true"
      viewBox="0 0 21 16"
      shapeRendering="crispEdges"
    >
      {Object.entries(palette).map(([letter, color]) => (
        <path
          key={letter}
          fill={color}
          className={letter === "k" ? "eye" : ""}
          d={feathers
            .flatMap((row, y) =>
              [...row].map((p, x) =>
                p === letter ? "M" + x + " " + y + "h1v1h-1Z" : "",
              ),
            )
            .join("")}
        />
      ))}
    </svg>
  );
}

export function Brand() {
  return (
    <Link className="brand" href="/">
      <Bird />
      Timelines
    </Link>
  );
}
