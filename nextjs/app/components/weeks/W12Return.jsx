"use client";

import { useArchive } from "../shell/ArchiveShell.jsx";

// The last door out of the archive: closes this CD and puts it back on the shelf.
export default function W12Return({ cd }) {
  const { backToShelf } = useArchive();
  return (
    <button type="button" className="w12-return" onClick={() => backToShelf(cd)}>
      Return to the shelf
    </button>
  );
}
