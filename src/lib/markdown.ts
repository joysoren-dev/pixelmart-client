export function stripMarkdown(input: string): string {
  if (!input) return "";
  return (
    input
      // remove code blocks & inline code
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      // images ![alt](url) -> alt
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
      // links [label](url) -> label
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      // headings (#, ##, ###)
      .replace(/^#{1,6}\s+/gm, "")
      // blockquotes & list bullets
      .replace(/^\s*>\s?/gm, "")
      .replace(/^\s*[-*+]\s+/gm, "")
      // bold / italic / strikethrough
      .replace(/(\*\*|__)(.*?)\1/g, "$2")
      .replace(/(\*|_)(.*?)\1/g, "$2")
      .replace(/~~(.*?)~~/g, "$1")
      // collapse newlines and extra spaces
      .replace(/\s+/g, " ")
      .trim()
  );
}
