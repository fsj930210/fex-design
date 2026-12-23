# Select

Select Primitive exposes `SelectRoot`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectGroup`, `SelectLabel`, and `SelectSeparator`.

`SelectRoot` receives dynamic `options`; options never register during mount. Search state stays internal. Set `showSearch` to make the shared Input trigger editable, pass `filterOption` for local filtering, or update `options` from `onSearch` for remote data. `virtual` performs real windowed rendering inside Content.

Select supports single and multiple selection only. Free-form tag creation belongs to TagsInput.

Set `popover={false}` on Root / Select to opt out of the built-in Popover; `SelectContent` renders in place as a plain element, ready to be embedded in an external Popover or container.
