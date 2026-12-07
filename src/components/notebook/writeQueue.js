// Lets several Handwrite blocks on one page write one after another, like one pen.
export const createWriteQueue = () => {
  let tail = Promise.resolve();
  return {
    add(task) {
      tail = tail.then(task).catch(() => {});
      return tail;
    },
  };
};
