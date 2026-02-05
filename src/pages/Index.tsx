import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/home/HeroSection';
import { ServicesSection } from '@/components/home/ServicesSection';
import { TeamSection } from '@/components/home/TeamSection';
import { AboutSection } from '@/components/home/AboutSection';
import { ContactSection } from '@/components/home/ContactSection';
import { WhatsAppFloat } from '@/components/home/WhatsAppFloat';
import { AuthModal } from '@/components/modals/AuthModal';
import { BookingModal } from '@/components/modals/BookingModal';
import { AppointmentsModal } from '@/components/modals/AppointmentsModal';
import { Service } from '@/hooks/useServices';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const { user, loading } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [appointmentsModalOpen, setAppointmentsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [authMessage, setAuthMessage] = useState<string | undefined>();

  const handleAuthClick = () => {
    setAuthMessage(undefined);
    setAuthModalOpen(true);
  };

  const handleBookingClick = () => {
    if (!user) {
      setAuthMessage('Para agendar seu horário, faça login ou crie sua conta.');
      setAuthModalOpen(true);
      return;
    }
    setSelectedService(null);
    setBookingModalOpen(true);
  };

  const handleServiceSelect = (service: Service) => {
    if (!user) {
      setAuthMessage('Para agendar seu horário, faça login ou crie sua conta.');
      setAuthModalOpen(true);
      return;
    }
    setSelectedService(service);
    setBookingModalOpen(true);
  };

  const handleAppointmentsClick = () => {
    if (!user) {
      setAuthMessage('Faça login para ver seus agendamentos.');
      setAuthModalOpen(true);
      return;
    }
    setAppointmentsModalOpen(true);
  };

  const handleAuthSuccess = () => {
    // Se o usuário estava tentando agendar, abrir o modal de agendamento
    if (authMessage?.includes('agendar')) {
      setBookingModalOpen(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loader" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar 
        onAuthClick={handleAuthClick}
        onBookingClick={handleBookingClick}
        onAppointmentsClick={handleAppointmentsClick}
      />

      <main>
        <HeroSection onBookingClick={handleBookingClick} />
        
        {/* Glow Separator */}
        <div className="relative w-full h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-1 bg-primary blur-[20px]" />
        </div>

        <ServicesSection 
          onServiceSelect={handleServiceSelect} 
          onBookingClick={handleBookingClick}
        />
        <TeamSection onBookingClick={handleBookingClick} />
        <AboutSection />
        <ContactSection />
      </main>

      <WhatsAppFloat />

      {/* Modals */}
      <AuthModal 
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        message={authMessage}
      />

      <BookingModal 
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onAuthNeeded={() => {
          setAuthMessage('Para agendar seu horário, faça login ou crie sua conta.');
          setAuthModalOpen(true);
        }}
        initialService={selectedService}
      />

      <AppointmentsModal
        isOpen={appointmentsModalOpen}
        onClose={() => setAppointmentsModalOpen(false)}
      />
    </div>
  );
};

export default Index;
