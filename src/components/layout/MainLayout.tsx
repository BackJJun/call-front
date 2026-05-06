import { ReactNode } from 'react';
import { Header } from './Header';
import { LeftSidebar } from './LeftSidebar';
import './MainLayout.css';

interface MainLayoutProps {
  children: ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  return (
    <div className="main-layout">
      <LeftSidebar />
      <div className="main-layout__right">
        <Header />
        <main className="main-layout__content">
          {children}
        </main>
      </div>
    </div>
  );
};
