const results = document.getElementById("results");
const camera = document.getElementById("camera");
const addBox = document.getElementById("addBox");
const searchBox = document.getElementById("searchBox");
const productName = document.getElementById("productName");
const productImage = document.getElementById("productImage");

function showAdd() {
  addBox.style.display = "block";
  searchBox.style.display = "none";
}

function showSearch() {
  addBox.style.display = "none";
  searchBox.style.display = "flex";
  startCamera();
}

async function uploadProduct() {
  const form = new FormData();
  form.append("name", productName.value);
  form.append("image", productImage.files[0]);

  await fetch("/save-image-vector", {
    method: "POST",
    body: form,
  });

  alert("Saved");
}
async function startCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment" },
  });
  camera.srcObject = stream;

  setInterval(captureFrame, 1500); // every 1.5s
}

async function captureFrame() {
  const canvas = document.getElementById("canvas");
  canvas.width = camera.videoWidth;
  canvas.height = camera.videoHeight;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(camera, 0, 0);

  canvas.toBlob(sendFrame, "image/jpeg", 0.6);
}

async function sendFrame(blob) {
  try {
    const form = new FormData();
    form.append("image", blob);

    const res = await fetch("/search-by-image", {
      method: "POST",
      body: form,
    });

    // console.log("Response status:", res.status);
    // console.log("Response headers:", [...res.headers.entries()]);

    const matches = await res.json();
    // console.log("Matches:", matches);

    renderResults(matches);
  } catch (err) {
    console.error("Error fetching matches:", err);
  }
}

function renderResults(items) {
  results.innerHTML = "";

  items.forEach((p) => {
    const div = document.createElement("div");
    div.innerHTML = `
      <strong>${p.name}</strong><br>
      Similarity: ${(p.similarity * 100).toFixed(1)}%
      <hr>
    `;
    results.appendChild(div);
  });
}
