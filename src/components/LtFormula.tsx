const css = `
.ltf {
  font-family: "Cambria Math", "Latin Modern Math", Cambria, Georgia,
    "Times New Roman", serif;
  font-size: 22px;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  line-height: 1;
}
.ltf .v { font-style: italic; }
.ltf .rel { color: #64748b; margin: 0 .4em; }
.ltf .int { display: inline-flex; align-items: center; margin-right: .1em; }
.ltf .int-g { font-size: 2.1em; line-height: .7; font-style: italic; }
.ltf .int-lim {
  display: inline-flex;
  flex-direction: column;
  justify-content: space-between;
  align-self: stretch;
  font-size: .5em;
  margin-left: .15em;
  padding: .1em 0;
}
.ltf .sum {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
  font-size: .52em;
}
.ltf .sum-g { font-size: 2.5em; line-height: .8; }
.ltf .sum-top { margin-bottom: .1em; }
.ltf .sum-bot { margin-top: .1em; }
.ltf .frac {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.2;
  margin: 0 .35em;
}
.ltf .frac-n { padding: 0 .4em .14em; }
.ltf .frac-d {
  padding: .14em .4em 0;
  border-top: 1px solid #94a3b8;
  align-self: stretch;
  text-align: center;
}
.ltf sub { font-size: .6em; vertical-align: -.35em; font-style: italic; }
@media (max-width: 520px) { .ltf { font-size: 17px; } }
`

const HAIR = ' '

export default function LtFormula() {
  return (
    <figure className="mt-6 rounded-lg border border-slate-200 bg-white px-4 py-8">
      <style>{css}</style>

      <div
        className="ltf"
        role="math"
        aria-label="LT равно интегралу от нуля до T функции удержания r от t по dt, приближённо равно сумме по i от нуля до n минус один: полусумма соседних значений удержания, умноженная на расстояние между днями"
      >
        <span className="v">LT</span>
        <span className="rel">=</span>

        <span className="int">
          <span className="int-g">∫</span>
          <span className="int-lim">
            <span className="v">T</span>
            <span>0</span>
          </span>
        </span>

        <span>
          <span className="v">r</span>(<span className="v">t</span>){HAIR}d
          <span className="v">t</span>
        </span>

        <span className="rel">≈</span>

        <span className="sum">
          <span className="sum-top">
            <span className="v">n</span>−1
          </span>
          <span className="sum-g">Σ</span>
          <span className="sum-bot v">i</span>
        </span>

        <span className="frac">
          <span className="frac-n">
            <span className="v">r</span>
            <sub>i</sub> + <span className="v">r</span>
            <sub>i+1</sub>
          </span>
          <span className="frac-d">2</span>
        </span>

        <span>
          ·{HAIR}(<span className="v">d</span>
          <sub>i+1</sub> − <span className="v">d</span>
          <sub>i</sub>)
        </span>
      </div>
    </figure>
  )
}
