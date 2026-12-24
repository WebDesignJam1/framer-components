// Before / after image slider for Framer.
// https://github.com/WebDesignJam1/framer-components
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

interface FramerImage {
    src: string
    alt?: string
}

interface Props {
    before?: FramerImage
    after?: FramerImage
    beforeLabel?: string
    afterLabel?: string
    start?: number
    radius?: number
    lineColor?: string
    style?: React.CSSProperties
}

const cover: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
}

function Label({ text, side }: { text: string; side: "left" | "right" }) {
    if (!text) return null
    return (
        <span
            style={{
                position: "absolute",
                bottom: 16,
                [side]: 16,
                padding: "6px 12px",
                borderRadius: 999,
                background: "rgba(0, 0, 0, 0.65)",
                color: "#fff",
                fontSize: 14,
                lineHeight: 1.2,
                pointerEvents: "none",
            }}
        >
            {text}
        </span>
    )
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 800
 * @framerIntrinsicHeight 500
 */
export default function ImageCompare({
    before,
    after,
    beforeLabel = "Before",
    afterLabel = "After",
    start = 50,
    radius = 12,
    lineColor = "#ffffff",
    style,
}: Props) {
    const [position, setPosition] = React.useState(start)
    const [focused, setFocused] = React.useState(false)

    // Follow the "Start" control while editing on the canvas.
    React.useEffect(() => setPosition(start), [start])

    if (!before?.src || !after?.src) {
        return (
            <div
                style={{
                    ...style,
                    display: "grid",
                    placeItems: "center",
                    minHeight: 200,
                    borderRadius: radius,
                    background: "#f3f4f6",
                    color: "#374151",
                }}
            >
                Add the before and after images
            </div>
        )
    }

    return (
        <div
            style={{
                ...style,
                position: "relative",
                overflow: "hidden",
                borderRadius: radius,
                outline: focused ? `3px solid ${lineColor}` : "none",
                outlineOffset: -3,
            }}
        >
            <img src={after.src} alt={after.alt || afterLabel} draggable={false} style={cover} />
            <img
                src={before.src}
                alt={before.alt || beforeLabel}
                draggable={false}
                style={{ ...cover, clipPath: `inset(0 ${100 - position}% 0 0)` }}
            />
            <Label text={beforeLabel} side="left" />
            <Label text={afterLabel} side="right" />
            <div
                aria-hidden
                style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: `${position}%`,
                    width: 3,
                    transform: "translateX(-50%)",
                    background: lineColor,
                    pointerEvents: "none",
                }}
            >
                <div
                    style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        width: 40,
                        height: 40,
                        transform: "translate(-50%, -50%)",
                        borderRadius: "50%",
                        background: lineColor,
                        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.3)",
                    }}
                />
            </div>
            {/* A real range input gives touch and keyboard support for free. */}
            <input
                type="range"
                min={0}
                max={100}
                value={position}
                aria-label={`${beforeLabel} / ${afterLabel}`}
                onChange={(event) => setPosition(Number(event.target.value))}
                onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
                onBlur={() => setFocused(false)}
                style={{ ...cover, margin: 0, opacity: 0, cursor: "ew-resize", touchAction: "pan-y" }}
            />
        </div>
    )
}

addPropertyControls(ImageCompare, {
    before: { type: ControlType.ResponsiveImage, title: "Before" },
    after: { type: ControlType.ResponsiveImage, title: "After" },
    beforeLabel: { type: ControlType.String, title: "Label 1", defaultValue: "Before" },
    afterLabel: { type: ControlType.String, title: "Label 2", defaultValue: "After" },
    start: { type: ControlType.Number, title: "Start", min: 0, max: 100, unit: "%", defaultValue: 50 },
    radius: { type: ControlType.Number, title: "Radius", min: 0, max: 60, defaultValue: 12 },
    lineColor: { type: ControlType.Color, title: "Line", defaultValue: "#ffffff" },
})
