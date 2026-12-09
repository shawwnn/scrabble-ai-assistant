export default function GuestModeNotice() {
  return (
    <footer
      aria-label="Guest practice notice"
      className="mt-8 border-t border-border pt-4 text-xs leading-5 text-muted-foreground"
    >
      <strong className="text-foreground">Guest Practice Mode.</strong>{" "}
      Practice changes are temporary, expire after 30 minutes of inactivity, and
      do not create, edit, or delete saved games.
    </footer>
  );
}
