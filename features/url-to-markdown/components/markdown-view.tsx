import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  h1: (props) => <h2 className="mt-6 mb-2 text-lg font-semibold" {...props} />,
  h2: (props) => <h2 className="mt-6 mb-2 text-lg font-semibold" {...props} />,
  h3: (props) => <h3 className="mt-5 mb-1.5 text-base font-semibold" {...props} />,
  h4: (props) => <h4 className="mt-4 mb-1 font-semibold" {...props} />,
  p: (props) => <p className="my-3" {...props} />,
  ul: (props) => <ul className="my-3 list-disc pl-5" {...props} />,
  ol: (props) => <ol className="my-3 list-decimal pl-5" {...props} />,
  li: (props) => <li className="my-1" {...props} />,
  blockquote: (props) => (
    <blockquote className="my-3 border-l-3 border-border pl-3 text-muted-foreground" {...props} />
  ),
  a: (props) => (
    <a className="underline underline-offset-3" target="_blank" rel="noopener noreferrer" {...props} />
  ),
  pre: (props) => (
    <pre
      className="my-3 overflow-x-auto rounded-md bg-muted px-3.5 py-3 font-mono text-[0.9em] [&_code]:bg-transparent [&_code]:p-0"
      {...props}
    />
  ),
  code: (props) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]" {...props} />,
  img: ({ alt, ...props }) => (
    // eslint-disable-next-line @next/next/no-img-element -- remote images from arbitrary pages
    <img alt={alt ?? ""} className="my-3 h-auto max-w-full rounded-md" loading="lazy" {...props} />
  ),
  table: (props) => (
    <div className="my-3 overflow-x-auto">
      <table className="w-full border-collapse text-sm" {...props} />
    </div>
  ),
  th: (props) => <th className="border border-border px-2 py-1 text-left font-medium" {...props} />,
  td: (props) => <td className="border border-border px-2 py-1" {...props} />,
  hr: (props) => <hr className="my-6 border-border" {...props} />,
};

export function MarkdownView({ markdown }: { markdown: string }) {
  return (
    <div className="min-w-0 leading-7 break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
