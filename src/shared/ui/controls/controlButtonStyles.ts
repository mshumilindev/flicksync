export const floatingControlButtonSx = {
  width: 44,
  height: 44,
  color: 'rgba(255,255,255,0.92)',
  background:
    'radial-gradient(circle at 30% 30%, rgba(255,122,26,0.24), rgba(124,70,255,0.12) 45%, rgba(9,13,20,0.78) 100%)',
  border: '1px solid rgba(255,255,255,0.1)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  boxShadow:
    '0 10px 30px rgba(0,0,0,0.32), 0 0 24px rgba(124,70,255,0.08), inset 0 1px 0 rgba(255,255,255,0.06)',
  transition: 'background 160ms ease, transform 160ms ease, border-color 160ms ease',
  '&:hover': {
    background:
      'radial-gradient(circle at 30% 30%, rgba(255,122,26,0.32), rgba(124,70,255,0.16) 45%, rgba(12,16,24,0.9) 100%)',
    borderColor: 'rgba(255,255,255,0.16)',
    transform: 'translateY(-1px)',
  },
} as const
