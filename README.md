# Window Tiler Challenge

This project is a React-based tiling window system inspired by desktop OS window management.  
Users can create draggable, snappable windows that can be nested inside one another.

---

## Features

- Create windows with random colors and random initial positions
- Move windows by dragging their title bars
- Snap windows to any screen edge with a transparent preview overlay
- Nested snapping inside snapped windows (windows can snap inside other windows)
  -Windows can snap on all sides (top, bottom, left, right), including nested snapping inside other windows.
- Close windows with a close button; layouts update accordingly

## Nested Snapping Example

![Nested Snapping](./src/assets/nested-snapping.png)

---

## Known Limitations

- Unsapping behavior (dragging a snapped window out) only partially updates sibling windows
- Closing a snapped window triggers sibling expansion, but some edge cases in nested layouts may not fully resize siblings

These limitations were acknowledged and left for future improvement due to the complexity of dynamic nested resizing.
