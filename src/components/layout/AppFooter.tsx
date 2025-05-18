
const AppFooter = () => {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Nexus Incubate. All rights reserved.</p>
        <p className="text-sm">Powered by Firebase Studio</p>
      </div>
    </footer>
  );
};

export default AppFooter;
