import { limitLabel } from "../utils/format.js";

export function LimitMeter({ label, used = 0, limit }) {
  const unlimited = limit === "Infinity" || limit === Infinity || limit === "unlimited";
  const max = unlimited ? Math.max(used, 1) : Number(limit || 1);
  const percent = unlimited ? 18 : Math.min((used / max) * 100, 100);

  return (
    <div className="limit-meter">
      <div>
        <span>{label}</span>
        <strong>
          {used}/{limitLabel(limit)}
        </strong>
      </div>
      <div className="meter-track">
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
