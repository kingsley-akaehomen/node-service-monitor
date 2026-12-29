
const uptimeElement = document.getElementById("uptime");
const memoryElement = document.getElementById("memory");
const statusElement = document.getElementById("status-text");
const badgeElement = document.getElementById("status-badge");

function formatUptime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return `${hours}h ${minutes}m ${secs}s`;
}

async function updateDashboard() {
  try {
    const response = await fetch("/api/status");

    if (!response.ok) {
      throw new Error("Unable to retrieve service status");
    }

    const data = await response.json();

    uptimeElement.textContent = formatUptime(data.uptime);

    memoryElement.textContent =
      `${(data.memoryUsage.rss / 1024 / 1024).toFixed(2)} MB`;

    statusElement.textContent = "All systems operational";

    badgeElement.textContent = "Healthy";
    badgeElement.classList.remove("error");

    document.getElementById("environment").textContent =
      data.environment;

    document.getElementById("port").textContent =
      data.port;

    document.getElementById("updated").textContent =
      new Date(data.timestamp).toLocaleTimeString();

  } catch (error) {
    statusElement.textContent = "Service unavailable";

    badgeElement.textContent = "Offline";
    badgeElement.classList.add("error");

    document.getElementById("updated").textContent =
      new Date().toLocaleTimeString();

    console.error(error);
  }
}

// Update dashboard every 5 seconds
updateDashboard();
setInterval(updateDashboard, 5000);
