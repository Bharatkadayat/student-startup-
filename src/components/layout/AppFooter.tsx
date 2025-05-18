
const AppFooter = () => {
  return (
    <footer className="mt-auto py-6"> {/* Removed bg-card and border-t */}
      <div className="container mx-auto px-4 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Nexus Incubate. All rights reserved.</p>
        <p className="text-sm">Powered by Firebase Studio</p>
      </div>
    </footer>
  );
};

export default AppFooter;
