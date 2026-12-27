(() => {
  const select = document.getElementById("language-select");
  if (!select) return;

  select.addEventListener("change", () => {
    const destination = select.value;
    if (!destination.startsWith("/")) return;
    try {
      localStorage.setItem("versaliate-language", select.options[select.selectedIndex]?.textContent ?? "");
    } catch {
      // Language navigation works even when browser storage is unavailable.
    }
    const anchor = location.hash;
    const keep = /^#(catalog(\?.*)?|roadmap|era-\d+|veloris|system-paper|codex-library|journey|field-notes|prototype|development|versalox|about)$/.test(anchor);
    // A station filter uses a translated display name. Keep invariant IDs and remove this filter.
    if (anchor.startsWith('#catalog?')) {
      const query = new URLSearchParams(anchor.slice(9));
      query.delete('station');
      window.location.assign(destination + '#catalog?' + query.toString());
    } else {
      window.location.assign(destination + (keep ? anchor : ''));
    }
  });
})();
