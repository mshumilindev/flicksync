export const getRatingTone = (value: number, scale = 10) => {
  const normalized = scale === 0 ? 0 : (value / scale) * 10

  if (normalized >= 9) {
    return {
      label: 'Awesome',
      background: 'rgba(17, 103, 58, 0.9)',
      border: 'rgba(58, 198, 112, 0.36)',
      color: '#ecfff4',
    }
  }

  if (normalized >= 8) {
    return {
      label: 'Great',
      background: 'rgba(32, 163, 88, 0.9)',
      border: 'rgba(81, 223, 138, 0.34)',
      color: '#effff4',
    }
  }

  if (normalized >= 7) {
    return {
      label: 'Good',
      background: 'rgba(255, 212, 59, 0.94)',
      border: 'rgba(255, 233, 140, 0.42)',
      color: '#352900',
    }
  }

  if (normalized >= 6) {
    return {
      label: 'Regular',
      background: 'rgba(255, 167, 28, 0.95)',
      border: 'rgba(255, 196, 96, 0.42)',
      color: '#2b1600',
    }
  }

  if (normalized >= 4) {
    return {
      label: 'Bad',
      background: 'rgba(242, 85, 66, 0.94)',
      border: 'rgba(255, 138, 122, 0.42)',
      color: '#fff1ed',
    }
  }

  return {
    label: 'Garbage',
    background: 'rgba(123, 74, 155, 0.94)',
    border: 'rgba(175, 124, 209, 0.42)',
    color: '#fff0ff',
  }
}
