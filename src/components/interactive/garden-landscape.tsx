/** An imagined paper landscape, not a map or a photograph of the service location. */
export function GardenLandscape({ className = "", grown = false }: { className?: string; grown?: boolean }) {
  return <svg className={`garden-landscape ${className}`} viewBox="0 0 800 620" fill="none" aria-hidden="true">
    <circle className="garden-sun" cx="590" cy="125" r="75" fill="#d4b16a" />
    <g className="garden-clouds" fill="currentColor" opacity=".55"><path d="M80 99h32V85h34v14h29v13H80z" /><path d="M605 66h25V53h24v13h36v12h-85z" /></g>
    <g className="garden-ridge-back"><path d="M-40 360 134 143l87 104L362 61l151 208 91-112 236 234v229H-40z" fill="#cad2bb" /><path d="m134 143 87 104 36-48-10 122-95-124-45 44zM362 61l151 208-54-26-83-121-44 28z" fill="#e6e8d8" /></g>
    <g className="garden-ridge-front"><path d="M-25 409 156 267l144 123 132-140 181 148 109-109 104 126v205H-25z" fill="#91a582" /><path d="m432 250 181 148-67-18-110-80-49 41z" fill="#b8c6a8" /></g>
    <path d="M-25 480Q179 337 429 442T825 409v211H-25z" fill="#577a52" />
    <g className="garden-terraces" stroke="#294735" strokeWidth="2">
      <path d="M-25 521Q173 376 434 474T825 449v171H-25z" fill="#bdc791" />
      <path d="M-25 552Q166 419 434 511T825 487" /><path d="M-25 581Q166 455 434 546T825 522" />
      <path d="M-25 612Q166 492 434 583T825 557" />
    </g>
    <path d="M565 442c-154 39 38 85-123 178h84c137-102-66-133 69-171z" fill="#e9d8a7" />
    <g className="garden-house" stroke="#294735" strokeWidth="3" strokeLinejoin="round"><path d="M530 392h94v62h-94z" fill="#f7f3e9" /><path d="m515 392 62-47 64 47z" fill="#d4b16a" /><path d="M569 417h19v37h-19z" fill="#294735" /><path d="M539 410h18v17h-18zM600 410h15v17h-15z" fill="#bdc791" /></g>
    {[{ x: 80, y: 410, scale: 1 }, { x: 688, y: 433, scale: 1.2 }, { x: 247, y: 416, scale: .65 }].map(({ x, y, scale }) => <g className="garden-tree" key={x} transform={`translate(${x} ${y}) scale(${scale})`}><path d="M0-55v85" stroke="#294735" strokeWidth="9" /><path d="M0-137 47-62H25l29 48H-54l30-48h-25z" fill="#294735" /><path d="M0-137v123h54L25-62h22z" fill="#456947" /></g>)}
    <g className={`garden-sprout${grown ? " is-grown" : ""}`} stroke="#294735" strokeWidth="5" strokeLinecap="round"><path d="M371 540v-63" /><path d="M371 501c-38 0-44-32-44-32 35-5 44 32 44 32Z" fill="#d4b16a" /><path d="M371 481c38 0 44-32 44-32-35-5-44 32-44 32Z" fill="#e7ecdf" /><path d="M352 543h40" /></g>
    <g fill="#e9d8a7"><path d="M118 519h4v15h-4zM112 525h16v4h-16zM650 535h4v15h-4zM644 541h16v4h-16z" /></g>
  </svg>;
}
