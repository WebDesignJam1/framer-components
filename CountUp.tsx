// Number that counts up when it scrolls into view.
// https://github.com/WebDesignJam1/framer-components
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

interface Props {
    value?: number
    decimals?: number
    prefix?: string
    suffix?: string
    duration?: number
    locale?: string
    color?: string
    font?: React.CSSProperties
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export default function CountUp({
    value = 100,
    decimals = 0,
    prefix = "",
    suffix = "",
    duration = 1.5,
    locale = "en-US",
    color = "#111827",
    font,
    style,
}: Props) {
    const ref = React.useRef<HTMLSpanElement>(null)
    // The final value is the first render, so search engines and visitors
    // without JavaScript see the real number instead of 0.
    const [shown, setShown] = React.useState(value)

    React.useEffect(() => {
        setShown(value)

        const element = ref.current
        const onCanvas = RenderTarget.current() === RenderTarget.canvas
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (!element || onCanvas || reduced || duration <= 0) return

        let frame = 0
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            observer.disconnect()

            const started = performance.now()
            const tick = (now: number) => {
                const progress = Math.min(1, Math.max(0, (now - started) / (duration * 1000)))
                setShown(value * (1 - Math.pow(1 - progress, 3)))
                if (progress < 1) frame = requestAnimationFrame(tick)
            }
            frame = requestAnimationFrame(tick)
        })
        observer.observe(element)

        return () => {
            observer.disconnect()
            cancelAnimationFrame(frame)
        }
    }, [value, duration])

    const format = (number: number) =>
        prefix +
        number.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
        suffix

    return (
        <span ref={ref} style={{ whiteSpace: "nowrap", ...font, ...style, color, fontVariantNumeric: "tabular-nums" }}>
            {/* Screen readers get the final number once, not every frame. */}
            <span aria-hidden>{format(shown)}</span>
            <span
                style={{
                    position: "absolute",
                    width: 1,
                    height: 1,
                    overflow: "hidden",
                    clipPath: "inset(50%)",
                }}
            >
                {format(value)}
            </span>
        </span>
    )
}

addPropertyControls(CountUp, {
    value: { type: ControlType.Number, title: "Value", defaultValue: 100, step: 0.1, displayStepper: true },
    decimals: { type: ControlType.Number, title: "Decimals", min: 0, max: 3, step: 1, defaultValue: 0 },
    prefix: { type: ControlType.String, title: "Prefix", defaultValue: "" },
    suffix: { type: ControlType.String, title: "Suffix", defaultValue: "" },
    duration: { type: ControlType.Number, title: "Duration", min: 0, max: 10, step: 0.1, unit: "s", defaultValue: 1.5 },
    locale: { type: ControlType.String, title: "Locale", defaultValue: "en-US" },
    color: { type: ControlType.Color, title: "Color", defaultValue: "#111827" },
    font: { type: ControlType.Font, title: "Font", controls: "extended", defaultFontType: "sans-serif" },
})
