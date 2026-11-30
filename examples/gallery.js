const byId = (id) => document.getElementById(id);

const themeButton = byId("theme");
themeButton.addEventListener("click", () => {
  const dark = themeButton.getAttribute("aria-pressed") === "true";
  document.documentElement.dataset.theme = dark ? "light" : "dark";
  themeButton.setAttribute("aria-pressed", String(!dark));
});

const deployments = [
  {
    id: "DP-104",
    name: "Search service",
    state: "failed",
    log: "Health check timed out. Previous version is still serving.",
  },
  {
    id: "DP-103",
    name: "Catalogue API",
    state: "healthy",
    log: "Health check passed. Version 18 is serving.",
  },
  {
    id: "DP-102",
    name: "Web client",
    state: "healthy",
    log: "Health check passed. Version 8 is serving.",
  },
];

const stateLabels = { failed: "Failed", healthy: "Healthy", running: "Running" };
const list = byId("deployment-list");
const filter = byId("deploy-filter");
const retryButton = byId("retry");
let selected = deployments[0];

function selectDeployment(deployment) {
  selected = deployment;
  for (const button of list.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.id === selected.id));
  }
  byId("deploy-id").textContent = selected.id;
  byId("deploy-title").textContent = selected.name;
  const status = byId("deploy-status");
  status.dataset.status = selected.state;
  status.textContent = stateLabels[selected.state];
  byId("deploy-log").textContent = selected.log;
  retryButton.hidden = selected.state !== "failed";
}

function renderDeployments() {
  const items = deployments.filter(({ state }) => filter.value === "any" || state === filter.value);
  list.replaceChildren();
  byId("queue-empty").hidden = items.length > 0;

  for (const deployment of items) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const status = document.createElement("span");
    button.dataset.id = deployment.id;
    button.type = "button";
    button.textContent = deployment.name;
    status.textContent = stateLabels[deployment.state];
    button.append(status);
    button.addEventListener("click", () => selectDeployment(deployment));
    item.append(button);
    list.append(item);
  }

  selectDeployment(selected);
}

filter.addEventListener("change", renderDeployments);
retryButton.addEventListener("click", () => {
  selected.state = "running";
  selected.log = "Sample retry queued. Waiting for a new health check.";
  byId("queue-feedback").textContent = `Retry queued for ${selected.name} in the sample data.`;
  renderDeployments();
  const row = list.querySelector('[aria-pressed="true"]');
  (row ?? filter).focus();
});

renderDeployments();

const form = byId("booking-form");
const training = byId("training-id");
const error = byId("training-error");
const reviewTitle = byId("review-title");
const reviewMessage = byId("review-message");
const reviewActions = byId("review-actions");

training.addEventListener("input", () => {
  error.hidden = true;
  training.removeAttribute("aria-invalid");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!/^LAB-\d{4}$/i.test(training.value.trim())) {
    training.setAttribute("aria-invalid", "true");
    error.hidden = false;
    training.focus();
    return;
  }

  reviewTitle.textContent = "Review your request";
  reviewMessage.textContent = `Microscope session at ${byId("slot").value}. Training ID ${training.value.trim().toUpperCase()}. Staff approval is required.`;
  form.hidden = true;
  reviewActions.hidden = false;
  reviewTitle.focus();
});

byId("edit").addEventListener("click", () => {
  reviewTitle.textContent = "Booking summary";
  reviewMessage.textContent = "Your session details will appear here after review.";
  reviewActions.hidden = true;
  form.hidden = false;
  training.focus();
});

byId("confirm").addEventListener("click", () => {
  reviewTitle.textContent = "Request submitted";
  reviewMessage.textContent = "Sample request LAB-502 is pending staff approval.";
  reviewActions.hidden = true;
  reviewTitle.focus();
});

const run = byId("run");
run.addEventListener("click", () => {
  run.disabled = true;
  byId("run-state").textContent = "Searching the sample documents.";
  window.setTimeout(() => {
    byId("run-state").textContent = "Review ready. Two sources found.";
    byId("finding").hidden = false;
    byId("finding-placeholder").hidden = true;
  }, 500);
});

byId("accept").addEventListener("click", () => {
  const state = byId("finding-state");
  state.textContent = "Finding accepted for the sample review.";
  byId("accept").hidden = true;
  state.tabIndex = -1;
  state.focus();
});
