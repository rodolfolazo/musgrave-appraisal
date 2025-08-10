document.addEventListener("DOMContentLoaded", () => {
  const nombreInput = document.getElementById("nombreEmpleado");
  const faltasInput = document.getElementById("faltas");
  const faltasEval = document.getElementById("evaluacionFaltas");
  const fileInput = document.getElementById("fileInput");
  const evaluacionesList = document.getElementById("evaluaciones");
  const generateBtn = document.getElementById("generateBtn");

  const comentarioFinal = document.createElement("div");
  comentarioFinal.id = "comentarioFinal";
  comentarioFinal.style.marginTop = "1.5rem";
  comentarioFinal.style.fontWeight = "600";
  comentarioFinal.style.fontSize = "1.1rem";
  evaluacionesList.parentNode.insertBefore(
    comentarioFinal,
    evaluacionesList.nextSibling
  );

  // Evaluate absences
  faltasInput.addEventListener("input", () => {
    const faltas = Number(faltasInput.value);
    faltasEval.textContent =
      faltas > 0
        ? "❌ The employee has registered absences."
        : "✅ No absences.";
    faltasEval.style.color = faltas > 0 ? "#dc3545" : "green";
  });

  // Process CSV on button click
  generateBtn.addEventListener("click", function () {
    const file = fileInput.files[0];
    if (!file) {
      alert("Please upload a CSV file first.");
      return;
    }

    // Hide the button after a successful click
    generateBtn.style.display = "none";

    // Handle manager's comments
    const managerCommentsTextarea = document.getElementById("managerComments");
    const managerCommentsLabel = document.querySelector(
      "label[for='managerComments']"
    );
    const managerComments = managerCommentsTextarea.value;

    if (managerComments.trim() !== "") {
      const finalManagerCommentContainer =
        document.getElementById("finalManagerComment");
      const commentElement = document.createElement("div");

      // Style the comment element
      commentElement.innerHTML = `<p>${managerComments.replace(
        /\n/g,
        "<br>"
      )}</p>`;
      commentElement.style.marginTop = "2rem";
      commentElement.style.padding = "1.5rem";
      commentElement.style.backgroundColor = "#f8f9fa";
      commentElement.style.border = "1px solid #dee2e6";
      commentElement.style.borderRadius = "8px";

      finalManagerCommentContainer.appendChild(commentElement);
    }

    // Remove the textarea and its label
    if (managerCommentsTextarea) managerCommentsTextarea.remove();
    if (managerCommentsLabel) managerCommentsLabel.remove();

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: function (results) {
        const data = results.data;
        const semanas = [],
          cphs = [],
          bsis = [],
          merges = [];
        evaluacionesList.innerHTML = "";

        data.forEach((row) => {
          const semana = row["Week"];
          const cph = Number(row["CPH"]);
          const bsi = Number(row["BSI"]) * 100;
          const merge = Number(row["Merge"]);

          semanas.push(`Week ${semana}`);
          cphs.push(cph);
          bsis.push(bsi);
          merges.push(merge);

          const evalCPH = cph > 100 ? "✅" : "❌";
          const evalBSI =
            bsi >= 125 ? "🎉 Full Bonus" : bsi > 100 ? "✅" : "❌";
          const evalMerge = merge > 125 ? "✅" : "❌";

          const li = document.createElement("li");
          li.innerHTML = `<strong>Week ${semana}:</strong> CPH: ${evalCPH}, BSI: ${evalBSI}, Merge: ${evalMerge}`;
          evaluacionesList.appendChild(li);
        });

        // Calculate averages
        const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
        const promedioCPH = Math.round(avg(cphs));
        const promedioBSI = Math.round(avg(bsis));
        const promedioMerge = Math.round(avg(merges));

        // Final Comment
        let resumen = `📝 <strong>Final Comment:</strong><br>`;
        resumen += `Average CPH: ${promedioCPH}, BSI: ${promedioBSI}, Merge: ${promedioMerge}.<br><br>`;

        resumen +=
          promedioBSI >= 125
            ? "✅ High efficiency: full bonus (BSI).<br>"
            : promedioBSI > 100
            ? "🟡 Acceptable efficiency (BSI), no full bonus.<br>"
            : "❌ Low efficiency (BSI).<br>";

        resumen +=
          promedioMerge > 125
            ? "✅ Active multipicking (Merge)."
            : "❌ Insufficient multipicking level (Merge).";

        comentarioFinal.innerHTML = resumen;

        // Graph KPIs
        renderChart("graficoCPH", "CPH", semanas, cphs, "#0077b6");
        renderChart("graficoBSI", "BSI", semanas, bsis, "#00b4d8");
        renderChart("graficoMerge", "Merge", semanas, merges, "#90e0ef");
      },
    });
  });

  // Chart with labels
  function renderChart(canvasId, label, labels, data, color) {
    const ctx = document.getElementById(canvasId).getContext("2d");

    const options = {
      responsive: true,
      plugins: {
        legend: { display: true },
        tooltip: { enabled: true },
        datalabels: {
          color: "#222",
          anchor: "end",
          align: "top",
          font: { weight: "bold" },
          formatter: (val) => val,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "KPI Value" },
        },
      },
    };

    if (canvasId === "graficoCPH") {
      options.scales.y.ticks = {
        callback: function (value) {
          return value.toFixed(2);
        },
      };
      options.plugins.datalabels.formatter = (val) => val.toFixed(2);
      options.plugins.annotation = {
        annotations: {
          line1: {
            type: "line",
            yMin: 100,
            yMax: 100,
            borderColor: "#dc3545",
            borderWidth: 2,
            borderDash: [6, 6],
            label: {
              content: "Minimum (100)",
              enabled: true,
              position: "end",
              backgroundColor: "rgba(220, 53, 69, 0.7)",
              color: "white",
              font: {
                weight: "bold",
              },
            },
          },
          line2: {
            type: "line",
            yMin: 120,
            yMax: 120,
            borderColor: "#28a745",
            borderWidth: 2,
            borderDash: [6, 6],
            label: {
              content: "Optimum (120)",
              enabled: true,
              position: "end",
              backgroundColor: "rgba(40, 167, 69, 0.7)",
              color: "white",
              font: {
                weight: "bold",
              },
            },
          },
        },
      };
    } else if (canvasId === "graficoBSI") {
      options.scales.y.ticks = {
        callback: function (value) {
          return value + "%";
        },
      };
      options.plugins.datalabels.formatter = (val) => val.toFixed(2) + "%";
      options.plugins.annotation = {
        annotations: {
          line1: {
            type: "line",
            yMin: 100,
            yMax: 100,
            borderColor: "#dc3545",
            borderWidth: 2,
            borderDash: [6, 6],
            label: {
              content: "Minimum (100%)",
              enabled: true,
              position: "end",
              backgroundColor: "rgba(220, 53, 69, 0.7)",
              color: "white",
              font: {
                weight: "bold",
              },
            },
          },
          line2: {
            type: "line",
            yMin: 125,
            yMax: 125,
            borderColor: "#28a745",
            borderWidth: 2,
            borderDash: [6, 6],
            label: {
              content: "Full Bonus (125%)",
              enabled: true,
              position: "end",
              backgroundColor: "rgba(40, 167, 69, 0.7)",
              color: "white",
              font: {
                weight: "bold",
              },
            },
          },
        },
      };
    } else if (canvasId === "graficoMerge") {
      options.scales.y.ticks = {
        callback: function (value) {
          return value.toFixed(2);
        },
      };
      options.plugins.datalabels.formatter = (val) => val.toFixed(2);
      options.plugins.annotation = {
        annotations: {
          line1: {
            type: "line",
            yMin: 125,
            yMax: 125,
            borderColor: "#28a745",
            borderWidth: 2,
            borderDash: [6, 6],
            label: {
              content: "Target (125)",
              enabled: true,
              position: "end",
              backgroundColor: "rgba(40, 167, 69, 0.7)",
              color: "white",
              font: {
                weight: "bold",
              },
            },
          },
        },
      };
    }

    new Chart(ctx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: `${label} per week`,
            data: data,
            backgroundColor: color,
          },
        ],
      },
      options: options,
      plugins: [ChartDataLabels],
    });
  }
});