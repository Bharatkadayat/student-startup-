
const AppFooter = () => {
  return (
    <footer className="mt-auto py-6 z-10"> {/* Ensure no bg-card or border-t, added z-10 */}
      <div className="container mx-auto px-4 text-center text-foreground"> {/* Changed to text-foreground */}
        <p>&copy; {new Date().getFullYear()} Nexus Incubate. All rights reserved.</p>
        <p className="text-sm">Powered by Firebase Studio</p>
      </div>
    </footer>
  );
};

export default AppFooter;
