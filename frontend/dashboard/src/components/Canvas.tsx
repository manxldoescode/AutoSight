
import { CanvasPlaceholderIcon } from "./Icons";



export function Canvas() {


  return (
    <div className="canvas-wrap">
      <div className="canvas-placeholder">
        <div className="canvas-inner">
          <div className="canvas-icon-box">
            <CanvasPlaceholderIcon />
          </div>
          <p className="canvas-label">Main Canvas</p>
          <p className="canvas-sub">
            Your content will live here. Drop widgets, charts, or custom components.
          </p>


        </div>
      </div>
    </div>
  );
}
