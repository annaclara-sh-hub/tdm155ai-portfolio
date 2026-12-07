import Generic from "./Generic.jsx";
import Week01 from "./Week01.jsx";
import Week02 from "./Week02.jsx";

export const layouts = { ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, Generic])), 1: Week01, 2: Week02 };
