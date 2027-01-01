/** Saves text as a file on the user's device. */
export function download(name: string, type: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Some browsers only start reading it after this.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
