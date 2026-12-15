/**
 * A radial projection for display type only. Mount once in the persistent shell;
 * opt headings into `filter: url(#type-wide-lens)` in CSS.
 *
 * The local R/G texture encodes the inverse sample displacement. For a point
 * (u,v) measured from the heading centre, channels are 0.5 - 0.44*(u,v)*r².
 * Negative sampling offsets push the rendered periphery outward, giving long
 * baselines a slight curve without noise, blur, or filtering original media.
 */
export function TypeLens() {
  return <svg
    width="0"
    height="0"
    aria-hidden="true"
    focusable="false"
    style={{ position: "absolute", pointerEvents: "none" }}
  >
    <defs>
      <filter
        id="type-wide-lens"
        filterUnits="objectBoundingBox"
        primitiveUnits="objectBoundingBox"
        x="-0.09"
        y="-0.32"
        width="1.18"
        height="1.64"
        colorInterpolationFilters="sRGB"
      >
        <feImage
          href="/type-lens-map.png"
          x="-0.09"
          y="-0.32"
          width="1.18"
          height="1.64"
          preserveAspectRatio="none"
          result="radial-lens-map"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="radial-lens-map"
          scale="0.108"
          xChannelSelector="R"
          yChannelSelector="G"
          result="bent-type"
        />
        {/* Spread the bright core behind the lettering, never the page or images. */}
        <feComponentTransfer in="bent-type" result="highlights">
          <feFuncA type="linear" slope="1.45" intercept="-.45" />
        </feComponentTransfer>
        <feGaussianBlur in="highlights" stdDeviation=".018 .07" result="halo" />
        <feOffset in="bent-type" dx=".0016" dy="0" result="red-offset" />
        <feColorMatrix in="red-offset" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .38 0" result="red-fringe" />
        <feOffset in="bent-type" dx="-.0016" dy="0" result="blue-offset" />
        <feColorMatrix in="blue-offset" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 .32 0" result="blue-fringe" />
        <feMerge><feMergeNode in="halo" /><feMergeNode in="red-fringe" /><feMergeNode in="blue-fringe" /><feMergeNode in="bent-type" /></feMerge>
      </filter>
      {/* Work rows cache a single displaced surface as they move in depth. */}
      <filter id="row-lens" filterUnits="objectBoundingBox" primitiveUnits="objectBoundingBox" x="-.1" y="-.5" width="1.2" height="2" colorInterpolationFilters="sRGB">
        <feImage href="/type-lens-map.png" x="-.1" y="-.5" width="1.2" height="2" preserveAspectRatio="none" result="row-map" />
        <feDisplacementMap in="SourceGraphic" in2="row-map" scale=".12" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="type-reading-lens" filterUnits="objectBoundingBox" primitiveUnits="objectBoundingBox" x="-.03" y="-.06" width="1.06" height="1.12" colorInterpolationFilters="sRGB">
        <feImage href="/type-lens-map.png" x="-.03" y="-.06" width="1.06" height="1.12" preserveAspectRatio="none" result="reading-map" />
        <feDisplacementMap in="SourceGraphic" in2="reading-map" scale="0.006" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>;
}
