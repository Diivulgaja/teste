 import { useState } from 'react';
 import { Link, useNavigate } from 'react-router-dom';
 import { Menu, X, Scissors, CalendarCheck, Plus, LogOut, User } from 'lucide-react';
 import { useAuth } from '@/hooks/useAuth';
 import { Button } from '@/components/ui/button';
 import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
 } from '@/components/ui/dropdown-menu';
 
 interface NavbarProps {
   onAuthClick: () => void;
   onBookingClick: () => void;
   onAppointmentsClick: () => void;
 }
 
 export function Navbar({ onAuthClick, onBookingClick, onAppointmentsClick }: NavbarProps) {
   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
   const { user, signOut } = useAuth();
   const navigate = useNavigate();
 
   const handleSignOut = async () => {
     await signOut();
     navigate('/');
   };
 
   return (
     <nav className="fixed w-full z-50 glass-panel border-b-0 transition-all duration-300">
       <div className="container mx-auto px-6 py-4 flex justify-between items-center">
         {/* Logo */}
         <Link to="/" className="flex items-center gap-3">
           <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/70 rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/40">
             <Scissors className="w-5 h-5" />
           </div>
           <div>
             <h1 className="text-xl font-bold leading-none tracking-tight text-foreground">RICARDO</h1>
             <span className="text-[0.65rem] text-primary tracking-[0.25em] font-bold uppercase">Barbershop</span>
           </div>
         </Link>
 
         {/* Desktop Menu */}
         <div className="hidden md:flex items-center gap-8">
           <a href="#home" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">Início</a>
           <a href="#services" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">Serviços</a>
           <a href="#team" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">Equipe</a>
           <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">Sobre</a>
           
           {user?.isAdmin && (
             <Link to="/admin" className="text-primary hover:text-primary/80 transition-colors text-sm font-bold">
               Painel
             </Link>
           )}
 
           {!user ? (
             <div className="flex items-center gap-4 border-l border-border pl-6">
               <button onClick={onAuthClick} className="text-muted-foreground hover:text-primary transition-colors text-sm font-bold">
                 Entrar
               </button>
               <Button onClick={onBookingClick} className="btn-glow rounded-full shadow-lg shadow-primary/30">
                 Agendar Horário
               </Button>
             </div>
           ) : (
             <div className="flex items-center gap-4">
               <DropdownMenu>
                 <DropdownMenuTrigger asChild>
                   <button className="flex items-center gap-3 cursor-pointer">
                     <div className="text-right hidden lg:block">
                       <p className="text-xs text-muted-foreground">Olá,</p>
                       <p className="text-sm font-bold text-foreground">{user.name}</p>
                     </div>
                     <div className="w-10 h-10 rounded-full bg-secondary border-2 border-primary overflow-hidden flex items-center justify-center">
                       <span className="font-bold text-primary">{user.name.charAt(0).toUpperCase()}</span>
                     </div>
                   </button>
                 </DropdownMenuTrigger>
                 <DropdownMenuContent className="w-56 glass-panel" align="end">
                   <DropdownMenuItem onClick={onAppointmentsClick} className="cursor-pointer">
                     <CalendarCheck className="w-4 h-4 mr-2" /> Meus Agendamentos
                   </DropdownMenuItem>
                   <DropdownMenuItem onClick={onBookingClick} className="cursor-pointer">
                     <Plus className="w-4 h-4 mr-2" /> Novo Agendamento
                   </DropdownMenuItem>
                   {user.isAdmin && (
                     <DropdownMenuItem onClick={() => navigate('/admin')} className="cursor-pointer">
                       <User className="w-4 h-4 mr-2" /> Painel Admin
                     </DropdownMenuItem>
                   )}
                   <DropdownMenuSeparator />
                   <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive">
                     <LogOut className="w-4 h-4 mr-2" /> Sair
                   </DropdownMenuItem>
                 </DropdownMenuContent>
               </DropdownMenu>
               <Button onClick={onBookingClick} className="btn-glow rounded-full shadow-lg shadow-primary/30 ml-2">
                 Novo Corte
               </Button>
             </div>
           )}
         </div>
 
         {/* Mobile Menu Button */}
         <button className="md:hidden text-foreground p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
           {mobileMenuOpen ? <X /> : <Menu />}
         </button>
       </div>
 
       {/* Mobile Menu */}
       {mobileMenuOpen && (
         <div className="md:hidden glass-panel border-t border-border/30 p-6 animate-fade-in-up">
           <div className="flex flex-col gap-4">
             <a href="#home" className="text-lg font-medium text-muted-foreground" onClick={() => setMobileMenuOpen(false)}>Início</a>
             <a href="#services" className="text-lg font-medium text-muted-foreground" onClick={() => setMobileMenuOpen(false)}>Serviços</a>
             <a href="#about" className="text-lg font-medium text-muted-foreground" onClick={() => setMobileMenuOpen(false)}>Sobre</a>
             
             {user?.isAdmin && (
               <Link to="/admin" className="text-lg font-bold text-primary" onClick={() => setMobileMenuOpen(false)}>
                 Painel Administrativo
               </Link>
             )}
 
             {!user ? (
               <div className="flex flex-col gap-3 pt-4 border-t border-border">
                 <button onClick={() => { setMobileMenuOpen(false); onAuthClick(); }} className="text-lg font-medium text-muted-foreground text-left">
                   Entrar / Cadastrar
                 </button>
                 <Button onClick={() => { setMobileMenuOpen(false); onBookingClick(); }} className="w-full">
                   Agendar Agora
                 </Button>
               </div>
             ) : (
               <div className="flex flex-col gap-3 pt-4 border-t border-border">
                 <div className="flex items-center gap-3 mb-2">
                   <div className="w-10 h-10 rounded-full bg-secondary border border-primary flex items-center justify-center">
                     <span className="font-bold text-primary">{user.name.charAt(0).toUpperCase()}</span>
                   </div>
                   <div>
                     <p className="text-xs text-muted-foreground">Logado como</p>
                     <p className="font-bold text-foreground">{user.name}</p>
                   </div>
                 </div>
                 <button onClick={() => { setMobileMenuOpen(false); onAppointmentsClick(); }} className="text-lg font-medium text-primary text-left flex items-center gap-2">
                   <CalendarCheck className="w-5 h-5" /> Meus Agendamentos
                 </button>
                 <Button onClick={() => { setMobileMenuOpen(false); onBookingClick(); }} className="w-full mt-2">
                   Novo Agendamento
                 </Button>
                 <button onClick={() => { setMobileMenuOpen(false); handleSignOut(); }} className="text-lg font-medium text-destructive text-left flex items-center gap-2">
                   <LogOut className="w-5 h-5" /> Sair
                 </button>
               </div>
             )}
           </div>
         </div>
       )}
     </nav>
   );
 }