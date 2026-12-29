//Width  = 1536 px
//Height = 674 px
//const currentPositionXMax=700;
//const currentPositionXMin=-1777+700;
//const currentPositionYMax=400;
//const currentPositionYMin=-1498.4000244140625+400;
const centerX = 1536 / 2;
const centerY = 674 / 2;
const zoom = 1;
const widthOfCharecter = 11 * zoom;
const heightOfCharecter = 11 * zoom;
const speed = 6;
const currentPositionXMax = 1536 / 2 - widthOfCharecter / 2;
const currentPositionXMin = -(1536 / 2) + widthOfCharecter / 2;

const currentPositionYMax = 674 / 2 - heightOfCharecter / 2;
const currentPositionYMin = -(674 / 2) + heightOfCharecter / 2;
export {
  centerX,
  centerY,
  zoom,
  widthOfCharecter,
  heightOfCharecter,
  speed,
  currentPositionXMax,
  currentPositionXMin,
  currentPositionYMax,
  currentPositionYMin,
};
