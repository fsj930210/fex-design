import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { createHostClassName } from "@fex-design/angular/signals/host-class";
@Component({
  selector: "svg[moveDownIcon]",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    "[class]": "hostClassName()",
    "viewBox": "0 0 24 24",
    "fill": "none",
    "stroke": "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "width": "24",
    "height": "24",
    "aria-hidden": "true",
  },
  templateUrl: "./move-down.html",
})
export class MoveDownIcon {
  readonly class = input<string>();
  protected readonly hostClassName = createHostClassName("shrink-0 size-6", () => this.class());
}
