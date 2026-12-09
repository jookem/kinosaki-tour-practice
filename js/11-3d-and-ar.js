/*
 * 11. 3D view
 *
 * What it does
 *   - Opens 3d.html in a full-screen frame at the current stop (#stop-3) or the whole route (#overview),
 *     and closes it when the 3D page sends {kt3d: "close"}.
 *   - The AR camera (ar.html) is opened from the self-guided tour, in js/12-self-guided-tour.js.
 */

function open3d() {
  stopSpeech();
  const m = (STOPS[idx].id || "").match(/^s(\d+)$/),
    h = m ? "#stop-" + m[1] : "#overview",
    f = document.getElementById("f3d");
  document.getElementById("v3d").hidden = false;
  if (!f.src) f.src = "3d.html" + h;
  else {
    try {
      f.contentWindow.location.hash = h;
    } catch (e) {
      f.src = "3d.html" + h;
    }
  }
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".map3d")) open3d();
});
addEventListener("message", (e) => {
  if (e.data && e.data.kt3d === "close") document.getElementById("v3d").hidden = true;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.getElementById("v3d").hidden)
    document.getElementById("v3d").hidden = true;
});
