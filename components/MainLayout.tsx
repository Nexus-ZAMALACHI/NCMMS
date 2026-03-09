
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ChatBot from './ChatBot';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="relative flex flex-col flex-1 overflow-x-hidden overflow-y-auto bg-slate-100">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main>
          <div className="w-full px-4 py-8 mx-auto sm:px-6 lg:px-8 max-w-9xl">
            {children}
          </div>
        </main>
        {/* ChatBot is removed to match the cleaner UI from the image */}
      </div>
    </div>
  );
};

export default MainLayout;
