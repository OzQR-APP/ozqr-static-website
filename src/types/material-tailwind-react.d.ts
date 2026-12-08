// @material-tailwind/react 2.x derives its prop types from React's DOM
// attributes, which turns a few newer optional DOM handlers into required
// props. Re-declare them as optional for the components this site uses.
import "@material-tailwind/react";
import type { PointerEventHandler, ReactEventHandler } from "react";

interface OptionalDomHandlers<T> {
  placeholder?: string;
  onPointerEnterCapture?: PointerEventHandler<T>;
  onPointerLeaveCapture?: PointerEventHandler<T>;
  onResize?: ReactEventHandler<T>;
  onResizeCapture?: ReactEventHandler<T>;
}

declare module "@material-tailwind/react" {
  interface TypographyProps extends OptionalDomHandlers<HTMLElement> {}
  interface IconButtonProps extends OptionalDomHandlers<HTMLButtonElement> {}
  interface NavbarProps extends OptionalDomHandlers<HTMLElement> {}
}
