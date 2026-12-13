export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
}

export const SPRING_SHEET = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.9,
}

export const TAB_TRANSITION = {
  duration: 0.2,
  ease: [0.22, 1, 0.36, 1],
}

export const LIST_STAGGER = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
}

export const LIST_ITEM = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.18, ease: 'easeOut' },
  },
}
