/** A single point of light on the globe. `recent` dots pulse and glow brighter. */
interface GlobeVisitor {
    lat: number;
    lng: number;
    recent?: boolean;
}

declare class VisitorGlobeElement extends HTMLElement {
    private handle;
    private canvasEl;
    private creditEl;
    private pending;
    static get observedAttributes(): string[];
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
    /** Imperative data feed: el.visitors = [...] */
    set visitors(v: GlobeVisitor[]);
    private _theme;
    private _parseVisitors;
}

export { VisitorGlobeElement };
