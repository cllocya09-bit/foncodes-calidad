import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProgramsShowcase } from './components/ProgramsShowcase';
import { ProjectsMapExplorer } from './components/ProjectsMapExplorer';
import { CitizenConsultation } from './components/CitizenConsultation';
import { QualityComparisonSection } from './components/QualityComparisonSection';
import { DigitalFilingModal } from './components/DigitalFilingModal';
import { AnalysisModal } from './components/AnalysisModal';
import { Footer } from './components/Footer';
import { QuickActions } from './components/QuickActions';
import { FaqSection } from './components/FaqSection';
import { FloatingActions } from './components/FloatingActions';
import { useScrollSpy } from './hooks/useScrollSpy';
import { OfflineBanner } from './components/OfflineBanner';
import { ProgramType } from './types/foncodes';

const SoftwareQualitySuite = lazy(() =>
  import('./components/SoftwareQualitySuite').then((m) => ({ default: m.SoftwareQualitySuite })),
);

export default function App() {
  const { active: activeSection, progress, scrolled } = useScrollSpy(['programas', 'proyectos', 'consulta', 'faq']);
  const [consultaTab, setConsultaTab] = useState<'beneficiario' | 'nucleo'>('beneficiario');
  const [isQualitySuiteOpen, setIsQualitySuiteOpen] = useState<boolean>(false);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState<boolean>(false);
  const [isDigitalFilingOpen, setIsDigitalFilingOpen] = useState<boolean>(false);
  
  const [programFilter, setProgramFilter] = useState<ProgramType | 'all'>('all');
  const [quickSearchDni, setQuickSearchDni] = useState<string>('');

  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('foncodes.theme');
      if (saved) return saved === 'dark';
    } catch {
      /* sin almacenamiento */
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('foncodes.theme', dark ? 'dark' : 'light');
    } catch {
      /* sin almacenamiento */
    }
  }, [dark]);

  // Accessibility state (WCAG AAA)
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [highContrast, setHighContrast] = useState<boolean>(false);

  // Apply high-contrast class to document
  useEffect(() => {
    if (highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [highContrast]);

  const handleNavigateSection = (sectionId: string) => {
    if (sectionId === 'nucleos') {
      setConsultaTab('nucleo');
      sectionId = 'consulta';
    } else if (sectionId === 'consulta') {
      setConsultaTab('beneficiario');
    }
    if (sectionId === 'inicio') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (sectionId === 'tramites') {
      setIsDigitalFilingOpen(true);
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleQuickSearch = (dni: string) => {
    setQuickSearchDni(dni);
    setConsultaTab('beneficiario');
    const el = document.getElementById('consulta');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectProgramFilter = (program: ProgramType) => {
    setProgramFilter(program);
    const el = document.getElementById('proyectos');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Font size styling helper
  const fontSizeClass = 
    fontSize === 'xlarge' ? 'text-lg' : 
    fontSize === 'large' ? 'text-base' : 
    'text-sm';

  return (
    <div className={`min-h-screen flex flex-col bg-stone-50 ${fontSizeClass}`}>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-white focus:text-red-900 focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg"
      >
        Saltar al contenido principal
      </a>
      <OfflineBanner />
      <div className="bg-stone-900 text-stone-200 text-xs text-center px-4 py-1.5" role="note">
        Proyecto académico de Pruebas y Calidad de Software. Los datos mostrados son ficticios y no representan información oficial de FONCODES.
      </div>
      {/* Top Header with Top Bar Contract & State Utility Bar */}
      <Header
        onOpenQualitySuite={() => setIsQualitySuiteOpen(true)}
        onOpenAnalysis={() => setIsAnalysisModalOpen(true)}
        onNavigateSection={handleNavigateSection}
        activeSection={activeSection}
        progress={progress}
        fontSize={fontSize}
        setFontSize={setFontSize}
        highContrast={highContrast}
        setHighContrast={setHighContrast}
        dark={dark}
        setDark={setDark}
      />

      {/* Main Content Sections */}
      <main id="contenido" tabIndex={-1} className="flex-1 outline-none">
        {/* Hero Section with Official Statistics and Authentic Photography */}
        <Hero
          onQuickSearch={handleQuickSearch}
          onNavigateSection={handleNavigateSection}
          onOpenQualitySuite={() => setIsQualitySuiteOpen(true)}
          onOpenAnalysis={() => setIsAnalysisModalOpen(true)}
        />

        <QuickActions onNavigateSection={handleNavigateSection} />

        {/* Strategic Programs: Haku Wiñay, Agua Más, Núcleos Ejecutores */}
        <ProgramsShowcase
          onSelectProgramFilter={handleSelectProgramFilter}
          onNavigateSection={handleNavigateSection}
        />

        {/* Interactive Georeferenced Directory and Map Explorer */}
        <ProjectsMapExplorer
          initialProgramFilter={programFilter}
        />

        {/* Citizen Consultation (DNI & Núcleo Ejecutor lookup) */}
        <CitizenConsultation
          initialSearchQuery={quickSearchDni}
          activeTab={consultaTab}
          onTabChange={setConsultaTab}
          onRunDniTest={() => setIsQualitySuiteOpen(true)}
        />

        {/* Engineering & Quality Comparison Section (ISO 25010) */}
        <QualityComparisonSection
          onOpenQualitySuite={() => setIsQualitySuiteOpen(true)}
          onOpenAnalysisModal={() => setIsAnalysisModalOpen(true)}
        />
        <FaqSection />
      </main>

      {/* Institutional Peruvian State Footer */}
      <Footer
        onOpenAnalysis={() => setIsAnalysisModalOpen(true)}
        onOpenQualitySuite={() => setIsQualitySuiteOpen(true)}
        onOpenDigitalFiling={() => setIsDigitalFilingOpen(true)}
      />

      <FloatingActions showTop={scrolled} onOpenQualitySuite={() => setIsQualitySuiteOpen(true)} />

      {/* Modals */}
      {isQualitySuiteOpen && (
        <Suspense fallback={null}>
          <SoftwareQualitySuite isOpen onClose={() => setIsQualitySuiteOpen(false)} />
        </Suspense>
      )}

      <AnalysisModal
        isOpen={isAnalysisModalOpen}
        onClose={() => setIsAnalysisModalOpen(false)}
        onOpenQualitySuite={() => setIsQualitySuiteOpen(true)}
      />

      <DigitalFilingModal
        isOpen={isDigitalFilingOpen}
        onClose={() => setIsDigitalFilingOpen(false)}
      />
    </div>
  );
}
