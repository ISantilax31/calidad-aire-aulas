const els = {
  co2: document.getElementById("co2Value"),
  temp: document.getElementById("tempValue"),
  hum: document.getElementById("humValue"),
  pm: document.getElementById("pmValue"),
  co2Status: document.getElementById("co2Status"),
  pmStatus: document.getElementById("pmStatus"),
  occupancy: document.getElementById("occupancy"),
  occupancyValue: document.getElementById("occupancyValue"),
  threshold: document.getElementById("threshold"),
  thresholdValue: document.getElementById("thresholdValue"),
  outdoorPollution: document.getElementById("outdoorPollution"),
  outdoorPollutionValue: document.getElementById("outdoorPollutionValue"),
  autoButton: document.getElementById("autoButton"),
  manualButton: document.getElementById("manualButton"),
  fanPower: document.getElementById("fanPower"),
  fanPowerValue: document.getElementById("fanPowerValue"),
  fanState: document.getElementById("fanState"),
  fanReason: document.getElementById("fanReason"),
  fanIcon: document.getElementById("fanIcon"),
  resetButton: document.getElementById("resetButton"),
  exportButton: document.getElementById("exportButton"),
  chart: document.getElementById("co2Chart"),
  simulationTime: document.getElementById("simulationTime"),
  logBody: document.getElementById("logBody")
};

let state = {
  co2: 650,
  temp: 23,
  hum: 50,
  pm: 8,
  auto: true,
  fan: 0,
  seconds: 0,
  history: [],
  rows: []
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function noise(amount) {
  return (Math.random() - 0.5) * amount;
}

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateControls() {
  els.occupancyValue.textContent = els.occupancy.value;
  els.thresholdValue.textContent = `${els.threshold.value} ppm`;
  els.outdoorPollutionValue.textContent = `${els.outdoorPollution.value} %`;
  els.fanPowerValue.textContent = `${Math.round(state.fan)} %`;
}

function calculateAutomaticFan() {
  const threshold = Number(els.threshold.value);
  const excess = state.co2 - threshold;

  if (excess <= -100) return 0;
  if (excess < 0) return 20;
  return clamp(35 + excess * 0.12, 35, 100);
}

function simulateStep() {
  const people = Number(els.occupancy.value);
  const outdoor = Number(els.outdoorPollution.value);

  if (state.auto) {
    state.fan = calculateAutomaticFan();
    els.fanPower.value = state.fan;
  } else {
    state.fan = Number(els.fanPower.value);
  }

  const generation = people * 0.46;
  const naturalLoss = (state.co2 - 420) * 0.004;
  const forcedLoss = state.fan * 0.11;

  state.co2 += generation - naturalLoss - forcedLoss + noise(7);
  state.co2 = clamp(state.co2, 410, 2500);

  const occupancyHeat = people * 0.012;
  const cooling = state.fan * 0.006;
  state.temp += occupancyHeat - cooling + (23 - state.temp) * 0.03 + noise(0.12);
  state.temp = clamp(state.temp, 16, 35);

  state.hum += people * 0.008 - state.fan * 0.006 + (50 - state.hum) * 0.02 + noise(0.3);
  state.hum = clamp(state.hum, 25, 85);

  const targetPM = 5 + outdoor * 0.25 + people * 0.08;
  const ventilationPMEffect = state.fan > 0 ? (outdoor > 55 ? 0.06 : -0.08) * state.fan : 0;
  state.pm += (targetPM - state.pm) * 0.08 + ventilationPMEffect + noise(0.8);
  state.pm = clamp(state.pm, 1, 120);

  state.seconds += 2;

  state.history.push({
    t: state.seconds,
    co2: state.co2,
    threshold: Number(els.threshold.value)
  });

  if (state.history.length > 90) state.history.shift();

  if (state.seconds % 10 === 0) {
    addLogRow();
  }

  render();
}

function render() {
  els.co2.textContent = `${Math.round(state.co2)} ppm`;
  els.temp.textContent = `${state.temp.toFixed(1)} °C`;
  els.hum.textContent = `${Math.round(state.hum)} %`;
  els.pm.textContent = `${state.pm.toFixed(1)} µg/m³`;
  els.simulationTime.textContent = formatTime(state.seconds);

  const threshold = Number(els.threshold.value);

  els.co2Status.className = "";
  if (state.co2 < 800) {
    els.co2Status.textContent = "Bueno";
    els.co2Status.classList.add("good");
  } else if (state.co2 < threshold) {
    els.co2Status.textContent = "Moderado";
    els.co2Status.classList.add("warn");
  } else {
    els.co2Status.textContent = "Ventilación requerida";
    els.co2Status.classList.add("bad");
  }

  els.pmStatus.className = "";
  if (state.pm < 15) {
    els.pmStatus.textContent = "Bajo";
    els.pmStatus.classList.add("good");
  } else if (state.pm < 35) {
    els.pmStatus.textContent = "Moderado";
    els.pmStatus.classList.add("warn");
  } else {
    els.pmStatus.textContent = "Elevado";
    els.pmStatus.classList.add("bad");
  }

  if (state.fan > 0) {
    els.fanState.textContent = `Ventilación activa — ${Math.round(state.fan)} %`;
    els.fanIcon.classList.add("spinning");

    if (state.auto) {
      els.fanReason.textContent =
        state.co2 >= threshold
          ? "Activada automáticamente por concentración elevada de CO₂."
          : "Ventilación preventiva próxima al umbral.";
    } else {
      els.fanReason.textContent = "Potencia definida manualmente por el usuario.";
    }
  } else {
    els.fanState.textContent = "Ventilación apagada";
    els.fanIcon.classList.remove("spinning");
    els.fanReason.textContent = state.auto
      ? "CO₂ dentro del rango configurado."
      : "Modo manual con potencia en 0 %.";
  }

  updateControls();
  drawChart();
}

function drawChart() {
  const canvas = els.chart;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const pad = 55;

  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = "#dfe5ee";
  ctx.lineWidth = 1;
  ctx.font = "16px system-ui";
  ctx.fillStyle = "#6b7588";

  const minY = 400;
  const maxY = 1800;

  for (let yv = 400; yv <= 1800; yv += 200) {
    const y = pad + (maxY - yv) / (maxY - minY) * (h - pad * 2);
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(w - pad, y);
    ctx.stroke();
    ctx.fillText(`${yv}`, 8, y + 5);
  }

  if (state.history.length < 2) return;

  const xs = state.history.map((_, i) =>
    pad + i / Math.max(1, state.history.length - 1) * (w - pad * 2)
  );

  ctx.strokeStyle = "#25324a";
  ctx.lineWidth = 4;
  ctx.beginPath();

  state.history.forEach((p, i) => {
    const y = pad + (maxY - p.co2) / (maxY - minY) * (h - pad * 2);
    if (i === 0) ctx.moveTo(xs[i], y);
    else ctx.lineTo(xs[i], y);
  });

  ctx.stroke();

  const threshold = Number(els.threshold.value);
  const ty = pad + (maxY - threshold) / (maxY - minY) * (h - pad * 2);

  ctx.strokeStyle = "#a15c00";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(pad, ty);
  ctx.lineTo(w - pad, ty);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#a15c00";
  ctx.fillText(`Umbral: ${threshold} ppm`, w - 220, ty - 10);
}

function addLogRow() {
  const row = {
    time: formatTime(state.seconds),
    co2: Math.round(state.co2),
    temp: state.temp.toFixed(1),
    hum: Math.round(state.hum),
    pm: state.pm.toFixed(1),
    fan: Math.round(state.fan)
  };

  state.rows.unshift(row);
  if (state.rows.length > 20) state.rows.pop();

  els.logBody.innerHTML = state.rows.map(r => `
    <tr>
      <td>${r.time}</td>
      <td>${r.co2} ppm</td>
      <td>${r.temp} °C</td>
      <td>${r.hum} %</td>
      <td>${r.pm} µg/m³</td>
      <td>${r.fan} %</td>
    </tr>
  `).join("");
}

function setMode(auto) {
  state.auto = auto;
  els.autoButton.classList.toggle("active", auto);
  els.manualButton.classList.toggle("active", !auto);
  els.fanPower.disabled = auto;

  if (auto) {
    state.fan = calculateAutomaticFan();
    els.fanPower.value = state.fan;
  }
  render();
}

function resetSimulation() {
  state.co2 = 650;
  state.temp = 23;
  state.hum = 50;
  state.pm = 8;
  state.fan = 0;
  state.seconds = 0;
  state.history = [];
  state.rows = [];
  els.logBody.innerHTML = "";
  els.fanPower.value = 0;
  setMode(true);
}

function exportCSV() {
  const allRows = [...state.rows].reverse();
  const header = "Tiempo,CO2_ppm,Temperatura_C,Humedad_pct,PM2_5_ug_m3,Ventilacion_pct\n";
  const lines = allRows.map(r =>
    `${r.time},${r.co2},${r.temp},${r.hum},${r.pm},${r.fan}`
  ).join("\n");

  const blob = new Blob([header + lines], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "datos_calidad_aire.csv";
  a.click();
  URL.revokeObjectURL(url);
}

els.occupancy.addEventListener("input", updateControls);
els.threshold.addEventListener("input", render);
els.outdoorPollution.addEventListener("input", updateControls);
els.fanPower.addEventListener("input", () => {
  if (!state.auto) {
    state.fan = Number(els.fanPower.value);
    render();
  }
});
els.autoButton.addEventListener("click", () => setMode(true));
els.manualButton.addEventListener("click", () => setMode(false));
els.resetButton.addEventListener("click", resetSimulation);
els.exportButton.addEventListener("click", exportCSV);

resetSimulation();
setInterval(simulateStep, 800);
