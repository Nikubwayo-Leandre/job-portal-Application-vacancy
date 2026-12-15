'use client'; // This line fixes the "Blocking Route" error

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 mt-auto py-8">
      <div className="max-w-7xl mx-auto px-6 flex flex-col items-center justify-center gap-2">
        <p className="text-gray-900 font-bold text-lg">Nikubwayo Leandre</p>
        <p className="text-gray-500 text-sm font-medium">Registration Number: 223015716</p>
        <p className="text-gray-400 text-xs mt-2">&copy; {currentYear} JobConnect. All rights reserved.</p>
      </div>
    </footer>
  );
}