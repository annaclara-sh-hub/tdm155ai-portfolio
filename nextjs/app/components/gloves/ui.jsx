"use client";

// Small pieces of the page: the camera bar, the status line, and name/value readouts.

export function CameraBar({ camera, mirror, setMirror, children }) {
  return (
    <div className="cv-bar">
      <label>
        <span>Camera</span>
        <select value={camera.cameraId} onChange={(event) => camera.chooseCamera(event.target.value)}>
          {camera.cameras.length === 0 && <option value="">(none yet)</option>}
          {camera.cameras.map((device, index) => <option key={device.deviceId} value={device.deviceId}>{device.label || `Camera ${index + 1}`}</option>)}
        </select>
      </label>
      {setMirror && (
        <label className="cv-check">
          <input type="checkbox" checked={mirror} onChange={(event) => setMirror(event.target.checked)} /> Mirror
        </label>
      )}
      {children}
    </div>
  );
}

export function Status({ items }) {
  return (
    <p className="cv-status">
      {items.filter((item) => item?.text).map((item, index) => <span key={index} className={`is-${item.tone}`}>{item.text}</span>)}
    </p>
  );
}

// Name/value rows: what the model sees, as numbers.
export function Readout({ rows }) {
  return (
    <dl className="cv-readout">
      {rows.map(([name, value, hot]) => (
        <div key={name} className={hot ? "is-hot" : ""}><dt>{name}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

export function fmt(value, digits = 2) {
  return typeof value === "number" && Number.isFinite(value) ? value.toFixed(digits) : "–";
}
