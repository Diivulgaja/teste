 import { BUSINESS_CONFIG } from '@/lib/config';
 
 export function WhatsAppFloat() {
   const waUrl = `https://wa.me/${BUSINESS_CONFIG.whatsappE164}`;
 
   return (
     <a
       href={waUrl}
       target="_blank"
       rel="noopener noreferrer"
       className="fixed bottom-6 right-6 z-[55] flex items-center gap-3 px-4 py-3 rounded-full bg-secondary/80 border border-border hover:border-primary/60 shadow-2xl backdrop-blur text-foreground transition-all"
       aria-label="WhatsApp - Dúvidas ou Cancelar"
     >
       <span className="w-3 h-3 rounded-full bg-success" />
       <div className="text-left leading-tight">
         <p className="text-xs text-muted-foreground">Dúvidas / Cancelar</p>
         <p className="text-sm font-bold">WhatsApp suporte</p>
       </div>
     </a>
   );
 }