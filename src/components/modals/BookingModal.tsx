 import { useState, useEffect } from 'react';
 import { X, Scissors, User, Calendar, Store, Check } from 'lucide-react';
 import { useAuth } from '@/hooks/useAuth';
 import { useServices, Service } from '@/hooks/useServices';
 import { useCreateAppointment, fetchUnavailableSlots } from '@/hooks/useAppointments';
 import { BUSINESS_CONFIG, BARBERS } from '@/lib/config';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { Label } from '@/components/ui/label';
 import { toast } from 'sonner';
 import { z } from 'zod';
 
 const clientSchema = z.object({
   clientName: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
   clientPhone: z.string().min(10, 'Telefone inválido'),
 });
 
 interface BookingModalProps {
   isOpen: boolean;
   onClose: () => void;
   onAuthNeeded: () => void;
   initialService?: Service | null;
 }
 
 interface BookingData {
   service: Service | null;
   barber: typeof BARBERS[0] | null;
   date: Date | null;
   time: string | null;
   clientName: string;
   clientPhone: string;
 }
 
 export function BookingModal({ isOpen, onClose, onAuthNeeded, initialService }: BookingModalProps) {
   const { user } = useAuth();
   const { data: services } = useServices();
   const createAppointment = useCreateAppointment();
   
   const [step, setStep] = useState(1);
   const [bookingData, setBookingData] = useState<BookingData>({
     service: null,
     barber: null,
     date: null,
     time: null,
     clientName: '',
     clientPhone: '',
   });
   const [unavailableSlots, setUnavailableSlots] = useState<string[]>([]);
   const [loadingSlots, setLoadingSlots] = useState(false);
 
   useEffect(() => {
     if (isOpen && !user) {
       onClose();
       onAuthNeeded();
       return;
     }
     
     if (isOpen) {
       setStep(initialService ? 2 : 1);
       setBookingData({
         service: initialService || null,
         barber: null,
         date: null,
         time: null,
         clientName: user?.name || localStorage.getItem('client_name') || '',
         clientPhone: localStorage.getItem('client_phone') || '',
       });
     }
   }, [isOpen, user, initialService]);
 
   if (!isOpen || !user) return null;
 
   const getLocalYMD = (d: Date) => {
     const year = d.getFullYear();
     const month = String(d.getMonth() + 1).padStart(2, '0');
     const day = String(d.getDate()).padStart(2, '0');
     return `${year}-${month}-${day}`;
   };
 
   const timeToMinutes = (t: string) => {
     const [h, m] = t.split(':').map(Number);
     return h * 60 + m;
   };
 
   const minutesToTime = (min: number) => 
     `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
 
   const buildSlots = (date: Date) => {
     const dayKey = date.getDay();
     const hours = BUSINESS_CONFIG.openingHours[dayKey];
     if (!hours) return [];
 
     const duration = bookingData.service?.duration_min || 30;
     const startMin = timeToMinutes(hours.start);
     const endMin = timeToMinutes(hours.end);
     const breaks = BUSINESS_CONFIG.breaks[dayKey] || [];
     const now = new Date();
     const slots: { time: string; available: boolean }[] = [];
 
     for (let m = startMin; m + duration <= endMin; m += BUSINESS_CONFIG.slotMinutes) {
       const time = minutesToTime(m);
       let available = true;
 
       // Check if in break
       for (const brk of breaks) {
         if (m >= timeToMinutes(brk.start) && m < timeToMinutes(brk.end)) {
           available = false;
           break;
         }
       }
 
       // Check if past
       if (date.toDateString() === now.toDateString()) {
         const [h, min] = time.split(':').map(Number);
         const slotTime = new Date(date);
         slotTime.setHours(h, min, 0, 0);
         if (slotTime <= now) available = false;
       }
 
       // Check if unavailable
       if (unavailableSlots.includes(time)) available = false;
 
       slots.push({ time, available });
     }
 
     return slots;
   };
 
   const handleDateSelect = async (dateStr: string) => {
     const [y, m, d] = dateStr.split('-').map(Number);
     const date = new Date(y, m - 1, d);
     setBookingData(prev => ({ ...prev, date, time: null }));
     
     setLoadingSlots(true);
     const slots = await fetchUnavailableSlots(dateStr, bookingData.barber?.id);
     setUnavailableSlots(slots);
     setLoadingSlots(false);
   };
 
   const handleSubmit = async () => {
     const validation = clientSchema.safeParse({
       clientName: bookingData.clientName,
       clientPhone: bookingData.clientPhone,
     });
 
     if (!validation.success) {
       toast.error(validation.error.errors[0].message);
       return;
     }
 
     if (!bookingData.service || !bookingData.barber || !bookingData.date || !bookingData.time) {
       toast.error('Preencha todos os campos');
       return;
     }
 
     // Save to localStorage
     localStorage.setItem('client_name', bookingData.clientName);
     localStorage.setItem('client_phone', bookingData.clientPhone);
 
     const dateTime = `${getLocalYMD(bookingData.date)}T${bookingData.time}:00`;
 
     try {
       await createAppointment.mutateAsync({
         service_id: bookingData.service.id,
         barber_name: bookingData.barber.name,
         date_time: dateTime,
         client_name: bookingData.clientName,
         client_phone: bookingData.clientPhone,
       });
       setStep(5);
     } catch {
       // Error handled by mutation
     }
   };
 
   const todayStr = getLocalYMD(new Date());
 
   return (
     <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 md:p-4">
       <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={onClose} />
 
       <div className="glass-panel w-full h-full md:h-[90vh] md:max-w-4xl md:rounded-2xl shadow-2xl relative z-10 flex flex-col overflow-hidden animate-scale-up border border-border bg-card">
         {/* Header */}
         <div className="p-6 border-b border-border flex justify-between items-center bg-secondary/50">
           <div>
             <h3 className="text-xl font-bold text-foreground">Agendar Horário</h3>
             <p className="text-xs text-muted-foreground mt-1">
               {step === 1 && 'Escolha o serviço desejado'}
               {step === 2 && 'Selecione o profissional'}
               {step === 3 && 'Data e Hora'}
               {step === 4 && 'Confirme seus dados'}
               {step === 5 && 'Agendamento confirmado!'}
             </p>
           </div>
           <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full text-muted-foreground hover:text-foreground transition-colors">
             <X className="w-5 h-5" />
           </button>
         </div>
 
         {/* Progress */}
         {step < 5 && (
           <div className="px-8 py-4 bg-secondary/30 border-b border-border">
             <div className="flex items-center justify-between max-w-md mx-auto">
               {[1, 2, 3, 4].map((s, i) => (
                 <div key={s} className="flex items-center">
                   <div className="flex flex-col items-center gap-2">
                     <div className={`step-dot ${step >= s ? 'active' : ''} ${step > s ? 'completed' : ''}`}>
                       {step > s ? <Check className="w-4 h-4" /> : s}
                     </div>
                     <span className="text-[0.6rem] uppercase font-bold text-muted-foreground">
                       {['Serviço', 'Barbeiro', 'Data', 'Final'][i]}
                     </span>
                   </div>
                   {i < 3 && <div className={`step-line ${step > s ? 'completed' : ''}`} />}
                 </div>
               ))}
             </div>
           </div>
         )}
 
         {/* Content */}
         <div className="flex flex-1 overflow-hidden">
           <div className="flex-1 p-6 overflow-y-auto pb-24 md:pb-6">
             {/* Step 1: Services */}
             {step === 1 && (
               <div className="animate-fade-in-up">
                 <h4 className="text-2xl font-bold text-foreground mb-6">Escolha o Serviço</h4>
                 <div className="grid grid-cols-1 gap-4">
                   {services?.map(s => (
                     <div
                       key={s.id}
                       onClick={() => {
                         setBookingData(prev => ({ ...prev, service: s }));
                         setStep(2);
                       }}
                       className={`group relative overflow-hidden glass-panel p-5 rounded-2xl border cursor-pointer flex justify-between items-center transition-all duration-300 hover:bg-secondary/50 hover:border-primary/50 ${
                         bookingData.service?.id === s.id ? 'border-primary bg-primary/5' : 'border-border'
                       }`}
                     >
                       <div className="flex items-center gap-5 relative z-10">
                         <div className="w-14 h-14 rounded-xl bg-secondary border border-border flex items-center justify-center text-primary">
                           <Scissors className="w-6 h-6" />
                         </div>
                         <div>
                           <h4 className="font-bold text-foreground text-lg">{s.name}</h4>
                           <p className="text-muted-foreground text-sm">
                             {s.duration_min} min • {s.description || 'Serviço profissional'}
                           </p>
                         </div>
                       </div>
                       <div className="flex flex-col items-end gap-1 relative z-10">
                         <span className="text-xl font-bold text-foreground">R$ {s.price}</span>
                         {s.popular && (
                           <span className="bg-primary/20 text-primary text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-primary/20">
                             Popular
                           </span>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
             )}
 
             {/* Step 2: Barber */}
             {step === 2 && (
               <div className="animate-fade-in-up">
                 <h4 className="text-2xl font-bold text-foreground mb-6">Profissional</h4>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   {BARBERS.map(b => (
                     <div
                       key={b.id}
                       onClick={() => {
                         setBookingData(prev => ({ ...prev, barber: b }));
                         setStep(3);
                       }}
                       className={`group glass-panel p-6 rounded-2xl border cursor-pointer flex flex-col items-center gap-4 text-center transition-all duration-300 hover:bg-secondary/50 hover:border-primary/50 hover:-translate-y-1 ${
                         bookingData.barber?.id === b.id ? 'border-primary bg-primary/5 ring-1 ring-primary/50' : 'border-border'
                       }`}
                     >
                       <div className="w-24 h-24 rounded-full bg-secondary overflow-hidden border-4 border-background shadow-xl">
                         {b.image ? (
                           <img src={b.image} alt={b.name} className="w-full h-full object-cover" />
                         ) : (
                           <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                             <User className="w-10 h-10" />
                           </div>
                         )}
                       </div>
                       <div>
                         <h4 className="font-bold text-foreground text-lg">{b.name}</h4>
                         <div className="inline-block mt-1 px-3 py-1 rounded-full bg-secondary border border-border text-xs text-primary font-bold uppercase tracking-wider">
                           {b.role}
                         </div>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
             )}
 
             {/* Step 3: Date & Time */}
             {step === 3 && (
               <div className="animate-fade-in-up">
                 <h4 className="text-2xl font-bold text-foreground mb-6">Data e Hora</h4>
                 
                 <div className="mb-8">
                   <Label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                     Selecione o Dia
                   </Label>
                   <div className="relative">
                     <input
                       type="date"
                       value={bookingData.date ? getLocalYMD(bookingData.date) : ''}
                       min={todayStr}
                       onChange={(e) => handleDateSelect(e.target.value)}
                       className="w-full bg-secondary border border-border text-foreground font-bold rounded-xl py-4 px-5 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                     />
                     <Calendar className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none w-5 h-5" />
                   </div>
                 </div>
 
                 <div>
                   <Label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                     Horários Disponíveis
                   </Label>
                   {!bookingData.date ? (
                     <div className="h-40 flex flex-col items-center justify-center text-muted-foreground bg-secondary/50 rounded-xl border border-dashed border-border">
                       <Calendar className="w-8 h-8 mb-2 opacity-50" />
                       <span className="text-sm">Selecione um dia acima</span>
                     </div>
                   ) : loadingSlots ? (
                     <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                       {[...Array(10)].map((_, i) => (
                         <div key={i} className="h-12 skeleton rounded-lg" />
                       ))}
                     </div>
                   ) : (
                     <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                       {buildSlots(bookingData.date).map(slot => (
                         <button
                           key={slot.time}
                           disabled={!slot.available}
                           onClick={() => {
                             setBookingData(prev => ({ ...prev, time: slot.time }));
                             setStep(4);
                           }}
                           className={`py-4 rounded-xl border font-bold transition-all duration-300 ${
                             !slot.available
                               ? 'border-border text-muted-foreground bg-secondary/30 opacity-50 cursor-not-allowed line-through'
                               : bookingData.time === slot.time
                               ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/40 -translate-y-1'
                               : 'bg-secondary/50 border-border text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary hover:-translate-y-1'
                           }`}
                         >
                           {slot.time}
                         </button>
                       ))}
                     </div>
                   )}
                 </div>
               </div>
             )}
 
             {/* Step 4: Confirm */}
             {step === 4 && (
               <div className="animate-fade-in-up flex items-center justify-center h-full">
                 <div className="w-full max-w-md bg-secondary/40 backdrop-blur-md p-8 rounded-2xl border border-border shadow-2xl relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary/60" />
                   
                   <h4 className="text-2xl font-bold text-foreground mb-2 text-center">Quase lá!</h4>
                   <p className="text-muted-foreground text-sm text-center mb-8">
                     Confirme seus dados para finalizar o agendamento.
                   </p>
 
                   <div className="space-y-5">
                     <div className="space-y-2">
                       <Label className="text-xs font-bold text-muted-foreground uppercase ml-1">Seu Nome</Label>
                       <div className="relative">
                         <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                         <Input
                           type="text"
                           value={bookingData.clientName}
                           onChange={(e) => setBookingData(prev => ({ ...prev, clientName: e.target.value }))}
                           className="w-full bg-background/20 border border-border rounded-xl py-3.5 pl-12 pr-4 text-foreground placeholder-muted-foreground focus:border-primary focus:bg-background/40 transition-all outline-none"
                           placeholder="Como prefere ser chamado?"
                         />
                       </div>
                     </div>
 
                     <div className="space-y-2">
                       <Label className="text-xs font-bold text-muted-foreground uppercase ml-1">WhatsApp</Label>
                       <Input
                         type="tel"
                         value={bookingData.clientPhone}
                         onChange={(e) => setBookingData(prev => ({ ...prev, clientPhone: e.target.value }))}
                         className="w-full bg-background/20 border border-border rounded-xl py-3.5 px-4 text-foreground placeholder-muted-foreground focus:border-primary focus:bg-background/40 transition-all outline-none"
                         placeholder="(00) 00000-0000"
                       />
                     </div>
 
                     <div className="bg-primary/10 p-4 rounded-xl border border-primary/20 flex gap-3 text-primary text-sm mt-2">
                       <Store className="w-5 h-5 shrink-0" />
                       <p>O pagamento é realizado <b>apenas no local</b> após o serviço.</p>
                     </div>
                   </div>
                 </div>
               </div>
             )}
 
             {/* Step 5: Success */}
             {step === 5 && (
               <div className="animate-scale-up flex flex-col items-center justify-center h-full text-center">
                 <div className="relative mb-8">
                   <div className="absolute inset-0 bg-success rounded-full blur-[40px] opacity-20" />
                   <div className="w-24 h-24 bg-gradient-to-br from-success to-success/70 rounded-full flex items-center justify-center shadow-2xl relative z-10">
                     <Check className="w-12 h-12 text-success-foreground" />
                   </div>
                 </div>
 
                 <h3 className="text-4xl font-bold text-foreground mb-2">Confirmado!</h3>
                 <p className="text-muted-foreground text-lg mb-8 max-w-sm">
                   Seu horário para <b className="text-foreground">{bookingData.service?.name}</b> ficou agendado para{' '}
                   <b className="text-foreground">
                     {bookingData.date?.toLocaleDateString('pt-BR')} às {bookingData.time}
                   </b>.
                 </p>
 
                 <Button onClick={onClose} size="lg" className="rounded-xl">
                   Voltar ao Início
                 </Button>
                 
                 <p className="text-muted-foreground text-xs mt-8">Te esperamos lá!</p>
               </div>
             )}
           </div>
 
           {/* Summary Sidebar */}
           {step < 5 && (
             <div className="hidden md:flex w-80 glass-panel flex-col p-8 border-l border-border relative bg-card">
               <h4 className="text-xs font-bold text-primary uppercase tracking-[0.25em] mb-8 flex items-center gap-2">
                 <span className="w-8 h-px bg-primary/50" /> Resumo
               </h4>
 
               <div className="space-y-8 flex-1">
                 <div className="flex gap-4 items-start">
                   <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0 border border-border">
                     <Scissors className="w-5 h-5 text-primary" />
                   </div>
                   <div>
                     <p className="text-[0.65rem] text-muted-foreground mb-1 uppercase font-bold tracking-wider">Serviço</p>
                     <p className="text-base font-bold text-foreground leading-tight">
                       {bookingData.service?.name || 'Nenhum'}
                     </p>
                   </div>
                 </div>
 
                 <div className="flex gap-4 items-start">
                   <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0 border border-border">
                     <User className="w-5 h-5 text-muted-foreground" />
                   </div>
                   <div>
                     <p className="text-[0.65rem] text-muted-foreground mb-1 uppercase font-bold tracking-wider">Profissional</p>
                     <p className="text-sm font-medium text-muted-foreground">
                       {bookingData.barber?.name || '--'}
                     </p>
                   </div>
                 </div>
 
                 <div className="flex gap-4 items-start">
                   <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0 border border-border">
                     <Calendar className="w-5 h-5 text-muted-foreground" />
                   </div>
                   <div>
                     <p className="text-[0.65rem] text-muted-foreground mb-1 uppercase font-bold tracking-wider">Data e Hora</p>
                     <p className="text-sm font-medium text-muted-foreground">
                       {bookingData.date && bookingData.time
                         ? `${bookingData.date.toLocaleDateString('pt-BR')} às ${bookingData.time}`
                         : '--'}
                     </p>
                   </div>
                 </div>
 
                 <div className="flex gap-4 items-start">
                   <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0 border border-border">
                     <Store className="w-5 h-5 text-muted-foreground" />
                   </div>
                   <div>
                     <p className="text-[0.65rem] text-muted-foreground mb-1 uppercase font-bold tracking-wider">Pagamento</p>
                     <p className="text-sm font-medium text-muted-foreground">No Local</p>
                   </div>
                 </div>
               </div>
 
               <div className="pt-8 border-t border-border">
                 <div className="flex justify-between items-end mb-6">
                   <span className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Total a Pagar</span>
                   <span className="text-3xl font-bold text-foreground tracking-tight">
                     R$ {bookingData.service?.price || 0}
                   </span>
                 </div>
                 
                 <div className="space-y-2">
                   {step > 1 && (
                     <Button variant="outline" onClick={() => setStep(step - 1)} className="w-full rounded-xl">
                       Voltar
                     </Button>
                   )}
                   {step === 4 && (
                     <Button 
                       onClick={handleSubmit} 
                       className="w-full rounded-xl"
                       disabled={createAppointment.isPending}
                     >
                       {createAppointment.isPending ? <span className="loader" /> : 'Confirmar'}
                     </Button>
                   )}
                 </div>
               </div>
             </div>
           )}
         </div>
 
         {/* Mobile Footer */}
         {step < 5 && (
           <div className="md:hidden p-4 border-t border-border bg-secondary/90 backdrop-blur flex justify-between items-center">
             <div className="text-left">
               <p className="text-xs text-muted-foreground">Total</p>
               <p className="font-bold text-foreground text-lg">R$ {bookingData.service?.price || 0}</p>
             </div>
             <div className="flex items-center gap-2">
               {step > 1 && (
                 <Button variant="outline" onClick={() => setStep(step - 1)} size="sm">
                   Voltar
                 </Button>
               )}
               {step === 4 && (
                 <Button 
                   onClick={handleSubmit}
                   disabled={createAppointment.isPending}
                 >
                   {createAppointment.isPending ? <span className="loader" /> : 'Confirmar'}
                 </Button>
               )}
             </div>
           </div>
         )}
       </div>
     </div>
   );
 }