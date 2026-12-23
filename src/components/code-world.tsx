// These are slices of the studio, not controls. Keep syntax out of the reading order.
const files = [
  ["campaign.ts", "const frame = shoot('Cairo');", "film.cut(frame, beat);"],
  ["identity.svg", "<path fill='#FF4D1C' />", "draw(wordmark);"],
  ["interface.tsx", "return <Store />;", "onTap={openCart}"],
];
export function CodeWorld({ scene }: { scene: number }) {
  const [file, line, output] = files[scene];
  return <div className="code-world" aria-hidden="true">
    <div className="orbit-grid">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ transform: 'rotate(' + i * 4 + 'deg)' }} />)}</div>
    <div className="orbit-code" key={file}>
      <span><b>✳</b> {file}　×</span>
      <code><i>01</i> {line}</code><code><i>02</i> {output}<b>_</b></code>
    </div>
    <div className="orbit-tools"><span>⌖</span><span>↖</span><b>Ｔ</b><span>▧</span><span>⟳</span></div>
    <div className="orbit-vector"><svg viewBox="0 0 240 132" fill="none" stroke="currentColor"><path d="M8 106 C78 -90 160 204 232 10" strokeWidth="2"/><path d="M8 106 37 25 M232 10 204 90"/><circle cx="37" cy="25" r="4"/><circle cx="204" cy="90" r="4"/><path fill="currentColor" d="M4 102h8v8H4zm224 -96h8v8h-8z"/></svg></div>
    {['{', '</>', ']', '⌘', '=>', '/*', '01', '}', '∗', 'px'].map((symbol,i) => <span className="orbit-glyph" key={symbol} style={{left:[4,22,77,54,86,33,10,87,60,68][i]+'%',top:[35,18,59,11,27,66,57,45,67,22][i]+'%', animationDelay: -i*1.73+'s', animationDuration: 8+i%4*2+'s'}}>{symbol}</span>)}
  </div>;
}
