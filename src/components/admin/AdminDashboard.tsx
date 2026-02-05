 import { Scissors, DollarSign, Clock } from 'lucide-react';
 import { useAllAppointments } from '@/hooks/useAppointments';
 
 export function AdminDashboard() {
   const { data: appointments, isLoading } = useAllAppointments();
 
   const today = new Date().toDateString();
   const todayAppointments = appointments?.filter(
     a => new Date(a.date_time).toDateString() === today
   ) || [];
 
   const revenue = todayAppointments
     .filter(a => a.status !== 'cancelado')
     .reduce((sum, a) => sum + (a.services?.price || 0), 0);
 
   const now = new Date();
   const nextAppointment = todayAppointments.find(
     a => new Date(a.date_time) > now && a.status !== 'cancelado'
   );
 
   if (isLoading) {
     return (
       <div className="space-y-8 animate-fade-in-up">
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           {[1, 2, 3, 4].map(i => (
             <div key={i} className="h-32 skeleton rounded-2xl" />
           ))}
         </div>
       </div>
     );
   }
 
   return (
     <div className="space-y-8 animate-fade-in-up">
       {/* KPIs */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <div className="admin-glass-panel p-6 rounded-2xl relative overflow-hidden group">
           <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
             <Scissors className="w-16 h-16 text-primary" />
           </div>
           <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-1">Cortes Hoje</p>
           <h3 className="text-3xl font-bold text-foreground">{todayAppointments.length}</h3>
         </div>
 
         <div className="admin-glass-panel p-6 rounded-2xl relative overflow-hidden group">
           <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
             <DollarSign className="w-16 h-16 text-success" />
           </div>
           <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-1">Faturamento (Est.)</p>
           <h3 className="text-3xl font-bold text-foreground">R$ {revenue}</h3>
         </div>
 
         <div className="admin-glass-panel p-6 rounded-2xl border-l-4 border-l-primary md:col-span-2 flex items-center justify-between">
           <div>
             <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-2">Próximo Cliente</p>
             <h3 className="text-2xl font-bold text-foreground mb-1">
               {nextAppointment?.client_name || 'Sem agendamentos'}
             </h3>
             <p className="text-primary font-medium flex items-center gap-2">
               <Clock className="w-4 h-4" />
               <span>
                 {nextAppointment 
                   ? new Date(nextAppointment.date_time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                   : '--:--'}
               </span>
             </p>
           </div>
         </div>
       </div>
 
       {/* Recent Appointments */}
       <div className="admin-glass-panel p-6 rounded-2xl">
         <h3 className="font-bold text-foreground mb-6">Agendamentos de Hoje</h3>
         {todayAppointments.length === 0 ? (
           <p className="text-muted-foreground text-center py-8">Nenhum agendamento para hoje.</p>
         ) : (
           <div className="space-y-3">
             {todayAppointments.slice(0, 5).map(a => (
               <div key={a.id} className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl">
                 <div>
                   <p className="font-bold text-foreground">{a.client_name}</p>
                   <p className="text-sm text-muted-foreground">{a.services?.name}</p>
                 </div>
                 <div className="text-right">
                   <p className="font-bold text-foreground">
                     {new Date(a.date_time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                   </p>
                   <p className={`text-xs font-bold uppercase ${
                     a.status === 'confirmado' ? 'text-blue-500' :
                     a.status === 'concluido' ? 'text-success' :
                     a.status === 'cancelado' ? 'text-destructive' : 'text-primary'
                   }`}>
                     {a.status}
                   </p>
                 </div>
               </div>
             ))}
           </div>
         )}
       </div>
     </div>
   );
 }