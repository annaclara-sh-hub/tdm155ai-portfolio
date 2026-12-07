import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import { section } from "../../../lib/sections.mjs";

export default function Generic({ cd, readme }) {
  return (
    <div style={{ padding: "120px 40px" }}>
      <h1>{cd.album}</h1>
      <Md doc={readme} source={section(readme, "What I did")} />
      <Taught doc={readme} />
    </div>
  );
}
