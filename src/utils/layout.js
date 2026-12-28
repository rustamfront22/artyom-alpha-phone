// Центр и размер элемента внутри предка без учёта transform
export const within = (element, ancestor) => {
  let x = 0
  let y = 0
  for (let node = element; node && node !== ancestor; node = node.offsetParent) {
    x += node.offsetLeft
    y += node.offsetTop
  }
  return { x: x + element.offsetWidth / 2, y: y + element.offsetHeight / 2, width: element.offsetWidth, height: element.offsetHeight }
}
