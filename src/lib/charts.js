// Small SVG charts with no library. Drawn at the real width of the box,
// so text stays the same size on a phone and a laptop.
const NS = "http://www.w3.org/2000/svg";

function svg(tag, attrs, text) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

// 112460000 -> "11.2Cr", 1840000 -> "18.4L"
export function compact(rupees) {
  const n = Math.abs(rupees);
  const sign = rupees < 0 ? "−" : "";
  const trim = (v) => String(Number(v.toFixed(v >= 100 ? 0 : 1)));
  if (n >= 1e7) return `${sign}${trim(n / 1e7)}Cr`;
  if (n >= 1e5) return `${sign}${trim(n / 1e5)}L`;
  return `${sign}${Math.round(n / 1000)}K`;
}

// rows: [{label, value, missing, marked}]. kind: "bar" or "line".
export function drawChart(box, rows, { kind, format, title }) {
  const width = Math.max(box.clientWidth, rows.length * 34);
  const height = 220, top = 22, bottom = 26;
  const values = rows.filter((r) => !r.missing).map((r) => r.value);
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  const range = max - min || 1;
  const pad = min < 0 ? 16 : 0; // room for labels under negative values
  const y = (v) => top + ((max - v) / range) * (height - top - bottom - pad);
  const slot = width / rows.length;
  const x = (i) => slot * i + slot / 2;

  const chart = svg("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": `${title}. The table below has every figure.` });
  chart.append(svg("line", { x1: 0, x2: width, y1: y(0), y2: y(0), class: "axis" }));

  let path = "";
  let broken = true;
  rows.forEach((row, i) => {
    chart.append(svg("text", { x: x(i), y: height - 6, class: "tick" }, row.label));
    if (row.missing) {
      chart.append(svg("text", { x: x(i), y: y(0) - 8, class: "tick" }, "no data"));
      broken = true;
      return;
    }
    const v = row.value;
    const tone = v < 0 ? "neg" : "pos";
    if (kind === "bar") {
      const w = Math.min(slot * 0.6, 48);
      chart.append(svg("rect", { x: x(i) - w / 2, y: Math.min(y(v), y(0)), width: w, height: Math.max(2, Math.abs(y(v) - y(0))), rx: 3, class: tone }));
    } else {
      path += `${broken ? "M" : "L"}${x(i)},${y(v)} `;
      chart.append(svg("circle", { cx: x(i), cy: y(v), r: 4, class: tone }));
      broken = false;
    }
    const labelY = v < 0 ? y(v) + 14 : y(v) - 7;
    chart.append(svg("text", { x: x(i), y: labelY, class: "val" }, `${format(v)}${row.marked ? "*" : ""}`));
  });
  if (path) chart.append(svg("path", { d: path, class: "trend" }));
  box.replaceChildren(chart);
  box.scrollLeft = box.scrollWidth; // long histories open at the latest year
}
