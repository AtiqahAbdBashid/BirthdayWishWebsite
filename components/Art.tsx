// Small hand-drawn SVG illustrations used by the games.

type SvgProps = { className?: string; style?: React.CSSProperties };

/** Five-petal cherry blossom (back of the memory cards). */
export function Blossom({ className, style, color = '#f7a8bb', center = '#cb7d8f' }: SvgProps & { color?: string; center?: string }) {
    return (
        <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
            {[0, 72, 144, 216, 288].map((deg) => (
                <path
                    key={deg}
                    transform={`rotate(${deg} 50 50)`}
                    d="M50 50 C 34 40, 32 16, 44 8 Q 50 14 56 8 C 68 16, 66 40, 50 50 Z"
                    fill={color}
                />
            ))}
            <circle cx="50" cy="50" r="7" fill={center} />
            {[0, 72, 144, 216, 288].map((deg) => (
                <circle key={deg} cx="50" cy="38" r="2" fill={center} transform={`rotate(${deg + 36} 50 50)`} />
            ))}
        </svg>
    );
}

/** A glossy balloon with a string, in any colour. */
export function BalloonArt({ className, style, color = '#f28aa5' }: SvgProps & { color?: string }) {
    return (
        <svg viewBox="0 0 60 100" className={className} style={style} aria-hidden>
            <path d="M30 68 C 30 78, 24 82, 30 90 S 34 96, 28 100" stroke="#9ca3af" strokeWidth="1.5" fill="none" />
            <path d="M30 4 C 12 4, 2 18, 2 32 C 2 50, 18 64, 30 68 C 42 64, 58 50, 58 32 C 58 18, 48 4, 30 4 Z" fill={color} />
            <path d="M26 66 L34 66 L32 72 L28 72 Z" fill={color} />
            <ellipse cx="19" cy="22" rx="6" ry="10" fill="#fff" opacity="0.35" transform="rotate(-20 19 22)" />
        </svg>
    );
}
