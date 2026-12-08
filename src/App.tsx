import React from 'react';
import { LanguageProvider } from './i18n';
import { EOfficeProvider, useEOffice } from './context/EOfficeContext';
import { AppLayout } from './components/AppLayout';
import { SecurityModals } from './components/SecurityModals';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { DocumentDetailPage } from './pages/DocumentDetailPage';
import { CreateDocumentPage } from './pages/CreateDocumentPage';
import { WorkflowPage } from './pages/WorkflowPage';
import { ESignaturePage } from './pages/ESignaturePage';
import { QRCodePage } from './pages/QRCodePage';
import { ArchivePage } from './pages/ArchivePage';
import { ReportsPage } from './pages/ReportsPage';
import { AIAssistantPage } from './pages/AIAssistantPage';
import { AdminPage } from './pages/AdminPage';
import { NotificationsPage } from './pages/NotificationsPage';

const EOfficeRouter: React.FC = () => {
  const { currentUser, activePage } = useEOffice();

  if (!currentUser) {
    return (
      <>
        <LoginPage />
        <SecurityModals />
      </>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'documents':
        return <DocumentsPage />;
      case 'document-detail':
        return <DocumentDetailPage />;
      case 'create-document':
        return <CreateDocumentPage />;
      case 'workflow':
        return <WorkflowPage />;
      case 'esignature':
        return <ESignaturePage />;
      case 'qrcode':
        return <QRCodePage />;
      case 'archive':
        return <ArchivePage />;
      case 'reports':
        return <ReportsPage />;
      case 'ai-assistant':
        return <AIAssistantPage />;
      case 'admin':
        return <AdminPage />;
      case 'notifications':
        return <NotificationsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      <AppLayout>{renderPage()}</AppLayout>
      <SecurityModals />
    </>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <EOfficeProvider>
        <EOfficeRouter />
      </EOfficeProvider>
    </LanguageProvider>
  );
}
