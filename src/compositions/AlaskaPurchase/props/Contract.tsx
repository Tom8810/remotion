type ContractProps = { readonly style?: React.CSSProperties }

/** 封ろうの付いた契約書。left / top は中心の位置。 */
export const Contract: React.FC<ContractProps> = ({ style }) => (
  <svg
    width={190}
    height={244}
    viewBox="0 0 190 244"
    style={{
      position: 'absolute',
      translate: '-50% -50%',
      filter: 'drop-shadow(0 12px 14px rgba(0,0,0,0.55))',
      ...style,
    }}
  >
    <path
      d="M8 6 H182 V222 Q160 236 138 226 T94 228 T50 226 T8 230 Z"
      fill="#f1e6c6"
      stroke="#bda878"
      strokeWidth={3}
    />
    <path d="M52 34 H138" stroke="#5b4526" strokeWidth={9} />
    {[62, 82, 102, 122, 142].map((y, i) => (
      <path
        key={y}
        d={`M28 ${y} H${i === 4 ? 112 : 162}`}
        stroke="#a08c63"
        strokeWidth={5}
      />
    ))}
    <path
      d="M28 190 q12 -22 20 0 t18 -4 t22 2"
      fill="none"
      stroke="#3a2c18"
      strokeWidth={4}
    />
    <circle cx={142} cy={184} r={25} fill="#a3261d" />
    <circle
      cx={142}
      cy={184}
      r={16}
      fill="none"
      stroke="#d8695c"
      strokeWidth={4}
    />
  </svg>
)
