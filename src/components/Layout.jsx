import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import AddSnippetModal from "./AddSnippetModal";
import { useState } from "react";

export default function Layout() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      <Header
        onAddSnippet={() => setIsAddModalOpen(true)}
        onMenuToggle={() => setIsSidebarOpen(prev => !prev)}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          refreshTrigger={refreshTrigger}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet context={{ refreshTrigger, triggerRefresh: () => setRefreshTrigger(prev => prev + 1) }} />
        </main>
      </div>

      <AddSnippetModal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}