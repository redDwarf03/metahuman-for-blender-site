// Pictures open bigger in a dialog; without JavaScript the link opens the file.
export function viewer() {
  const dlg = document.getElementById("viewer");
  if (!dlg?.showModal) return;
  const img = dlg.querySelector("img"), cap = dlg.querySelector("p");
  for (const a of document.querySelectorAll("a.zoom")) {
    a.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      img.src = a.href;
      cap.textContent = img.alt = a.querySelector("img").alt;
      dlg.showModal();
    });
  }
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("button")) dlg.close(); });
}
