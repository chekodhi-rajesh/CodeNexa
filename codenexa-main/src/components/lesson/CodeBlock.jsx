export default function CodeBlock({ code, output }) {
  return (<div className="cb"><pre className="codeblock"><code>{code}</code></pre>
    {output != null && <pre className="out" aria-label="Output">{output}</pre>}</div>)
}
