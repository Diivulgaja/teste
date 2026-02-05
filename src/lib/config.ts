 // Configuração da barbearia - NÃO contém secrets
 export const BUSINESS_CONFIG = {
   name: "Ricardo Barbershop",
   city: "Florianópolis - SC",
   address: "Rua Irmã Bonavita, 123",
   instagram: "diivulgaja",
   whatsappE164: "554896689199",
   paymentPolicy: "local",
   whatsappPolicy: "Dúvidas ou cancelamentos (agendamento é pelo site).",
   openingHours: {
     0: null, // Domingo fechado
     1: { start: "09:00", end: "20:00" },
     2: { start: "09:00", end: "20:00" },
     3: { start: "09:00", end: "20:00" },
     4: { start: "09:00", end: "20:00" },
     5: { start: "09:00", end: "20:00" },
     6: { start: "09:00", end: "18:00" }, // Sábado
   } as Record<number, { start: string; end: string } | null>,
   breaks: {
     1: [{ start: "12:00", end: "13:00" }],
     2: [{ start: "12:00", end: "13:00" }],
     3: [{ start: "12:00", end: "13:00" }],
     4: [{ start: "12:00", end: "13:00" }],
     5: [{ start: "12:00", end: "13:00" }],
     6: [{ start: "12:00", end: "13:00" }],
     0: [],
   } as Record<number, { start: string; end: string }[]>,
   slotMinutes: 30,
   maxDaysAhead: 14,
   minAdvanceMinutes: 60,
 };
 
 export const BARBERS = [
   { id: 1, name: "Ricardo Silva", role: "Master", image: "https://images.unsplash.com/photo-1583900985315-95fdb19276a8?auto=format&fit=crop&q=80&w=200&h=200" },
   { id: 2, name: "André Costa", role: "Pro", image: "https://images.unsplash.com/photo-1618077553780-7553d680668f?auto=format&fit=crop&q=80&w=200&h=200" },
   { id: 3, name: "Qualquer Profissional", role: "Disponível", image: null },
 ];