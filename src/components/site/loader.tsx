import type { ReactNode } from "react";
import styles from "./loader.module.css";

/** One sheet of the drawing. Each moving part has its own, so the browser can move it alone. */
const Sheet = ({ name, children }: { name: string; children: ReactNode }) => (
  <svg className={styles[name]} data-joke={name === "oops" ? "" : undefined} viewBox="0 0 200 240">
    {children}
  </svg>
);

/**
 * Covers the first visit of a session while the page gets ready behind it: a cup of coffee over
 * the owner's head, then over the screen. Shown only by the `loading`, `flood` and `lifting`
 * classes of the script in the layout; reveal.tsx says when it may lift.
 */
export function Loader() {
  return (
    <div className={styles.loader} aria-hidden="true">
      <div className={styles.scene}>
        <Sheet name="man">
          <circle cx="100" cy="158" r="80" fill="#c4956a" />
          {/* hoodie, its lower edge on the circle */}
          <path
            d="M36 206Q46 197 60 193L74 184H126L140 193Q154 197 164 206A80 80 0 0 1 36 206Z"
            fill="#2a2826"
          />
          <path d="M79 190L100 217L121 190Z" fill="#c9764a" />
          <path
            d="M76 184Q62 190 64 199Q80 203 100 220Q120 203 136 199Q138 190 124 184L121 194L100 214L79 194Z"
            fill="#1b1918"
          />
          <path
            d="M84 211V227M116 211V227"
            stroke="#0c0a09"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* ears, face */}
          <path
            d="M71 145Q62 142 62.5 152T71 170ZM129 145Q138 142 137.5 152T129 170Z"
            fill="#dc8b57"
            stroke="#17110f"
            strokeWidth="1.6"
          />
          <path d="M69 118H131V172Q128 204 100 206Q72 204 69 172Z" fill="#e39158" />
          {/* beard, moustache, hair */}
          <path
            d="M68.5 155L74 168L80 173L83 182L90 187L96 180H104L110 187L117 182L120 173L126 168L131.5 155Q133 180 124 196L114 207L107 209L100 213L93 209L86 207L76 196Q67 180 68.5 155Z"
            fill="#17110f"
          />
          <path
            d="M100 168Q92 164 88 171Q85 175 80 175Q86 180 94 176Q98 175 100 172Q102 175 106 176Q114 180 120 175Q115 175 112 171Q108 164 100 168Z"
            fill="#17110f"
          />
          <path
            d="M67 147Q62 132 64 120L61 112L67 113Q64 105 70 98L74 101Q78 90 91 88L90 91Q104 82 122 92L118 93Q131 95 134 104L130 103Q139 110 138 122L135 119Q137 134 133 147L129 132V122Q118 120 116 113Q104 119 90 113Q76 114 73 126L71 134Z"
            fill="#17110f"
          />
          <path
            d="M80 106Q82 98 88 95M92 107Q93 99 99 95M106 107Q114 105 120 108M110 99Q118 98 124 101"
            fill="none"
            stroke="#59423c"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M96 160Q94 165 98 165H103Q107 164 104 160"
            fill="none"
            stroke="#a4552f"
            strokeWidth="2"
          />
          {/* eyes, glasses */}
          <path
            d="M75 152Q84 142 94 152Q84 160 75 152ZM106 152Q116 142 125 152Q116 160 106 152Z"
            fill="#fff"
          />
          <path
            d="M71 145Q84 139 97 145Q98 163 85 163T71 145ZM129 145Q116 139 103 145Q102 163 115 163T129 145ZM97 147Q100 145 103 147M71 146L66 145M129 146L134 145"
            fill="none"
            stroke="#1f2028"
            strokeWidth="3"
          />
        </Sheet>
        <Sheet name="eyes">
          <circle cx="84.5" cy="151.5" r="3.8" fill="#21140f" />
          <circle cx="115.5" cy="151.5" r="3.8" fill="#21140f" />
          <path d="M85.5 150h1M116.5 150h1" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        </Sheet>
        <Sheet name="lids">
          <path
            d="M75 152Q84 141 94 152Q84 161 75 152ZM106 152Q116 141 125 152Q116 161 106 152Z"
            fill="#c9764a"
          />
          <path
            d="M76 153Q84 157 93 153M107 153Q116 157 124 153"
            fill="none"
            stroke="#21140f"
            strokeWidth="1.8"
          />
        </Sheet>
        <Sheet name="left">
          <path d="M73 139Q79 132 95 139L94 142Q82 137 74 141Z" fill="#17110f" />
        </Sheet>
        <Sheet name="right">
          <path d="M127 139Q121 132 105 139L106 142Q118 137 126 141Z" fill="#17110f" />
        </Sheet>
        <Sheet name="calm">
          <path
            d="M91 180Q100 182 109 180"
            fill="none"
            stroke="#c9764a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Sheet>
        <Sheet name="oops">
          <path
            d="M85 180Q99 182.5 114 178.5Q116 184 111 186.5Q99 189.5 88 187Q83 185 85 180Z"
            fill="#fff"
            stroke="#c9764a"
            strokeWidth="1.8"
          />
          <path
            d="M86 184Q100 186.5 114 183M92 182V187M99 182V188M106 181V187"
            fill="none"
            stroke="#8a7a70"
            strokeWidth="0.9"
          />
        </Sheet>
        <Sheet name="stream">
          <path d="M104 37Q99 38 98.5 46L98 92H105L104.5 48Z" fill="#7f5233" />
          <path d="M101 44V90" stroke="#c4956a" strokeWidth="1.4" />
        </Sheet>
        <Sheet name="puddle">
          <path
            d="M66 113Q66 99 78 95Q88 84 102 86Q120 86 127 95Q136 100 135 113Q130 118 126 112Q121 107 117 112Q112 118 107 112Q101 107 96 113Q91 118 87 112Q82 106 78 112Q72 119 66 113Z"
            fill="#7f5233"
          />
          <path
            d="M78 101Q88 91 100 92"
            fill="none"
            stroke="#d3a57b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </Sheet>
        <Sheet name="drips">
          <path
            d="M68 108H76V131Q72 138 68 131ZM88 108H95V126Q91.5 132 88 126ZM97 108H103.500V154Q100 161 97 154ZM122 108H130V168Q126 176 122 168ZM110 108H116V122Q113 128 110 122Z"
            fill="#7f5233"
          />
          <path
            d="M99.5 118V150M125 118V164M71 114V128"
            stroke="#d3a57b"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </Sheet>
        <Sheet name="drop">
          <path d="M126 170Q131 178 126 180T126 170Z" fill="#7f5233" />
        </Sheet>
        <Sheet name="steam">
          <path
            d="M78 84Q73 78 78 73T78 62M124 82Q119 76 124 71T124 60"
            fill="none"
            stroke="#e2d8ce"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </Sheet>
        <Sheet name="cup">
          <path d="M133 44Q146 42 144 52T132 60" fill="none" stroke="#e2d8ce" strokeWidth="4.5" />
          <path d="M104 37H135V58Q135 67 126 67H113Q104 67 104 58Z" fill="#fff" />
          <path d="M104 37H135V41H104Z" fill="#7f5233" />
          <path d="M110 49V58" stroke="#e2d8ce" strokeWidth="2.4" strokeLinecap="round" />
        </Sheet>
      </div>
      <div className={styles.flood}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0 101V42C10 12 22 16 33 40S56 70 68 38S90 10 100 34V101Z" />
          <path d="M0 101V60C10 30 22 32 33 56S56 88 68 56S90 28 100 52V101Z" />
        </svg>
      </div>
      <svg className={styles.edge} viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 0H100V46C92 78 84 98 73 88S58 34 46 46S31 100 19 92S5 52 0 62Z" />
        <path d="M0 0H100V34C92 66 84 84 73 74S58 20 46 32S31 84 19 76S5 38 0 48Z" />
      </svg>
    </div>
  );
}
