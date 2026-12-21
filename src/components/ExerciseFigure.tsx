import type { MovementPattern } from '../types/workout';
import '../styles/figures.css';

export interface ExerciseFigureProps {
  pattern: MovementPattern;
  className?: string;
}

const C = {
  skin: '#E6B99D',
  skinShadow: '#D4A183',
  hair: '#1B222D',
  jersey: '#0D4B9E',
  jerseyDark: '#093878',
  shorts: '#1B222D',
  shortsFar: '#3B4657',
  shoe: '#FAF9F5',
  shoeSole: '#1B222D',
  shoeAccent: '#D14D28',
  mat: '#D6DDD9',
  matEdge: '#1D7864',
  work: '#D14D28',
  blue: '#0D4B9E',
  rest: '#1D7864',
};

/**
 * Side-profile sculpted human head facing right, anchored at neck base (0, 0).
 */
function SideHead({ x = 0, y = 0, flip = false }: { x?: number; y?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x}, ${y})${flip ? ' scale(-1, 1)' : ''}`}>
      {/* Neck */}
      <rect x="-2.8" y="-5" width="5.6" height="7" rx="2.5" fill={C.skin} />
      {/* Head + slight chin profile */}
      <circle cx="0.6" cy="-10.5" r="6.8" fill={C.skin} />
      <path d="M5.8 -10.5 L8.2 -8.2 L5.8 -6.6 Z" fill={C.skin} />
      {/* Editorial athletic hair contour */}
      <path
        d="M-6.3 -10.5 C-6.6 -15.5 -2.8 -18.2 2.4 -17.6 C5.2 -17.3 7.2 -15.2 7.2 -12.6 C4.4 -13.6 1.2 -13.2 -1.2 -11.5 C-2.4 -10.6 -2.6 -8.4 -3.8 -7.8 C-5.4 -7.8 -6.2 -9 -6.3 -10.5 Z"
        fill={C.hair}
      />
    </g>
  );
}

/**
 * Front-facing sculpted human head anchored at neck base (0, 0).
 */
function FrontHead({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="-3" y="-5" width="6" height="7" rx="2.5" fill={C.skin} />
      <ellipse cx="0" cy="-11" rx="6.5" ry="7.2" fill={C.skin} />
      <path
        d="M-6.6 -11.4 C-6.8 -16.4 -3.6 -19 0 -19 C3.6 -19 6.8 -16.4 6.6 -11.4 C4.6 -13.4 2.2 -14.1 0 -14.1 C-2.2 -14.1 -4.6 -13.4 -6.6 -11.4 Z"
        fill={C.hair}
      />
    </g>
  );
}

/**
 * Sculpted side-profile sneaker anchored at ankle (0, 0), sole sitting at y=+4.
 */
function SideShoe({ far = false }: { far?: boolean }) {
  return (
    <g opacity={far ? 0.85 : 1}>
      <path
        d="M-5.5 -1 C-5.5 2.5 -4.5 4 -2 4 L10.5 4 C12.5 4 13 2.3 11.4 1.1 L5.4 -2 L-3.5 -2 Z"
        fill={far ? '#DCE0E5' : C.shoe}
        stroke={C.shoeSole}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="-4.5" y1="3.8" x2="11.5" y2="3.8" stroke={C.shoeSole} strokeWidth="1.8" strokeLinecap="round" />
      {!far && <path d="M-2 1.8 L3.5 1.8" stroke={C.shoeAccent} strokeWidth="1.5" strokeLinecap="round" />}
    </g>
  );
}

/**
 * Anatomically tapered limb capsule drawn from (0, 0) to (0, len) (negative len goes upward).
 */
function Limb({
  len,
  wStart,
  wEnd,
  fill,
}: {
  len: number;
  wStart: number;
  wEnd: number;
  fill: string;
}) {
  const r0 = wStart / 2;
  const r1 = wEnd / 2;
  const dir = len >= 0 ? 1 : -1;
  return (
    <g>
      <path
        d={`M ${-r0} 0 L ${-r1} ${len} A ${r1} ${r1} 0 0 ${dir > 0 ? 0 : 1} ${r1} ${len} L ${r0} 0 A ${r0} ${r0} 0 0 ${dir > 0 ? 0 : 1} ${-r0} 0 Z`}
        fill={fill}
      />
      <circle cx="0" cy="0" r={r0} fill={fill} />
      <circle cx="0" cy={len} r={r1} fill={fill} />
    </g>
  );
}

/**
 * Sculpted side-profile athletic torso drawn upward from hip (0, 0) to shoulder (0, -30).
 */
function SideTorso({ withShorts = true }: { withShorts?: boolean }) {
  return (
    <g>
      {/* Pelvis / Shorts hip cup */}
      {withShorts && (
        <path
          d="M-6.8 2 C-7.5 -3 -6.5 -7 -4.5 -8.5 L5.5 -8.5 C7.5 -6.5 7.2 -1 5.5 2.5 C2.5 4.8 -4.2 4.8 -6.8 2 Z"
          fill={C.shorts}
        />
      )}
      {/* Athletic Herzen-blue jersey torso */}
      <path
        d="M-6.5 -6.5 C-7.5 -14 -8.2 -23 -6.2 -29.5 C-4.2 -33.2 4.4 -33.2 6.8 -29.2 C8.5 -24.2 7.8 -14 6.2 -6.5 Z"
        fill={C.jersey}
      />
      {/* Subtle jersey side seam / chest line */}
      <path d="M-1.5 -28 L-2.2 -8" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

/**
 * Full side-profile arm hanging downward from shoulder (0, 0) to hand (0, 27).
 */
function SideArm({ far = false, bent = false }: { far?: boolean; bent?: boolean }) {
  const sleeveFill = far ? C.jerseyDark : C.jersey;
  const skinFill = far ? C.skinShadow : C.skin;
  if (bent) {
    return (
      <g>
        <Limb len={13} wStart={6.2} wEnd={5} fill={sleeveFill} />
        <g transform="translate(0, 13) rotate(-82)">
          <Limb len={12} wStart={4.8} wEnd={3.8} fill={skinFill} />
          <circle cx="0" cy="13" r="2.6" fill={skinFill} />
        </g>
      </g>
    );
  }
  return (
    <g>
      <Limb len={11} wStart={6.4} wEnd={5.2} fill={sleeveFill} />
      <g transform="translate(0, 10)">
        <Limb len={16} wStart={4.8} wEnd={3.6} fill={skinFill} />
        <circle cx="0" cy="17.2" r="2.6" fill={skinFill} />
      </g>
    </g>
  );
}

function FloorMat({ x = 22, width = 136 }: { x?: number; width?: number }) {
  return (
    <g>
      <rect x={x} y="121" width={width} height="4.5" rx="2" fill={C.mat} />
      <line x1={x + 2} y1="121.5" x2={x + width - 2} y2="121.5" stroke={C.matEdge} strokeWidth="1.2" opacity="0.6" />
    </g>
  );
}

/**
 * Smoothly animated, anatomically proportioned human athlete SVG illustrations
 * covering all 15 MovementPattern values.
 */
export function ExerciseFigure({ pattern, className }: ExerciseFigureProps) {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`hf-figure-svg ${className ?? ''}`}
      aria-hidden="true"
    >
      {/* Subtle architectural reference studio grid */}
      <g stroke="currentColor" opacity="0.065" strokeWidth="0.8">
        <line x1="30" y1="12" x2="30" y2="124" />
        <line x1="90" y1="12" x2="90" y2="124" strokeDasharray="3 4" />
        <line x1="150" y1="12" x2="150" y2="124" />
        <line x1="14" y1="44" x2="166" y2="44" />
        <line x1="14" y1="84" x2="166" y2="84" />
      </g>

      {/* Crisp floor studio baseline */}
      <line x1="14" y1="124" x2="166" y2="124" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.2" />

      {renderHumanPattern(pattern)}
    </svg>
  );
}

function renderHumanPattern(pattern: MovementPattern) {
  switch (pattern) {
    /* ========================================================================
       1. SQUAT
       ======================================================================== */
    case 'squat':
      return (
        <g>
          {/* Motion guide arrow */}
          <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="42" y1="56" x2="42" y2="78" />
            <polyline points="38,73 42,78 46,73" />
          </g>

          {/* Ground shadow */}
          <ellipse cx="92" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.14" />

          {/* Far anchored leg */}
          <g transform="translate(96, 120)">
            <SideShoe far />
            <g className="hf-fig-joint hf-squat-shin">
              <Limb len={-28} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
              <g transform="translate(0, -28)">
                <g className="hf-fig-joint hf-squat-thigh">
                  <Limb len={-28} wStart={9} wEnd={11.5} fill={C.shortsFar} />
                </g>
              </g>
            </g>
          </g>

          {/* Near anchored leg + full torso + arms */}
          <g transform="translate(88, 120)">
            <SideShoe />
            <g className="hf-fig-joint hf-squat-shin">
              <Limb len={-28} wStart={6.6} wEnd={8.8} fill={C.shorts} />
              <g transform="translate(0, -28)">
                <g className="hf-fig-joint hf-squat-thigh">
                  <Limb len={-28} wStart={9.4} wEnd={12} fill={C.shorts} />
                  <g transform="translate(0, -28)">
                    <g className="hf-fig-joint hf-squat-torso">
                      {/* Far arm behind torso */}
                      <g transform="translate(4, -27)">
                        <g className="hf-fig-joint hf-squat-arm">
                          <SideArm far />
                        </g>
                      </g>
                      <SideTorso />
                      <SideHead x={1} y={-32} />
                      {/* Near arm */}
                      <g transform="translate(0, -27)">
                        <g className="hf-fig-joint hf-squat-arm">
                          <SideArm />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       2. PUSH — Full push-up anchored at toes and hands
       ======================================================================== */
    case 'push':
      return (
        <g>
          <FloorMat x={18} width={144} />
          {/* Vertical press guide */}
          <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="126" y1="54" x2="126" y2="74" />
            <polyline points="122,59 126,54 130,59" />
            <polyline points="122,69 126,74 130,69" />
          </g>

          {/* Far arm anchored at hand */}
          <g transform="translate(117, 121)">
            <g className="hf-fig-joint hf-push-forearm">
              <Limb len={-13.5} wStart={4.4} wEnd={5.2} fill={C.skinShadow} />
              <g transform="translate(0, -13.5)">
                <g className="hf-fig-joint hf-push-upperarm">
                  <Limb len={-13.5} wStart={5.4} wEnd={6.4} fill={C.jerseyDark} />
                </g>
              </g>
            </g>
          </g>

          {/* Straight athletic body pivoting at toes (40, 120) */}
          <g transform="translate(40, 120)">
            {/* Planted toes sneaker */}
            <ellipse cx="0" cy="0" rx="5" ry="3.5" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            <g className="hf-fig-joint hf-push-body">
              {/* Far leg */}
              <g transform="translate(0, -2) rotate(90)">
                <Limb len={-46} wStart={6.5} wEnd={10.5} fill={C.shortsFar} />
              </g>
              {/* Near leg */}
              <g transform="translate(0, 0) rotate(90)">
                <Limb len={-48} wStart={7} wEnd={11.5} fill={C.shorts} />
              </g>
              {/* Torso horizontal along +X */}
              <g transform="translate(46, 0) rotate(90)">
                <SideTorso />
                <SideHead x={-1} y={-32} />
              </g>
            </g>
          </g>

          {/* Near arm anchored at hand (112, 121) */}
          <g transform="translate(112, 121)">
            <ellipse cx="3" cy="1" rx="5.5" ry="2.2" fill={C.skin} />
            <g className="hf-fig-joint hf-push-forearm">
              <Limb len={-13.5} wStart={4.6} wEnd={5.5} fill={C.skin} />
              <g transform="translate(0, -13.5)">
                <g className="hf-fig-joint hf-push-upperarm">
                  <Limb len={-13.5} wStart={5.6} wEnd={6.8} fill={C.jersey} />
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       3. LUNGE — Split-stance 90/90 lunge
       ======================================================================== */
    case 'lunge':
      return (
        <g>
          <ellipse cx="88" cy="124" rx="38" ry="2.8" fill="#11151C" opacity="0.13" />
          {/* Vertical drop guide */}
          <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="142" y1="54" x2="142" y2="76" />
            <polyline points="138,71 142,76 146,71" />
          </g>

          {/* Anchored at front ankle (116, 120) */}
          <g transform="translate(116, 120)">
            <SideShoe />
            <g className="hf-fig-joint hf-lunge-fshin">
              <Limb len={-26} wStart={6.4} wEnd={8.6} fill={C.shorts} />
              <g transform="translate(0, -26)">
                <g className="hf-fig-joint hf-lunge-fthigh">
                  <Limb len={-27} wStart={9.2} wEnd={11.8} fill={C.shorts} />
                  {/* Hip joint */}
                  <g transform="translate(0, -27)">
                    <g className="hf-fig-joint hf-lunge-torso">
                      {/* Back leg descending smoothly from hip */}
                      <g transform="translate(-2, 2)">
                        <g className="hf-fig-joint hf-lunge-bthigh">
                          <Limb len={27} wStart={11} wEnd={8.6} fill={C.shortsFar} />
                          <g transform="translate(0, 27)">
                            <g className="hf-fig-joint hf-lunge-bshin">
                              <Limb len={25} wStart={8.2} wEnd={6.2} fill={C.shortsFar} />
                              <g transform="translate(0, 25) rotate(-65)">
                                <SideShoe far />
                              </g>
                            </g>
                          </g>
                        </g>
                      </g>

                      {/* Upright athletic torso */}
                      <SideTorso />
                      <SideHead x={1} y={-32} />

                      {/* Hand on hip for balance */}
                      <g transform="translate(-1, -26) rotate(24)">
                        <Limb len={12} wStart={6} wEnd={4.8} fill={C.jersey} />
                        <g transform="translate(0, 12) rotate(-62)">
                          <Limb len={11} wStart={4.6} wEnd={3.6} fill={C.skin} />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       4. HINGE — Hip hinge / Romanian deadlift
       ======================================================================== */
    case 'hinge':
      return (
        <g>
          <ellipse cx="86" cy="124" rx="20" ry="2.8" fill="#11151C" opacity="0.14" />
          {/* Hip hinge arc guide */}
          <path
            className="hf-fig-guide"
            d="M66 56 C55 58 48 66 47 76"
            stroke={C.work}
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          {/* Far leg */}
          <g transform="translate(92, 120)">
            <SideShoe far />
            <g className="hf-fig-joint hf-hinge-shin">
              <Limb len={-28} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
              <g transform="translate(0, -28)">
                <g className="hf-fig-joint hf-hinge-thigh">
                  <Limb len={-28} wStart={9} wEnd={11.4} fill={C.shortsFar} />
                </g>
              </g>
            </g>
          </g>

          {/* Near leg + hinged torso + plumb vertical arms */}
          <g transform="translate(84, 120)">
            <SideShoe />
            <g className="hf-fig-joint hf-hinge-shin">
              <Limb len={-28} wStart={6.6} wEnd={8.8} fill={C.shorts} />
              <g transform="translate(0, -28)">
                <g className="hf-fig-joint hf-hinge-thigh">
                  <Limb len={-28} wStart={9.4} wEnd={12} fill={C.shorts} />
                  <g transform="translate(0, -28)">
                    <g className="hf-fig-joint hf-hinge-torso">
                      <g transform="translate(3, -27)">
                        <g className="hf-fig-joint hf-hinge-arm">
                          <SideArm far />
                        </g>
                      </g>
                      <SideTorso />
                      <SideHead x={1} y={-32} />
                      <g transform="translate(0, -27)">
                        <g className="hf-fig-joint hf-hinge-arm">
                          <SideArm />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       5. PULL — Bent-over athletic row
       ======================================================================== */
    case 'pull':
      return (
        <g>
          <ellipse cx="84" cy="124" rx="24" ry="2.8" fill="#11151C" opacity="0.14" />
          {/* Pull vector arrow */}
          <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="106" y1="84" x2="94" y2="66" />
            <polyline points="92,72 94,66 100,68" />
          </g>

          {/* Grounded athletic stance */}
          <g transform="translate(92, 120)">
            <SideShoe far />
            <g transform="rotate(14)">
              <Limb len={-27} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
              <g transform="translate(0, -27) rotate(-32)">
                <Limb len={-27} wStart={9} wEnd={11.5} fill={C.shortsFar} />
              </g>
            </g>
          </g>

          <g transform="translate(80, 120)">
            <SideShoe />
            <g transform="rotate(14)">
              <Limb len={-27} wStart={6.6} wEnd={8.8} fill={C.shorts} />
              <g transform="translate(0, -27) rotate(-32)">
                <Limb len={-27} wStart={9.4} wEnd={12} fill={C.shorts} />
                <g transform="translate(0, -27)">
                  <g className="hf-fig-joint hf-pull-torso-breath">
                    {/* Far rowing arm */}
                    <g transform="translate(3, -27)">
                      <g className="hf-fig-joint hf-pull-uarm">
                        <Limb len={15} wStart={6} wEnd={5} fill={C.jerseyDark} />
                        <g transform="translate(0, 15)">
                          <g className="hf-fig-joint hf-pull-farm">
                            <Limb len={14} wStart={4.6} wEnd={3.6} fill={C.skinShadow} />
                            <rect x="-4" y="13" width="8" height="4.5" rx="1.5" fill={C.hair} />
                          </g>
                        </g>
                      </g>
                    </g>

                    <SideTorso />
                    <SideHead x={1} y={-32} />

                    {/* Near rowing arm + compact dumbbell/load */}
                    <g transform="translate(0, -27)">
                      <g className="hf-fig-joint hf-pull-uarm">
                        <Limb len={15} wStart={6.4} wEnd={5.2} fill={C.jersey} />
                        <g transform="translate(0, 15)">
                          <g className="hf-fig-joint hf-pull-farm">
                            <Limb len={14} wStart={4.8} wEnd={3.8} fill={C.skin} />
                            <rect x="-4.5" y="13" width="9" height="4.8" rx="1.5" fill={C.hair} />
                          </g>
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       6. CORE-PLANK — Forearm plank with controlled knee drive
       ======================================================================== */
    case 'core-plank':
      return (
        <g>
          <FloorMat x={18} width={144} />
          {/* Core alignment guide */}
          <line
            className="hf-fig-guide"
            x1="34"
            y1="82"
            x2="132"
            y2="78"
            stroke={C.blue}
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />

          <g className="hf-fig-joint hf-plank-body">
            {/* Far planted leg */}
            <g transform="translate(36, 118)">
              <ellipse cx="0" cy="0" rx="4.8" ry="3.2" fill="#DCE0E5" stroke={C.shoeSole} strokeWidth="1.1" />
              <g transform="rotate(78)">
                <Limb len={-48} wStart={6.5} wEnd={10.5} fill={C.shortsFar} />
              </g>
            </g>

            {/* Body & torso */}
            <g transform="translate(83, 107)">
              {/* Near animated driving leg from hip */}
              <g className="hf-fig-joint hf-plank-near-thigh">
                <g transform="rotate(78)">
                  <Limb len={25} wStart={11.5} wEnd={8.8} fill={C.shorts} />
                  <g transform="translate(0, 25)">
                    <g className="hf-fig-joint hf-plank-near-shin">
                      <Limb len={24} wStart={8.2} wEnd={6.4} fill={C.shorts} />
                      <g transform="translate(0, 24) rotate(-78)">
                        <SideShoe />
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              {/* Straight torso in plank */}
              <g transform="rotate(83)">
                <SideTorso />
                <SideHead x={-1} y={-32} />
              </g>

              {/* Forearm support on mat */}
              <g transform="translate(31, -4)">
                <Limb len={16} wStart={6.4} wEnd={5.2} fill={C.jersey} />
                <g transform="translate(0, 16) rotate(-88)">
                  <Limb len={15} wStart={4.8} wEnd={3.8} fill={C.skin} />
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       7. CORE-FLOOR — Supine Dead-Bug on mat
       ======================================================================== */
    case 'core-floor':
      return (
        <g>
          <FloorMat x={16} width={148} />

          {/* Far arm behind torso */}
          <g transform="translate(65, 111)">
            <g className="hf-fig-joint hf-core-farm">
              <Limb len={-26} wStart={5.6} wEnd={4.2} fill={C.skinShadow} />
            </g>
          </g>

          {/* Far leg */}
          <g transform="translate(94, 113)">
            <g className="hf-fig-joint hf-core-fthigh">
              <Limb len={-25} wStart={10.5} wEnd={8.2} fill={C.shortsFar} />
              <g transform="translate(0, -25)">
                <g className="hf-fig-joint hf-core-fshin">
                  <Limb len={-24} wStart={7.8} wEnd={5.8} fill={C.shortsFar} />
                </g>
              </g>
            </g>
          </g>

          {/* Supine athlete back on mat */}
          <g transform="translate(94, 114) rotate(-88)">
            <SideTorso />
            <SideHead x={-2} y={-32} />
          </g>

          {/* Near arm */}
          <g transform="translate(65, 111)">
            <g className="hf-fig-joint hf-core-narm">
              <Limb len={-11} wStart={6.2} wEnd={5.2} fill={C.jersey} />
              <g transform="translate(0, -11)">
                <Limb len={-16} wStart={4.8} wEnd={3.6} fill={C.skin} />
                <circle cx="0" cy="-17" r="2.5" fill={C.skin} />
              </g>
            </g>
          </g>

          {/* Near leg */}
          <g transform="translate(94, 113)">
            <g className="hf-fig-joint hf-core-nthigh">
              <Limb len={-25} wStart={11.2} wEnd={8.6} fill={C.shorts} />
              <g transform="translate(0, -25)">
                <g className="hf-fig-joint hf-core-nshin">
                  <Limb len={-24} wStart={8.2} wEnd={6.2} fill={C.shorts} />
                  <g transform="translate(0, -24) rotate(-90)">
                    <SideShoe />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       8. CARDIO-LOW-IMPACT — Rhythmic quiet high-knee march
       ======================================================================== */
    case 'cardio-low-impact':
      return (
        <g>
          {/* Quiet grounded indicator under feet */}
          <line x1="68" y1="124" x2="112" y2="124" stroke={C.rest} strokeWidth="2.8" strokeLinecap="round" />
          {/* Knee drive arc */}
          <path
            className="hf-fig-guide"
            d="M116 96 C122 88 122 76 114 68"
            stroke={C.work}
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          <g transform="translate(88, 70)">
            <g className="hf-fig-joint hf-march-hip">
              {/* Far leg */}
              <g transform="translate(2, 0)">
                <g className="hf-fig-joint hf-march-fthigh">
                  <Limb len={26} wStart={10.8} wEnd={8.4} fill={C.shortsFar} />
                  <g transform="translate(0, 26)">
                    <g className="hf-fig-joint hf-march-fshin">
                      <Limb len={25} wStart={8} wEnd={6.2} fill={C.shortsFar} />
                      <g transform="translate(0, 25)">
                        <SideShoe far />
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              {/* Far arm */}
              <g transform="translate(3, -27)">
                <g className="hf-fig-joint hf-march-farm">
                  <SideArm far bent />
                </g>
              </g>

              {/* Upright torso + head */}
              <g transform="rotate(4)">
                <SideTorso />
                <SideHead x={1} y={-32} />
              </g>

              {/* Near leg */}
              <g transform="translate(-1, 0)">
                <g className="hf-fig-joint hf-march-nthigh">
                  <Limb len={26} wStart={11.4} wEnd={8.8} fill={C.shorts} />
                  <g transform="translate(0, 26)">
                    <g className="hf-fig-joint hf-march-nshin">
                      <Limb len={25} wStart={8.2} wEnd={6.4} fill={C.shorts} />
                      <g transform="translate(0, 25)">
                        <SideShoe />
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              {/* Near bent swinging arm */}
              <g transform="translate(-1, -27)">
                <g className="hf-fig-joint hf-march-narm">
                  <SideArm bent />
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       9. CARDIO-HIGH-IMPACT — Front-facing dynamic Jumping Jack
       ======================================================================== */
    case 'cardio-high-impact':
      return (
        <g>
          {/* Dynamic floor shadow */}
          <g transform="translate(90, 124)">
            <ellipse className="hf-fig-joint hf-jack-shadow" cx="0" cy="0" rx="22" ry="3" fill="#11151C" />
          </g>

          {/* Starburst arc guides */}
          <path
            className="hf-fig-guide"
            d="M46 56 C40 42 46 26 60 18"
            stroke={C.work}
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
          <path
            className="hf-fig-guide"
            d="M134 56 C140 42 134 26 120 18"
            stroke={C.work}
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          <g transform="translate(90, 72)">
            <g className="hf-fig-joint hf-jack-body">
              {/* Left leg */}
              <g transform="translate(-5.5, 0)">
                <g className="hf-fig-joint hf-jack-lleg">
                  <Limb len={47} wStart={9.8} wEnd={6.4} fill={C.shorts} />
                  <ellipse cx="-2" cy="49" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
                </g>
              </g>
              {/* Right leg */}
              <g transform="translate(5.5, 0)">
                <g className="hf-fig-joint hf-jack-rleg">
                  <Limb len={47} wStart={9.8} wEnd={6.4} fill={C.shorts} />
                  <ellipse cx="2" cy="49" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
                </g>
              </g>

              {/* Pelvis shorts */}
              <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />

              {/* Athletic front torso tee */}
              <path
                d="M-12.5 -29 C-13 -32 13 -32 12.5 -29 L9.8 -5 L-9.8 -5 Z"
                fill={C.jersey}
              />

              {/* Left arm */}
              <g transform="translate(-12, -27)">
                <g className="hf-fig-joint hf-jack-larm">
                  <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                  <g transform="translate(0, 9)">
                    <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                    <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                  </g>
                </g>
              </g>

              {/* Right arm */}
              <g transform="translate(12, -27)">
                <g className="hf-fig-joint hf-jack-rarm">
                  <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                  <g transform="translate(0, 9)">
                    <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                    <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                  </g>
                </g>
              </g>

              <FrontHead x={0} y={-31} />
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       10. MOBILITY-NECK-SHOULDERS — Front-facing overhead arm sweep & neck release
       ======================================================================== */
    case 'mobility-neck-shoulders':
      return (
        <g>
          <ellipse cx="90" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.13" />
          {/* Mobility sweep arcs */}
          <path
            className="hf-fig-guide"
            d="M48 64 C42 46 48 28 64 20"
            stroke={C.blue}
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
          <path
            className="hf-fig-guide"
            d="M132 64 C138 46 132 28 116 20"
            stroke={C.blue}
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          <g transform="translate(90, 74)">
            {/* Grounded front legs */}
            <g transform="translate(-6, 0) rotate(5)">
              <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
              <ellipse cx="-2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            </g>
            <g transform="translate(6, 0) rotate(-5)">
              <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
              <ellipse cx="2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            </g>

            {/* Shorts & torso */}
            <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />
            <path d="M-12.5 -29 C-13 -32 13 -32 12.5 -29 L9.8 -5 L-9.8 -5 Z" fill={C.jersey} />

            {/* Left sweeping arm */}
            <g transform="translate(-12, -27)">
              <g className="hf-fig-joint hf-mobsh-larm">
                <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                <g transform="translate(0, 9)">
                  <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                  <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                </g>
              </g>
            </g>

            {/* Right sweeping arm */}
            <g transform="translate(12, -27)">
              <g className="hf-fig-joint hf-mobsh-rarm">
                <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                <g transform="translate(0, 9)">
                  <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                  <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                </g>
              </g>
            </g>

            {/* Gently tilting head */}
            <g transform="translate(0, -31)">
              <g className="hf-fig-joint hf-mobsh-head">
                <FrontHead x={0} y={0} />
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       11. MOBILITY-SPINE — Quadruped Cat-Cow spinal articulation on mat
       ======================================================================== */
    case 'mobility-spine':
      return (
        <g>
          <FloorMat x={20} width={140} />
          {/* Up/down spinal mobility arrows */}
          <g className="hf-fig-guide" stroke={C.blue} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <line x1="90" y1="54" x2="90" y2="70" />
            <polyline points="86,58 90,54 94,58" />
            <polyline points="86,66 90,70 94,66" />
          </g>

          {/* Grounded shins & knees */}
          <g transform="translate(64, 118)">
            <g transform="rotate(-90)">
              <Limb len={-24} wStart={7.2} wEnd={5.6} fill={C.shorts} />
            </g>
            {/* Thighs vertical to hips */}
            <Limb len={-27} wStart={8.6} wEnd={11.2} fill={C.shorts} />
          </g>

          {/* Grounded hands & supporting arms */}
          <g transform="translate(118, 120)">
            <ellipse cx="2" cy="0.5" rx="5.5" ry="2.2" fill={C.skin} />
            <Limb len={-16} wStart={4.6} wEnd={5.2} fill={C.skin} />
            <g transform="translate(0, -15)">
              <Limb len={-14} wStart={5.5} wEnd={6.4} fill={C.jersey} />
            </g>
          </g>

          {/* Articulated spine: pelvis -> mid-back -> chest -> head */}
          <g transform="translate(64, 91)">
            <circle cx="0" cy="0" r="6.8" fill={C.shorts} />
            <g className="hf-fig-joint hf-spine-mid">
              {/* Lumbar / lower jersey */}
              <g transform="rotate(90)">
                <Limb len={-28} wStart={12.5} wEnd={13.5} fill={C.jersey} />
              </g>
              {/* Thoracic / upper chest */}
              <g transform="translate(27, 0)">
                <g className="hf-fig-joint hf-spine-chest">
                  <g transform="rotate(90)">
                    <Limb len={-27} wStart={13.5} wEnd={12.5} fill={C.jersey} />
                  </g>
                  {/* Head articulating at end of spine */}
                  <g transform="translate(27, 0)">
                    <g className="hf-fig-joint hf-spine-head">
                      <g transform="rotate(75)">
                        <SideHead x={0} y={0} />
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       12. MOBILITY-HIPS — Deep runner's hip opener & overhead reach
       ======================================================================== */
    case 'mobility-hips':
      return (
        <g>
          <FloorMat x={18} width={144} />
          {/* Hip-opening guide arc */}
          <path
            className="hf-fig-guide"
            d="M84 44 C94 34 112 34 122 44"
            stroke={C.blue}
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          {/* Anchored rear shin resting on mat */}
          <g transform="translate(56, 118)">
            <g transform="rotate(-90)">
              <Limb len={-24} wStart={7.2} wEnd={5.6} fill={C.shortsFar} />
            </g>
          </g>

          {/* Gliding pelvis + front leg + reaching arm */}
          <g transform="translate(86, 94)">
            <g className="hf-fig-joint hf-hips-glide">
              {/* Rear thigh connecting back toward grounded knee */}
              <g transform="rotate(52)">
                <Limb len={34} wStart={11} wEnd={8.4} fill={C.shortsFar} />
              </g>
              {/* Front thigh & vertical shin */}
              <g transform="rotate(-84)">
                <Limb len={28} wStart={11.5} wEnd={9} fill={C.shorts} />
              </g>
              <g transform="translate(27, -2)">
                <Limb len={28} wStart={8.8} wEnd={6.4} fill={C.shorts} />
                <g transform="translate(0, 28)">
                  <SideShoe />
                </g>
              </g>

              {/* Torso opening upward */}
              <g className="hf-fig-joint hf-hips-torso">
                <SideTorso />
                <SideHead x={1} y={-32} />
                {/* Overhead reaching arm */}
                <g transform="translate(0, -27)">
                  <g className="hf-fig-joint hf-hips-arm">
                    <SideArm />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       13. STRETCH-UPPER — Standing overhead side-bend stretch
       ======================================================================== */
    case 'stretch-upper':
      return (
        <g>
          <ellipse cx="90" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.13" />
          {/* Gentle sage-teal stretch arc */}
          <path
            className="hf-fig-guide"
            d="M114 26 C96 16 74 18 58 32"
            stroke={C.rest}
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          <g transform="translate(90, 74)">
            {/* Grounded wide-stance legs */}
            <g transform="translate(-7, 0) rotate(8)">
              <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
              <ellipse cx="-2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            </g>
            <g transform="translate(7, 0) rotate(-8)">
              <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
              <ellipse cx="2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            </g>

            {/* Pelvis shorts */}
            <rect x="-11" y="-6" width="22" height="11" rx="4" fill={C.shorts} />

            {/* Side-bending upper torso */}
            <g transform="translate(0, -4)">
              <g className="hf-fig-joint hf-strup-torso">
                <path d="M-12.5 -26 C-13 -29 13 -29 12.5 -26 L9.8 -2 L-9.8 -2 Z" fill={C.jersey} />
                <FrontHead x={0} y={-28} />

                {/* Left hand resting on hip */}
                <g transform="translate(-12, -24) rotate(28)">
                  <Limb len={12} wStart={5.8} wEnd={4.6} fill={C.jersey} />
                  <g transform="translate(0, 12) rotate(-52)">
                    <Limb len={12} wStart={4.4} wEnd={3.5} fill={C.skin} />
                  </g>
                </g>

                {/* Right arm arcing gracefully overhead */}
                <g transform="translate(12, -24)">
                  <g className="hf-fig-joint hf-strup-rarm">
                    <Limb len={11} wStart={6} wEnd={5} fill={C.jersey} />
                    <g transform="translate(0, 10)">
                      <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                      <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       14. STRETCH-LOWER — Seated hamstring forward fold on mat
       ======================================================================== */
    case 'stretch-lower':
      return (
        <g>
          <FloorMat x={18} width={144} />
          {/* Gentle fold arc */}
          <path
            className="hf-fig-guide"
            d="M84 58 C102 60 116 70 124 84"
            stroke={C.rest}
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          <g transform="translate(64, 115)">
            {/* Extended flat legs along mat */}
            <g transform="rotate(-88)">
              <Limb len={58} wStart={11.2} wEnd={6.6} fill={C.shorts} />
            </g>
            {/* Flexed foot at end */}
            <g transform="translate(61, -2) rotate(-85)">
              <SideShoe />
            </g>

            {/* Seated pelvis & hinging torso */}
            <g className="hf-fig-joint hf-strlow-torso">
              <SideTorso />
              <SideHead x={1} y={-32} />
              {/* Reaching arms */}
              <g transform="translate(2, -26)">
                <g className="hf-fig-joint hf-strlow-arm">
                  <SideArm />
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       15. STRETCH-FULL — Child's Pose spinal decompression on mat
       ======================================================================== */
    case 'stretch-full':
    default:
      return (
        <g>
          <FloorMat x={16} width={148} />
          {/* Calm decompression breathing arc */}
          <path
            className="hf-fig-guide"
            d="M62 72 C82 64 106 64 126 74"
            stroke={C.rest}
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          {/* Folded lower legs on mat */}
          <g transform="translate(62, 118)">
            <g transform="rotate(-90)">
              <Limb len={-26} wStart={7.6} wEnd={5.6} fill={C.shorts} />
            </g>
            {/* Folded thighs back toward heels */}
            <g transform="translate(10, -2) rotate(-68)">
              <Limb len={-24} wStart={9.2} wEnd={11.5} fill={C.shorts} />
            </g>
          </g>

          {/* Long folded torso & outstretched arms decompressing */}
          <g transform="translate(56, 108)">
            <g className="hf-fig-joint hf-strfull-torso">
              <SideTorso />
              <SideHead x={-2} y={-31} />
              <g transform="translate(0, -27)">
                <g className="hf-fig-joint hf-strfull-arm">
                  <SideArm />
                </g>
              </g>
            </g>
          </g>
        </g>
      );
  }
}
