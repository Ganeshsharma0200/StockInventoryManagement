export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      {/* Animated gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient mesh */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,58,237,0.15),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(59,130,246,0.12),transparent_50%),radial-gradient(ellipse_at_center,rgba(168,85,247,0.08),transparent_40%)]" />

        {/* Floating orbs */}
        <div
          className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(124,58,237,0.4), transparent 70%)',
            animation: 'orb-move-1 20s ease-in-out infinite',
          }}
        />
        <div
          className="absolute bottom-1/3 right-1/4 w-96 h-96 rounded-full opacity-15"
          style={{
            background: 'radial-gradient(circle, rgba(59,130,246,0.4), transparent 70%)',
            animation: 'orb-move-2 25s ease-in-out infinite',
          }}
        />
        <div
          className="absolute top-2/3 left-1/2 w-48 h-48 rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, rgba(168,85,247,0.5), transparent 70%)',
            animation: 'orb-move-1 15s ease-in-out infinite reverse',
          }}
        />

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.3) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
}
