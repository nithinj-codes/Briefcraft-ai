export async function copyText(text) {
  const value = String(text ?? "");
  if (!value) return true;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // blocked (insecure context, iframe policy or denied permission) — try the legacy path
  }

  try {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "true");
    field.style.position = "fixed";
    field.style.top = "0";
    field.style.left = "0";
    field.style.width = "1px";
    field.style.height = "1px";
    field.style.padding = "0";
    field.style.opacity = "0";
    document.body.appendChild(field);

    const selection = document.getSelection();
    const previous = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

    field.select();
    field.setSelectionRange(0, value.length);

    const ok = typeof document.execCommand === "function" ? document.execCommand("copy") : false;

    document.body.removeChild(field);
    if (previous && selection) {
      selection.removeAllRanges();
      selection.addRange(previous);
    }

    return Boolean(ok);
  } catch {
    return false;
  }
}
