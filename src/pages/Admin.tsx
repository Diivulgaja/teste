 import { useEffect, useState } from 'react';
 import { useNavigate, Routes, Route, Link, useLocation } from 'react-router-dom';
 import { 
   LayoutGrid, Calendar, Users, Tag, ArrowLeft, LogOut, Scissors, Plus, Shield
 } from 'lucide-react';
 import { useAuth } from '@/hooks/useAuth';
 import { Button } from '@/components/ui/button';
 import { AdminDashboard } from '@/components/admin/AdminDashboard';
 import { AdminAgenda } from '@/components/admin/AdminAgenda';
 import { AdminClients } from '@/components/admin/AdminClients';
 import { AdminServices } from '@/components/admin/AdminServices';
 
 export default function Admin() {
   const { user, loading, signIn } = useAuth();
   const navigate = useNavigate();
   const location = useLocation();
   const [loginEmail, setLoginEmail] = useState('');
   const [loginPassword, setLoginPassword] = useState('');
   const [loginLoading, setLoginLoading] = useState(false);
   const [loginError, setLoginError] = useState('');
 
   // Check if user is admin
   useEffect(() => {
     if (!loading && user && !user.isAdmin) {
       navigate('/');
     }
   }, [user, loading, navigate]);
 
   const handleLogin = async (e: React.FormEvent) => {
     e.preventDefault();
     setLoginError('');
     setLoginLoading(true);
     
     const { error } = await signIn(loginEmail, loginPassword);
     setLoginLoading(false);
     
     if (error) {
       setLoginError(error.message);
     }
   };
 
   // Determine active nav item
   const getActiveNav = () => {
     if (location.pathname.includes('/admin/agenda')) return 'agenda';
     if (location.pathname.includes('/admin/clients')) return 'clients';
     if (location.pathname.includes('/admin/services')) return 'services';
     return 'dashboard';
   };
 
   if (loading) {
     return (
       <div className="min-h-screen flex items-center justify-center bg-background">
         <div className="loader" />
       </div>
     );
   }
 
   // Show login if not authenticated or not admin
   if (!user || !user.isAdmin) {
     return (
       <div className="min-h-screen flex items-center justify-center p-4 bg-background">
         <div className="admin-glass-panel p-8 rounded-2xl w-full max-w-sm shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary/60" />
           
           <div className="text-center mb-8">
             <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary/20">
               <Shield className="w-8 h-8 text-primary" />
             </div>
             <h1 className="text-2xl font-bold text-foreground font-display">Ricardo Admin</h1>
             <p className="text-muted-foreground text-sm mt-1">Gestão Profissional</p>
           </div>
           
           <form onSubmit={handleLogin} className="space-y-4">
             {loginError && (
               <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                 {loginError}
               </div>
             )}
             <input
               type="email"
               value={loginEmail}
               onChange={(e) => setLoginEmail(e.target.value)}
               className="w-full glass-input rounded-lg py-3 px-4"
               placeholder="admin@ricardo.com"
               required
             />
             <input
               type="password"
               value={loginPassword}
               onChange={(e) => setLoginPassword(e.target.value)}
               className="w-full glass-input rounded-lg py-3 px-4"
               placeholder="Senha"
               required
             />
             <Button type="submit" className="w-full" disabled={loginLoading}>
               {loginLoading ? <span className="loader" /> : 'Acessar Painel'}
             </Button>
           </form>
           
           <div className="mt-6 pt-6 border-t border-border text-center">
             <Link
               to="/"
               className="text-xs text-primary hover:text-primary/80 transition-colors uppercase font-bold tracking-widest"
             >
               Voltar para o site
             </Link>
           </div>
         </div>
       </div>
     );
   }
 
   const navItems = [
     { id: 'dashboard', label: 'Visão Geral', icon: LayoutGrid, path: '/admin' },
     { id: 'agenda', label: 'Agenda', icon: Calendar, path: '/admin/agenda' },
     { id: 'clients', label: 'Clientes', icon: Users, path: '/admin/clients' },
     { id: 'services', label: 'Catálogo', icon: Tag, path: '/admin/services' },
   ];
 
   return (
     <div className="flex w-full h-screen overflow-hidden bg-background">
       {/* Sidebar */}
       <aside className="w-20 lg:w-64 glass-panel flex flex-col flex-shrink-0 transition-all duration-300 z-40 border-r border-border">
         <div className="h-20 flex items-center justify-center lg:justify-start lg:px-6 border-b border-border">
           <Scissors className="w-6 h-6 text-primary lg:mr-3" />
           <span className="font-display font-bold text-lg text-foreground hidden lg:block">RICARDO</span>
         </div>
 
         <nav className="flex-1 py-6 space-y-2 px-2">
           {navItems.map(item => (
             <Link
               key={item.id}
               to={item.path}
               className={`nav-item w-full flex items-center gap-3 px-3 lg:px-4 py-3 text-muted-foreground rounded-lg group ${
                 getActiveNav() === item.id ? 'active' : ''
               }`}
             >
               <item.icon className="w-5 h-5" />
               <span className="hidden lg:block font-medium">{item.label}</span>
             </Link>
           ))}
         </nav>
 
         <div className="p-4 border-t border-border space-y-3">
           <Link
             to="/"
             className="w-full flex items-center justify-center lg:justify-start gap-3 p-2 text-primary hover:text-primary/80 text-sm transition-colors rounded-lg hover:bg-secondary"
           >
             <ArrowLeft className="w-4 h-4" />
             <span className="hidden lg:block text-sm font-medium">Voltar ao Site</span>
           </Link>
           <button
             onClick={() => navigate('/')}
             className="w-full flex items-center justify-center lg:justify-start gap-3 p-2 text-muted-foreground hover:text-destructive text-sm transition-colors rounded-lg hover:bg-secondary"
           >
             <LogOut className="w-4 h-4" />
             <span className="hidden lg:block text-sm font-medium">Sair</span>
           </button>
         </div>
       </aside>
 
       {/* Main Content */}
       <main className="flex-1 flex flex-col h-full overflow-hidden">
         <header className="h-20 border-b border-border flex items-center justify-between px-6 lg:px-10 bg-background/50 backdrop-blur-sm z-10">
           <div className="flex items-center gap-4">
             <h2 className="text-xl font-bold text-foreground capitalize">
               {navItems.find(n => n.id === getActiveNav())?.label || 'Painel'}
             </h2>
           </div>
 
           <div className="flex items-center gap-4">
             <Link to="/">
               <Button size="sm" className="flex items-center gap-2">
                 <Plus className="w-4 h-4" />
                 <span className="hidden sm:inline">Novo Agendamento</span>
               </Button>
             </Link>
           </div>
         </header>
 
         <div className="flex-1 overflow-y-auto p-6 lg:p-10">
           <Routes>
             <Route path="/" element={<AdminDashboard />} />
             <Route path="/agenda" element={<AdminAgenda />} />
             <Route path="/clients" element={<AdminClients />} />
             <Route path="/services" element={<AdminServices />} />
           </Routes>
         </div>
       </main>
     </div>
   );
 }