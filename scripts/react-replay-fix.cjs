// A webpack loader: React's own correction, brought into the React that Next
// 15.5 carries (19.2.0-canary-0bdb9206). It is in Next 16.5.3, in no 15.5.
//
// While a page hydrates, an element whose child is still on its way is begun
// again when the child arrives. React began it again from inside itself, did
// not find itself there, threw the page away and drew it a second time
// («React error #418», on slow openings, always at `div.app`). The place is
// now put back first. Remove this file with the move to Next 16.
const BEFORE = `    case 5:
      resetHooksOnUnwind(next);
    default:
      unwindInterruptedWork(current, next),`;
const AFTER = `    case 5:
      resetHooksOnUnwind(next);
      next === hydrationParentFiber &&
        (isHydrating
          ? (popToNextHostParent(next),
            null != next.stateNode && (nextHydratableInstance = next.stateNode))
          : (popToNextHostParent(next), (isHydrating = !0)));
    default:
      unwindInterruptedWork(current, next),`;

module.exports = function reactReplayFix(source) {
  const code = source.replace(/\r\n/g, '\n');
  if (code.split(BEFORE).length !== 2) {
    throw new Error('react-replay-fix: React changed. See scripts/react-replay-fix.cjs: if Next is 16.5.3 or later, delete it.');
  }
  return code.replace(BEFORE, () => AFTER);
};
