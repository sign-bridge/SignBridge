declare namespace JSX {
  interface IntrinsicElements {
    "pose-viewer": React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLElement> & {
        src?: string;
        autoplay?: string | boolean;
        "aspect-ratio"?: string;
        width?: string;
        background?: string;
        loop?: string | boolean;
      },
      HTMLElement
    >;
  }
}

export {};
