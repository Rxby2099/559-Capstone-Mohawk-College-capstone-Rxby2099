import './paint-title.css'

type PaintTitleProps = {
    text: string;
    as?: 'h1' | 'h2';
}

export default function PaintTitle({text, as = 'h1'}: PaintTitleProps){
    const Heading = as;
    const filterId = `paintTitle-${text.toLowerCase()}`;

    return(
        <div className="paintTitle">
            <svg className = "paintTitleStrokes" viewBox='0 0 200 700' preserveAspectRatio='none' aria-hidden = 'true'>
                <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.02 0.09" numOctaves={3} seed={9} result="noise" />
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale={40} xChannelSelector="R" yChannelSelector="G" />
                </filter>
                <g filter = {`url(#${filterId})`}>
                    <path d="M30 0 L170 700" stroke="#3a8ee6" strokeWidth={72} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                    <path d="M180 20 L20 680" stroke="#ff8a1e" strokeWidth={72} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </g>
            </svg>
            <Heading className='paintTitleText'>{text}</Heading>
        </div>
    )
}