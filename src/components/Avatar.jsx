const SIZES = {
  sm: { width: 30, height: 30, fontSize: '0.85rem' },
  md: { width: 36, height: 36, fontSize: '1rem' },
  lg: { width: 80, height: 80, fontSize: '2rem' },
};

export default function Avatar({ photoURL, username, size = 'sm' }) {
  const dims = SIZES[size] || SIZES.sm;
  const letter = username?.[0]?.toUpperCase() ?? '?';

  const style = {
    width: dims.width,
    height: dims.height,
    borderRadius: '50%',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "var(--font-display)",
    fontSize: dims.fontSize,
    fontWeight: 700,
    color: 'var(--gold)',
    flexShrink: 0,
    overflow: 'hidden',
  };

  if (photoURL) {
    return (
      <div style={style}>
        <img
          src={photoURL}
          alt={username}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    );
  }

  return <div style={style}>{letter}</div>;
}
