type ClozeTextProps = {
  text: string;
  reveal: boolean;
};

const clozePattern = /\{\{c\d+::(.*?)(?:::(.*?))?\}\}/g;

export function ClozeText({ text, reveal }: ClozeTextProps) {
  const nodes: Array<React.ReactNode> = [];
  let lastIndex = 0;

  for (const match of text.matchAll(clozePattern)) {
    const [full, answer, hint] = match;
    const start = match.index ?? 0;
    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }

    if (reveal) {
      nodes.push(<span className="font-semibold underline" key={`${start}-answer`}>{answer}</span>);
    } else {
      nodes.push(
        <span className="rounded bg-muted px-1" key={`${start}-hidden`}>
          {hint ? `[${hint}]` : "[...]"}
        </span>,
      );
    }

    lastIndex = start + full.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <>{nodes.length > 0 ? nodes : text}</>;
}
