const titles = {
  listing: "Modern Villa (example)",
  profile: "Founding profile template",
  transformation: "From dated to destination (example)",
} as const;

type ExampleId = keyof typeof titles;
const keys = Object.keys(titles) as ExampleId[];
function isExampleId(value: string | undefined): value is ExampleId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(titles, value);
}

// The state is deliberately page-local. No account or storage API is called.
export function bindExampleShortlist(root: HTMLElement): () => void {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("button[data-example-shortlist]"));
  const status = root.querySelector<HTMLElement>("[data-shortlist-status]");
  const clear = root.querySelector<HTMLButtonElement>("button[data-shortlist-clear]");
  const ids = buttons.map(button => button.dataset.exampleShortlist);
  if (!status || !clear || buttons.length !== keys.length ||
      ids.some(id => !isExampleId(id)) || new Set(ids).size !== keys.length) {
    buttons.forEach(button => { button.disabled = true; });
    if (clear) clear.disabled = true;
    if (status) status.textContent = "Example shortlist unavailable.";
    return () => {};
  }

  const selected = new Set<ExampleId>();
  const listeners: Array<[HTMLButtonElement, () => void]> = [];
  const render = () => {
    for (const button of buttons) {
      const id = button.dataset.exampleShortlist;
      button.setAttribute("aria-pressed", String(isExampleId(id) && selected.has(id)));
    }
    const labels = keys.filter(id => selected.has(id)).map(id => titles[id]);
    status.textContent = labels.length
      ? `Selected ${labels.length} of ${keys.length}: ${labels.join("; ")}.`
      : "No examples selected.";
    clear.disabled = selected.size === 0;
  };
  for (const button of buttons) {
    const id = button.dataset.exampleShortlist;
    if (!isExampleId(id)) continue;
    const toggle = () => {
      if (selected.has(id)) selected.delete(id);
      else selected.add(id);
      render();
    };
    button.addEventListener("click", toggle);
    listeners.push([button, toggle]);
    button.disabled = false;
  }
  const reset = () => { selected.clear(); render(); };
  clear.addEventListener("click", reset);
  // A document may return from the back-forward cache without unmounting.
  // Clear on pagehide so a later restored visit never revives old selections.
  const page = root.ownerDocument.defaultView;
  page?.addEventListener("pagehide", reset);
  render();

  // Unmount/strict-mode cleanup clears only ephemeral state and bindings.
  return () => {
    for (const [button, listener] of listeners) {
      button.removeEventListener("click", listener);
      button.disabled = true;
    }
    clear.removeEventListener("click", reset);
    page?.removeEventListener("pagehide", reset);
    reset();
  };
}
