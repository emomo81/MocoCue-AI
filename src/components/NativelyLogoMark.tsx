import React from 'react';

/**
 * MocoCue AI logomark: a speech bubble with an "M" cut out of it.
 * Inline SVG, so it inherits `color` (currentColor) and takes className.
 * Same geometry as brand/natively-mark-*.svg. The file and component keep their
 * old names so changes from the original project still merge.
 */
export const NativelyLogoMark: React.FC<{
    size?: number;
    className?: string;
}> = ({ size = 18, className = '' }) => (
    <svg
        width={size}
        height={size}
        viewBox="106 106 812 812"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
    >
        <path
            fill="currentColor"
            d="M120 190 Q120 106 204 106 H820 Q904 106 904 190 V694 Q904 778 820 778 H428 L232 918 V778 H204 Q120 778 120 694 Z M274 610 H358 V403.4 L482.3 527.7 A42 42 0 0 0 541.7 527.7 L666 403.4 V610 H750 V302 A42 42 0 0 0 678.3 272.3 L512 438.6 L345.7 272.3 A42 42 0 0 0 274 302 Z"
        />
    </svg>
);
