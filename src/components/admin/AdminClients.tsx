 import { useAllAppointments } from '@/hooks/useAppointments';
 
 interface ClientData {
   name: string;
   phone: string;
   visits: number;
   totalSpent: number;
   lastVisit: string;
 }
 
 export function AdminClients() {
   const { data: appointments, isLoading } = useAllAppointments();
 
   // Build unique clients from appointments
   const clientsMap: Record<string, ClientData> = {};
   
   appointments?.forEach(a => {
     const phone = a.client_phone;
     if (!phone) return;
     
     if (!clientsMap[phone]) {
       clientsMap[phone] = {
         name: a.client_name,
         phone,
         visits: 0,
         totalSpent: 0,
         lastVisit: a.date_time,
       };
     }
     
     clientsMap[phone].visits++;
     if (a.status !== 'cancelado') {
       clientsMap[phone].totalSpent += (a.services?.price || 0);
     }
     if (a.date_time > clientsMap[phone].lastVisit) {
       clientsMap[phone].lastVisit = a.date_time;
     }
   });
 
   const clients = Object.values(clientsMap).sort((a, b) => b.totalSpent - a.totalSpent);
 
   if (isLoading) {
     return (
       <div className="admin-glass-panel rounded-2xl overflow-hidden border border-border">
         <div className="p-8">
           <div className="loader mx-auto" />
         </div>
       </div>
     );
   }
 
   return (
     <div className="space-y-6 animate-fade-in-up">
       <div className="admin-glass-panel rounded-2xl overflow-hidden border border-border">
         <div className="overflow-x-auto">
           <table className="w-full text-left border-collapse">
             <thead>
               <tr className="bg-secondary/50 border-b border-border text-xs text-muted-foreground uppercase tracking-wider">
                 <th className="p-5 font-bold">Nome</th>
                 <th className="p-5 font-bold">Telefone</th>
                 <th className="p-5 font-bold">Total Cortes</th>
                 <th className="p-5 font-bold">Total Gasto (LTV)</th>
                 <th className="p-5 font-bold">Última Visita</th>
               </tr>
             </thead>
             <tbody className="text-sm divide-y divide-border">
               {clients.map(c => (
                 <tr key={c.phone} className="hover:bg-secondary/30 transition-colors">
                   <td className="p-5 text-foreground font-bold">{c.name}</td>
                   <td className="p-5 text-muted-foreground text-sm">{c.phone}</td>
                   <td className="p-5 text-muted-foreground">{c.visits}</td>
                   <td className="p-5 text-success font-bold">R$ {c.totalSpent}</td>
                   <td className="p-5 text-muted-foreground text-sm">
                     {new Date(c.lastVisit).toLocaleDateString('pt-BR')}
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
           {clients.length === 0 && (
             <div className="text-center py-10 text-muted-foreground">
               Nenhum cliente encontrado.
             </div>
           )}
         </div>
       </div>
     </div>
   );
 }