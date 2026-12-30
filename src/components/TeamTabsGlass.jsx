export default function TeamTabsGlass({ children }) {
  return (
    <div className="team-roster-tabs" role="tablist" aria-label="Team groups" data-glass-host="">


      {children}
    </div>
  );
}
